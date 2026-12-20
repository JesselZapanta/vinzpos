<?php

use App\Actions\StockLedger;
use App\Models\Category;
use App\Models\Customer;
use App\Models\Product;
use App\Models\Role;
use App\Models\ServiceJob;
use App\Models\ServiceJobAssignment;
use App\Models\ServiceJobItem;
use App\Models\ServiceType;
use App\Models\StockBatch;
use App\Models\StockMovement;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;

uses(RefreshDatabase::class);

function jobItemsRole(string $slug, string $name): Role
{
    return Role::firstOrCreate(['slug' => $slug], ['name' => $name]);
}

function jobItemsUser(string $roleSlug, string $email, string $firstName = 'Test'): User
{
    $role = jobItemsRole($roleSlug, ucfirst($roleSlug));

    return User::create([
        'first_name' => $firstName,
        'last_name' => 'User',
        'role_id' => $role->id,
        'email' => $email,
        'password' => Hash::make('password'),
        'status' => true,
    ]);
}

function jobItemsJob(User $admin, User $technician, string $number = 'SJ-ITEM-0001', bool $assigned = true): ServiceJob
{
    $customer = Customer::create([
        'first_name' => 'Customer',
        'last_name' => 'One',
    ]);
    $type = ServiceType::create([
        'name' => 'Service '.$number,
        'status' => true,
    ]);

    $job = ServiceJob::create([
        'job_number' => $number,
        'customer_id' => $customer->id,
        'service_type_id' => $type->id,
        'title' => 'Item test job',
        'priority' => 'normal',
        'status' => 'scheduled',
        'created_by' => $admin->id,
    ]);

    if ($assigned) {
        ServiceJobAssignment::create([
            'service_job_id' => $job->id,
            'technician_id' => $technician->id,
            'assigned_by' => $admin->id,
            'assigned_at' => now(),
            'notes' => null,
        ]);
    }

    return $job;
}

function jobItemsProduct(string $sku = 'ITEM-001', bool $active = true): Product
{
    $category = Category::firstOrCreate(
        ['name' => 'Item Category'],
        ['description' => null, 'status' => true],
    );

    return Product::create([
        'sku' => $sku,
        'barcode' => '88'.fake()->unique()->numerify('#########'),
        'name' => 'Product '.$sku,
        'category_id' => $category->id,
        'unit' => 'pc',
        'cost_price' => 100,
        'selling_price' => 150,
        'reorder_level' => 1,
        'status' => $active,
    ]);
}

function jobItemsStock(Product $product, int $quantity, float $unitCost = 100, float $unitPrice = 150): StockBatch
{
    $batch = StockBatch::create([
        'product_id' => $product->id,
        'unit_cost' => $unitCost,
        'unit_price' => $unitPrice,
        'received_at' => now(),
        'notes' => 'Seed batch',
    ]);

    StockMovement::create([
        'batch_id' => $batch->id,
        'user_id' => null,
        'type' => 'opening',
        'quantity' => $quantity,
        'reference_type' => 'opening',
        'reference_id' => $batch->id,
        'notes' => 'Seed batch',
        'occurred_at' => now(),
    ]);

    return $batch;
}

