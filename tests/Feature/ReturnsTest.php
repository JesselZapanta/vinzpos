<?php

use App\Models\Category;
use App\Models\Customer;
use App\Models\Payment;
use App\Models\Product;
use App\Models\ReturnItem;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\SaleReturn;
use App\Models\StockMovement;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;

uses(RefreshDatabase::class);

function returnsUser(string $email, int $roleId): User
{
    return User::create([
        'first_name' => 'Returns',
        'last_name' => 'User',
        'role_id' => $roleId,
        'email' => $email,
        'password' => Hash::make('password'),
        'status' => true,
    ]);
}

function returnsSale(User $cashier, string $invoice, int $quantity = 2, string $status = 'completed'): Sale
{
    $category = Category::create([
        'name' => fake()->unique()->word(),
        'status' => true,
    ]);

    $product = Product::create([
        'sku' => fake()->unique()->numerify('RET-#####'),
        'barcode' => fake()->unique()->numerify('98#########'),
        'name' => 'Return Product',
        'category_id' => $category->id,
        'unit' => 'pc',
        'cost_price' => 100,
        'selling_price' => 500,
        'reorder_level' => 1,
        'status' => true,
    ]);

    $customer = Customer::create([
        'first_name' => 'Maria',
        'last_name' => 'Santos',
        'tin' => '999-888-777',
    ]);

    StockMovement::create([
        'product_id' => $product->id,
        'user_id' => $cashier->id,
        'type' => 'opening',
        'quantity' => 10,
        'unit_cost' => 100,
        'reference_type' => 'opening',
        'notes' => 'Opening stock',
        'occurred_at' => now(),
    ]);

    $sale = Sale::create([
        'invoice_number' => $invoice,
        'cashier_id' => $cashier->id,
        'customer_id' => $customer->id,
        'status' => $status,
        'subtotal' => 500 * $quantity,
        'discount_total' => 0,
        'tax_total' => 0,
        'total' => 500 * $quantity,
        'sold_at' => now(),
    ]);

    SaleItem::create([
        'sale_id' => $sale->id,
        'product_id' => $product->id,
        'product_name' => $product->name,
        'sku' => $product->sku,
        'quantity' => $quantity,
        'unit_price' => 500,
        'discount_amount' => 0,
        'line_total' => 500 * $quantity,
    ]);

    StockMovement::create([
        'product_id' => $product->id,
        'user_id' => $cashier->id,
        'type' => 'sale',
        'quantity' => -$quantity,
        'unit_cost' => 100,
        'reference_type' => 'sale',
        'reference_id' => $sale->id,
        'notes' => "Sold via {$invoice}",
        'occurred_at' => now(),
    ]);

    Payment::create([
        'sale_id' => $sale->id,
        'method' => 'cash',
        'amount' => 500 * $quantity,
    ]);

    return $sale;
}

test('admin can open the returns page', function () {
    $this->actingAs(returnsUser('admin-returns@example.com', 1))
        ->get(route('admin.returns'))
        ->assertOk();
});

test('cashier cannot open the admin returns endpoints', function () {
    $this->actingAs(returnsUser('cashier-returns@example.com', 2));

    $this->get(route('admin.returns'))->assertForbidden();
    $this->getJson(route('admin.returns.getdata'))->assertForbidden();
    $this->getJson(route('admin.returns.sales'))->assertForbidden();
    $this->getJson(route('admin.returns.sale', 1))->assertForbidden();
    $this->postJson(route('admin.returns.store'), [])->assertForbidden();
});

test('admin loads completed sale options only for the return form', function () {
    $cashier = returnsUser('cashier-search@example.com', 2);
    returnsSale($cashier, 'INV-20261202-0001');
    returnsSale($cashier, 'INV-20261202-0002');
    returnsSale($cashier, 'INV-20261202-0003', 2, 'voided');

    $this->actingAs(returnsUser('admin-search@example.com', 1));

    $response = $this->getJson(route('admin.returns.getdata'))->assertOk();
    $this->assertArrayNotHasKey('sales', $response->json());

    $this->getJson(route('admin.returns.sales'))
        ->assertOk()
        ->assertJsonCount(2, 'sales')
        ->assertJsonPath('sales.0.invoice_number', 'INV-20261202-0002')
        ->assertJsonPath('sales.1.invoice_number', 'INV-20261202-0001');
});

test('sale details report quantities already returned', function () {
    $cashier = returnsUser('cashier-remaining@example.com', 2);
    $sale = returnsSale($cashier, 'INV-20261202-0010', 3);
    $item = $sale->items()->first();

    SaleReturn::create([
        'return_number' => 'RET-20261202-0001',
        'sale_id' => $sale->id,
        'user_id' => $cashier->id,
        'reason' => 'Damaged item',
        'total_refund' => 500,
        'returned_at' => now(),
    ]);

    $return = SaleReturn::query()->first();

    $return->items()->create([
        'sale_item_id' => $item->id,
        'quantity' => 1,
        'line_refund' => 500,
    ]);

    $this->actingAs(returnsUser('admin-remaining@example.com', 1))
        ->getJson(route('admin.returns.sale', $sale->id))
        ->assertOk()
        ->assertJsonPath('sale.items.0.quantity', 3)
        ->assertJsonPath('sale.items.0.returned_quantity', 1)
        ->assertJsonPath('sale.items.0.remaining_quantity', 2);
});