test('assigned technician can add an item and stock is consumed fifo', function () {
    $admin = jobItemsUser('admin', 'job-items-admin@example.com');
    $technician = jobItemsUser('technician', 'job-items-tech@example.com', 'Maria');
    $job = jobItemsJob($admin, $technician);
    $product = jobItemsProduct('ITEM-FIFO-001');
    $batchOne = jobItemsStock($product, 2, 100, 150);
    $batchTwo = jobItemsStock($product, 5, 110, 160);
    $ledger = app(StockLedger::class);

    expect($ledger->onHand($product->id))->toBe(7);

    $this->actingAs($technician)
        ->postJson(route('technician.jobs.items.store', $job->id), [
            'product_id' => $product->id,
            'quantity' => 3,
        ])
        ->assertOk()
        ->assertJsonPath('message', 'Item added to job')
        ->assertJsonCount(1, 'job.items')
        ->assertJsonPath('job.items.0.product.id', $product->id)
        ->assertJsonPath('job.items.0.quantity', 3);

    $item = ServiceJobItem::firstOrFail();

    $this->assertDatabaseHas('service_job_items', [
        'service_job_id' => $job->id,
        'product_id' => $product->id,
        'quantity' => 3,
        'created_by' => $technician->id,
    ]);

    $this->assertDatabaseHas('stock_movements', [
        'batch_id' => $batchOne->id,
        'service_job_item_id' => $item->id,
        'type' => 'service_job_use',
        'quantity' => -2,
        'reference_type' => 'service_job',
        'reference_id' => $job->id,
    ]);
    $this->assertDatabaseHas('stock_movements', [
        'batch_id' => $batchTwo->id,
        'service_job_item_id' => $item->id,
        'type' => 'service_job_use',
        'quantity' => -1,
        'reference_type' => 'service_job',
        'reference_id' => $job->id,
    ]);
    expect($ledger->onHand($product->id))->toBe(4);

    $this->actingAs($technician)
        ->postJson(route('technician.jobs.items.store', $job->id), [
            'product_id' => $product->id,
            'quantity' => 1,
        ])
        ->assertOk()
        ->assertJsonPath('job.items.0.quantity', 4);

    $this->assertDatabaseCount('service_job_items', 1);
    expect($ledger->onHand($product->id))->toBe(3);
});

test('technician can adjust and remove a job item with stock restored to original batches', function () {
    $admin = jobItemsUser('admin', 'job-items-admin2@example.com');
    $technician = jobItemsUser('technician', 'job-items-tech2@example.com');
    $job = jobItemsJob($admin, $technician, 'SJ-ITEM-0002');
    $product = jobItemsProduct('ITEM-ADJ-001');
    jobItemsStock($product, 5);
    $ledger = app(StockLedger::class);

    $this->actingAs($technician)
        ->postJson(route('technician.jobs.items.store', $job->id), [
            'product_id' => $product->id,
            'quantity' => 4,
        ])
        ->assertOk();

    $item = ServiceJobItem::firstOrFail();
    expect($ledger->onHand($product->id))->toBe(1);

    $this->actingAs($technician)
        ->putJson(route('technician.jobs.items.update', [$job->id, $item->id]), [
            'quantity' => 2,
        ])
        ->assertOk()
        ->assertJsonPath('job.items.0.quantity', 2);

    expect($ledger->onHand($product->id))->toBe(3);
    $this->assertDatabaseHas('stock_movements', [
        'service_job_item_id' => $item->id,
        'type' => 'service_job_return',
        'quantity' => 2,
    ]);

    $this->actingAs($technician)
        ->putJson(route('technician.jobs.items.update', [$job->id, $item->id]), [
            'quantity' => 5,
        ])
        ->assertOk()
        ->assertJsonPath('job.items.0.quantity', 5);

    expect($ledger->onHand($product->id))->toBe(0);

    $this->actingAs($technician)
        ->deleteJson(route('technician.jobs.items.destroy', [$job->id, $item->id]))
        ->assertOk()
        ->assertJsonPath('message', 'Item removed from job')
        ->assertJsonCount(0, 'job.items');

    expect($ledger->onHand($product->id))->toBe(5);
    expect(ServiceJobItem::find($item->id)->quantity)->toBe(0);
    $this->assertDatabaseHas('stock_movements', [
        'service_job_item_id' => $item->id,
        'type' => 'service_job_return',
    ]);
});

test('job item requests reject insufficient stock, inactive products, non-assigned technicians, and closed jobs', function () {
    $admin = jobItemsUser('admin', 'job-items-admin3@example.com');
    $technician = jobItemsUser('technician', 'job-items-tech3@example.com');
    $otherTechnician = jobItemsUser('technician', 'job-items-tech4@example.com');
    $job = jobItemsJob($admin, $technician, 'SJ-ITEM-0003');
    $product = jobItemsProduct('ITEM-LIMIT-001');
    jobItemsStock($product, 1);
    $inactive = jobItemsProduct('ITEM-INACTIVE-001', false);
    jobItemsStock($inactive, 5);

    $this->actingAs($technician)
        ->postJson(route('technician.jobs.items.store', $job->id), [
            'product_id' => $product->id,
            'quantity' => 2,
        ])
        ->assertStatus(422)
        ->assertJsonValidationErrors('quantity');

    $this->assertDatabaseCount('service_job_items', 0);
    $this->assertDatabaseCount('stock_movements', 2);

    $this->actingAs($technician)
        ->postJson(route('technician.jobs.items.store', $job->id), [
            'product_id' => $inactive->id,
            'quantity' => 1,
        ])
        ->assertStatus(422)
        ->assertJsonValidationErrors('product_id');

    $this->actingAs($otherTechnician)
        ->postJson(route('technician.jobs.items.store', $job->id), [
            'product_id' => $product->id,
            'quantity' => 1,
        ])
        ->assertNotFound();

    $job->update(['status' => 'completed']);

    $this->actingAs($technician)
        ->postJson(route('technician.jobs.items.store', $job->id), [
            'product_id' => $product->id,
            'quantity' => 1,
        ])
        ->assertStatus(400);
});

test('technician product search returns active products with on-hand stock', function () {
    $technician = jobItemsUser('technician', 'job-items-tech5@example.com');
    $active = jobItemsProduct('SEARCH-ACTIVE-001');
    jobItemsStock($active, 6, 100, 150);
    $activeTwo = jobItemsProduct('SEARCH-ACTIVE-002');
    jobItemsStock($activeTwo, 2, 100, 150);
    jobItemsProduct('SEARCH-ACTIVE-003');
    $inactive = jobItemsProduct('SEARCH-INACTIVE-001', false);
    jobItemsStock($inactive, 3, 100, 150);

    $this->actingAs($technician)
        ->getJson(route('technician.products.search', [
            'search' => 'SEARCH-',
        ]))
        ->assertOk()
        ->assertJsonCount(2, 'products')
        ->assertJsonPath('products.0.id', $active->id)
        ->assertJsonPath('products.0.on_hand', 6)
        ->assertJsonPath('products.0.sku', 'SEARCH-ACTIVE-001')
        ->assertJsonPath('products.1.id', $activeTwo->id);

    $this->actingAs($technician)
        ->getJson(route('technician.products.search', [
            'search' => '',
        ]))
        ->assertOk()
        ->assertJsonCount(0, 'products');

    $cashier = jobItemsUser('cashier', 'job-items-cashier@example.com');

    $this->actingAs($cashier)
        ->getJson(route('technician.products.search', [
            'search' => 'SEARCH-',
        ]))
        ->assertForbidden();
});

test('any technician can manage items on an unassigned job until it is taken', function () {
    $admin = jobItemsUser('admin', 'job-items-admin-unassigned@example.com');
    $technician = jobItemsUser('technician', 'job-items-tech-unassigned@example.com', 'Maria');
    $otherTechnician = jobItemsUser('technician', 'job-items-tech-unassigned2@example.com', 'Mark');
    $job = jobItemsJob($admin, $technician, 'SJ-ITEM-UNASSIGNED-0001', false);
    $product = jobItemsProduct('ITEM-UNASSIGNED-001');
    jobItemsStock($product, 5);
    $ledger = app(StockLedger::class);

    $this->actingAs($technician)
        ->postJson(route('technician.jobs.items.store', $job->id), [
            'product_id' => $product->id,
            'quantity' => 1,
        ])
        ->assertOk()
        ->assertJsonPath('job.items.0.quantity', 1);

    $item = ServiceJobItem::firstOrFail();
    expect($ledger->onHand($product->id))->toBe(4);

    $this->actingAs($otherTechnician)
        ->putJson(route('technician.jobs.items.update', [$job->id, $item->id]), [
            'quantity' => 2,
        ])
        ->assertOk()
        ->assertJsonPath('job.items.0.quantity', 2);

    expect($ledger->onHand($product->id))->toBe(3);

    $this->actingAs($technician)
        ->postJson(route('technician.jobs.take', $job->id))
        ->assertOk();

    $this->actingAs($otherTechnician)
        ->postJson(route('technician.jobs.items.store', $job->id), [
            'product_id' => $product->id,
            'quantity' => 1,
        ])
        ->assertNotFound();

    $this->actingAs($otherTechnician)
        ->deleteJson(route('technician.jobs.items.destroy', [$job->id, $item->id]))
        ->assertNotFound();

    $this->actingAs($technician)
        ->deleteJson(route('technician.jobs.items.destroy', [$job->id, $item->id]))
        ->assertOk()
        ->assertJsonPath('message', 'Item removed from job');

    expect($ledger->onHand($product->id))->toBe(5);
});