test('admin can record a return and restore stock', function () {
    $cashier = returnsUser('cashier-create@example.com', 2);
    $sale = returnsSale($cashier, 'INV-20261202-0020', 2);
    $item = $sale->items()->first();
    $admin = returnsUser('admin-create@example.com', 1);

    $response = $this->actingAs($admin)->postJson(route('admin.returns.store'), [
        'sale_id' => $sale->id,
        'reason' => 'Wrong item delivered',
        'items' => [
            ['sale_item_id' => $item->id, 'quantity' => 1],
        ],
    ]);

    $response->assertCreated()
        ->assertJsonPath('return.return_number', 'RET-'.now()->format('Ymd').'-0001')
        ->assertJsonPath('return.total_refund', '500.00')
        ->assertJsonCount(1, 'return.items');

    $this->assertDatabaseHas('return_items', [
        'sale_item_id' => $item->id,
        'quantity' => 1,
        'line_refund' => 500,
    ]);

    $return = SaleReturn::query()->firstOrFail();

    $this->assertDatabaseHas('stock_movements', [
        'product_id' => $item->product_id,
        'user_id' => $admin->id,
        'type' => 'return',
        'quantity' => 1,
        'reference_type' => 'return',
        'reference_id' => $return->id,
    ]);

    $onHand = StockMovement::query()
        ->where('product_id', $item->product_id)
        ->sum('quantity');

    expect($onHand)->toBe(9);
});

test('return rejects quantities above the remaining amount', function () {
    $cashier = returnsUser('cashier-over@example.com', 2);
    $sale = returnsSale($cashier, 'INV-20261202-0030', 2);
    $item = $sale->items()->first();

    $this->actingAs(returnsUser('admin-over@example.com', 1))
        ->postJson(route('admin.returns.store'), [
            'sale_id' => $sale->id,
            'reason' => 'Customer changed mind',
            'items' => [
                ['sale_item_id' => $item->id, 'quantity' => 3],
            ],
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('items');

    expect(SaleReturn::query()->count())->toBe(0);
    expect(ReturnItem::query()->count())->toBe(0);
});

test('return rejects a voided sale', function () {
    $cashier = returnsUser('cashier-void@example.com', 2);
    $sale = returnsSale($cashier, 'INV-20261202-0040', 2, 'voided');
    $item = $sale->items()->first();

    $this->actingAs(returnsUser('admin-void@example.com', 1))
        ->postJson(route('admin.returns.store'), [
            'sale_id' => $sale->id,
            'reason' => 'Voided sale',
            'items' => [
                ['sale_item_id' => $item->id, 'quantity' => 1],
            ],
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('sale_id');

    expect(SaleReturn::query()->count())->toBe(0);
});

test('store requires a reason', function () {
    $cashier = returnsUser('cashier-invalid@example.com', 2);
    $sale = returnsSale($cashier, 'INV-20261202-0050', 1);
    $item = $sale->items()->first();

    $this->actingAs(returnsUser('admin-invalid@example.com', 1))
        ->postJson(route('admin.returns.store'), [
            'sale_id' => $sale->id,
            'items' => [
                ['sale_item_id' => $item->id, 'quantity' => 1],
            ],
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('reason');
});

test('admin can search returns and view their details', function () {
    $cashier = returnsUser('cashier-list@example.com', 2);
    $sale = returnsSale($cashier, 'INV-20261202-0060', 2);
    $item = $sale->items()->first();
    $admin = returnsUser('admin-list@example.com', 1);

    $records = ['RET-20261202-0101', 'RET-20261202-0102'];

    foreach ($records as $returnNumber) {
        $created = SaleReturn::create([
            'return_number' => $returnNumber,
            'sale_id' => $sale->id,
            'user_id' => $admin->id,
            'reason' => 'Returned',
            'total_refund' => 500,
            'returned_at' => now(),
        ]);

        $created->items()->create([
            'sale_item_id' => $item->id,
            'quantity' => 1,
            'line_refund' => 500,
        ]);
    }

    $this->actingAs($admin);

    $this->getJson(route('admin.returns.getdata'))
        ->assertOk()
        ->assertJsonPath('returns.total', 2)
        ->assertJsonCount(2, 'returns.data');

    $this->getJson(route('admin.returns.getdata', ['search' => $sale->invoice_number]))
        ->assertOk()
        ->assertJsonPath('returns.total', 2);

    $this->getJson(route('admin.returns.getdata', ['search' => 'RET-20261202-0102']))
        ->assertOk()
        ->assertJsonPath('returns.total', 1)
        ->assertJsonPath('returns.data.0.return_number', 'RET-20261202-0102');

    $this->getJson(route('admin.returns.getdata', ['search' => 'Maria']))
        ->assertOk()
        ->assertJsonPath('returns.total', 2);

    $return = SaleReturn::query()->firstOrFail();

    $this->getJson(route('admin.returns.show', $return->id))
        ->assertOk()
        ->assertJsonPath('return.sale.invoice_number', $sale->invoice_number)
        ->assertJsonCount(1, 'return.items')
        ->assertJsonPath('return.user.first_name', 'Returns');
});
