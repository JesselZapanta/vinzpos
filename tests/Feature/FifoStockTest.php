<?php

use App\Actions\CreateSale;
use App\Actions\ReportQueries;
use App\Actions\StockLedger;
use App\Models\Category;
use App\Models\Customer;
use App\Models\Product;
use App\Models\ReturnItem;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\SaleReturn;
use App\Models\StockMovement;
use App\Models\StoreSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;

uses(RefreshDatabase::class);

function fifoUser(string $email, int $roleId): User
{
    return User::create([
        'first_name' => 'FIFO',
        'last_name' => 'User',
        'role_id' => $roleId,
        'email' => $email,
        'password' => Hash::make('password'),
        'status' => true,
    ]);
}

function fifoProduct(User $user, int $reorderLevel = 5): Product
{
    $category = Category::create([
        'name' => fake()->unique()->word(),
        'status' => true,
    ]);

    return Product::create([
        'sku' => fake()->unique()->numerify('FIFO-#####'),
        'barcode' => fake()->unique()->numerify('94#########'),
        'name' => 'FIFO Test Product',
        'category_id' => $category->id,
        'unit' => 'pc',
        'cost_price' => 4500,
        'selling_price' => 5000,
        'reorder_level' => $reorderLevel,
        'status' => true,
    ]);
}

function fifoSale(Product $product, User $user, int $quantity = 1): Sale
{
    $customer = Customer::create([
        'first_name' => 'Fifo',
        'last_name' => 'Customer',
        'tin' => '777-888-999',
    ]);

    $sale = Sale::create([
        'invoice_number' => fake()->unique()->numerify('INV-FIFO-#####'),
        'cashier_id' => $user->id,
        'customer_id' => $customer->id,
        'status' => 'completed',
        'subtotal' => 5000 * $quantity,
        'discount_total' => 0,
        'tax_total' => 0,
        'total' => 5000 * $quantity,
        'sold_at' => now(),
    ]);

    $item = SaleItem::create([
        'sale_id' => $sale->id,
        'product_id' => $product->id,
        'product_name' => $product->name,
        'sku' => $product->sku,
        'quantity' => $quantity,
        'unit_price' => 5000,
        'discount_amount' => 0,
        'line_total' => 5000 * $quantity,
    ]);

    return $sale;
}

function fifoBatchRemaining(int $batchId): int
{
    return (int) StockMovement::query()->where('batch_id', $batchId)->sum('quantity');
}

test('sale consumes the oldest FIFO batch first', function () {
    $user = fifoUser('fifo-sale@example.com', 2);
    $product = fifoProduct($user);
    $ledger = app(StockLedger::class);

    $old = $ledger->receive($product, 3, 4000, 5000, 'purchase_order', 1, $user, 'Old lot');
    $new = $ledger->receive($product, 5, 4500, 5000, 'purchase_order', 2, $user, 'New lot');

    $sale = fifoSale($product, $user);
    $allocations = $ledger->consume($product, 1, $sale->items()->first(), $user, "Sold via {$sale->invoice_number}");

    $movement = StockMovement::query()
        ->where('type', 'sale')
        ->where('sale_item_id', $sale->items()->first()->id)
        ->firstOrFail();

    expect((int) $movement->batch_id)->toBe($old->id)
        ->and($allocations[0]['unit_cost'])->toBe(4000.0)
        ->and(fifoBatchRemaining($old->id))->toBe(2)
        ->and(fifoBatchRemaining($new->id))->toBe(5);
});

test('sale spanning two batches writes one movement per batch', function () {
    $user = fifoUser('fifo-span@example.com', 2);
    $product = fifoProduct($user);
    $ledger = app(StockLedger::class);

    $old = $ledger->receive($product, 3, 4000, 5000, 'purchase_order', 1, $user, 'Old lot');
    $new = $ledger->receive($product, 5, 4500, 5000, 'purchase_order', 2, $user, 'New lot');

    $sale = fifoSale($product, $user, 4);
    $ledger->consume($product, 4, $sale->items()->first(), $user, "Sold via {$sale->invoice_number}");

    $movements = StockMovement::query()
        ->where('type', 'sale')
        ->where('sale_item_id', $sale->items()->first()->id)
        ->orderBy('id')
        ->get();

    expect($movements)->toHaveCount(2)
        ->and($movements->pluck('quantity')->all())->toBe([-3, -1])
        ->and($movements->pluck('batch_id')->map(fn ($id) => (int) $id)->all())->toBe([$old->id, $new->id])
        ->and($movements->map(fn ($movement) => (float) $movement->batch->unit_cost)->all())->toBe([4000.0, 4500.0])
        ->and(fifoBatchRemaining($old->id))->toBe(0)
        ->and(fifoBatchRemaining($new->id))->toBe(4);
});

test('return restores units to the original batch and cost', function () {
    $user = fifoUser('fifo-return@example.com', 2);
    $product = fifoProduct($user);
    $ledger = app(StockLedger::class);

    $old = $ledger->receive($product, 3, 4000, 5000, 'purchase_order', 1, $user, 'Old lot');
    $ledger->receive($product, 5, 4500, 5000, 'purchase_order', 2, $user, 'New lot');

    $sale = fifoSale($product, $user, 2);
    $item = $sale->items()->first();
    $ledger->consume($product, 2, $item, $user, "Sold via {$sale->invoice_number}");

    $return = SaleReturn::create([
        'return_number' => 'RET-FIFO-0001',
        'sale_id' => $sale->id,
        'user_id' => $user->id,
        'reason' => 'Test',
        'total_refund' => 5000,
        'returned_at' => now(),
    ]);

    ReturnItem::create([
        'return_id' => $return->id,
        'sale_item_id' => $item->id,
        'quantity' => 1,
        'line_refund' => 5000,
    ]);

    $ledger->restore($item, 1, $user, 'return', $return->id, "Returned via {$return->return_number}");

    $returned = StockMovement::query()->where('type', 'return')->firstOrFail();

    expect((int) $returned->batch_id)->toBe($old->id)
        ->and((float) $returned->batch->unit_cost)->toBe(4000.0)
        ->and(fifoBatchRemaining($old->id))->toBe(2);
});

test('void and reverse void restore and reconsume the same batches', function () {
    $admin = fifoUser('fifo-admin@example.com', 1);
    $product = fifoProduct($admin);
    $ledger = app(StockLedger::class);

    $old = $ledger->receive($product, 3, 4000, 5000, 'purchase_order', 1, $admin, 'Old lot');
    $ledger->receive($product, 5, 4500, 5000, 'purchase_order', 2, $admin, 'New lot');

    $sale = fifoSale($product, $admin, 2);
    $ledger->consume($product, 2, $sale->items()->first(), $admin, "Sold via {$sale->invoice_number}");

    $this->actingAs($admin)
        ->postJson(route('admin.void-sales.store'), ['sale_id' => $sale->id])
        ->assertCreated();

    $voidMovement = StockMovement::query()->where('type', 'void_reversal')->firstOrFail();

    expect((int) $voidMovement->batch_id)->toBe($old->id)
        ->and(fifoBatchRemaining($old->id))->toBe(3);

    $this->postJson(route('admin.void-sales.reverse', $sale->id))->assertOk();

    expect(fifoBatchRemaining($old->id))->toBe(1)
        ->and(StockMovement::query()->where('type', 'void_reversal')->where('quantity', '<', 0)->count())->toBe(1);
});

test('inventory valuation uses FIFO batch costs', function () {
    $user = fifoUser('fifo-valuation@example.com', 1);
    $product = fifoProduct($user);
    $ledger = app(StockLedger::class);

    $ledger->receive($product, 3, 4000, 5000, 'purchase_order', 1, $user, 'Old lot');
    $ledger->receive($product, 5, 4500, 5000, 'purchase_order', 2, $user, 'New lot');

    $sale = fifoSale($product, $user);
    $ledger->consume($product, 1, $sale->items()->first(), $user, "Sold via {$sale->invoice_number}");

    $totals = app(ReportQueries::class)->inventory();

    expect((int) $totals['units'])->toBe(7)
        ->and((float) $totals['cost_value'])->toBe(30500.0)
        ->and((float) $totals['selling_value'])->toBe(35000.0);
});

test('stock on hand still equals sum of batch remainders', function () {
    $user = fifoUser('fifo-invariant@example.com', 2);
    $product = fifoProduct($user);
    $ledger = app(StockLedger::class);

    $ledger->receive($product, 3, 4000, 5000, 'purchase_order', 1, $user, 'Old lot');
    $ledger->receive($product, 5, 4500, 5000, 'purchase_order', 2, $user, 'New lot');

    $sale = fifoSale($product, $user, 4);
    $ledger->consume($product, 4, $sale->items()->first(), $user, "Sold via {$sale->invoice_number}");

    $onHand = (int) StockMovement::query()
        ->whereHas('batch', fn ($query) => $query->where('product_id', $product->id))
        ->sum('quantity');
    $batches = (int) StockMovement::query()
        ->whereHas('batch', fn ($query) => $query->where('product_id', $product->id))
        ->sum('quantity');

    expect($onHand)->toBe(4)
        ->and($batches)->toBe($onHand);
});

test('stock movement report exposes batch and lot cost', function () {
    $admin = fifoUser('fifo-report@example.com', 1);
    $product = fifoProduct($admin);
    $ledger = app(StockLedger::class);

    $old = $ledger->receive($product, 3, 4000, 5000, 'purchase_order', 1, $admin, 'Old lot');

    $this->actingAs($admin)
        ->getJson(route('admin.reports.data', ['type' => 'movements']))
        ->assertOk()
        ->assertJsonPath('rows.0.batch', (string) $old->id)
        ->assertJsonPath('rows.0.lot_cost', 4000);
});

test('sales by product exposes FIFO cost and margin', function () {
    $user = fifoUser('fifo-margin@example.com', 2);
    $product = fifoProduct($user);
    $ledger = app(StockLedger::class);

    $ledger->receive($product, 2, 4000, 5000, 'purchase_order', 1, $user, 'Old lot');

    $sale = fifoSale($product, $user);
    $ledger->consume($product, 1, $sale->items()->first(), $user, "Sold via {$sale->invoice_number}");

    $this->actingAs($user)
        ->getJson(route('cashier.reports.data', ['type' => 'products']))
        ->assertOk()
        ->assertJsonPath('rows.0.gross', 5000)
        ->assertJsonPath('rows.0.cost', 4000)
        ->assertJsonPath('rows.0.margin', 1000);
});

function fifoStore(): void
{
    StoreSetting::create([
        'store_name' => 'FIFO Store',
        'currency' => 'PHP',
        'tax_rate' => 0,
        'prices_include_tax' => false,
        'invoice_prefix' => 'INV',
    ]);
}

test('checkout splits a mixed price sale into one line per price tier', function () {
    $cashier = fifoUser('fifo-mixed-checkout@example.com', 2);
    fifoStore();
    $product = fifoProduct($cashier);
    $product->update(['selling_price' => 45000]);

    $ledger = app(StockLedger::class);
    $old = $ledger->receive($product, 1, 4000, 40000, 'purchase_order', 1, $cashier, 'Old lot');
    $new = $ledger->receive($product, 4, 4500, 45000, 'purchase_order', 2, $cashier, 'New lot');

    $sale = app(CreateSale::class)->handle([
        'items' => [['product_id' => $product->id, 'quantity' => 3]],
        'payment_method' => 'cash',
    ], $cashier);

    $items = $sale->items->sortBy('id')->values();

    expect($items)->toHaveCount(2)
        ->and($items[0]->quantity)->toBe(1)
        ->and((float) $items[0]->unit_price)->toBe(40000.0)
        ->and($items[1]->quantity)->toBe(2)
        ->and((float) $items[1]->unit_price)->toBe(45000.0)
        ->and((float) $sale->subtotal)->toBe(130000.0)
        ->and(fifoBatchRemaining($old->id))->toBe(0)
        ->and(fifoBatchRemaining($new->id))->toBe(2);

    $movements = StockMovement::query()->where('type', 'sale')->orderBy('id')->get();
    expect($movements->map(fn ($movement) => (float) $movement->batch->unit_price)->all())->toBe([40000.0, 45000.0]);
});

test('POS index exposes FIFO price tiers for a product', function () {
    $cashier = fifoUser('fifo-pos-tiers@example.com', 2);
    $product = fifoProduct($cashier);
    $ledger = app(StockLedger::class);

    $ledger->receive($product, 1, 4000, 40000, 'purchase_order', 1, $cashier, 'Old lot');
    $ledger->receive($product, 4, 4500, 45000, 'purchase_order', 2, $cashier, 'New lot');

    $this->actingAs($cashier)
        ->get(route('cashier.pos'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('products.data.0.price_tiers.0.unit_price', 40000)
            ->where('products.data.0.price_tiers.1.unit_price', 45000));
});

test('repricing open batches updates remaining stock but not sold history', function () {
    $user = fifoUser('fifo-reprice@example.com', 1);
    fifoStore();
    $product = fifoProduct($user);
    $product->update(['selling_price' => 30500]);

    $ledger = app(StockLedger::class);
    $batch = $ledger->receive($product, 3, 25000, 30500, 'purchase_order', 1, $user, 'Old lot');

    $sale = app(CreateSale::class)->handle([
        'items' => [['product_id' => $product->id, 'quantity' => 1]],
        'payment_method' => 'cash',
    ], $user);
    $soldItem = $sale->items->firstOrFail();

    $ledger->repriceOpenBatches((int) $product->id, 45000);

    expect((float) $batch->fresh()->unit_price)->toBe(45000.0)
        ->and((float) $soldItem->fresh()->unit_price)->toBe(30500.0)
        ->and($ledger->priceTiers((int) $product->id)[0]['unit_price'])->toBe(45000.0);
});

test('reprice a single batch without changing other open batches', function () {
    $user = fifoUser('fifo-batch-price@example.com', 1);
    $product = fifoProduct($user);

    $ledger = app(StockLedger::class);
    $old = $ledger->receive($product, 1, 50000, 65000, 'purchase_order', 1, $user, 'Old lot');
    $new = $ledger->receive($product, 3, 70000, 65000, 'purchase_order', 2, $user, 'New lot');

    $ledger->repriceBatch((int) $product->id, (int) $new->id, 85000);

    expect($ledger->priceTiers((int) $product->id))->toBe([
        ['batch_id' => $old->id, 'unit_price' => 65000.0, 'remaining' => 1],
        ['batch_id' => $new->id, 'unit_price' => 85000.0, 'remaining' => 3],
    ]);
});

test('return refunds the price of the exact sale tier', function () {
    $cashier = fifoUser('fifo-mixed-return@example.com', 2);
    $product = fifoProduct($cashier);
    $product->update(['selling_price' => 45000]);

    $ledger = app(StockLedger::class);
    $ledger->receive($product, 1, 4000, 40000, 'purchase_order', 1, $cashier, 'Old lot');
    $ledger->receive($product, 4, 4500, 45000, 'purchase_order', 2, $cashier, 'New lot');

    $sale = app(CreateSale::class)->handle([
        'items' => [['product_id' => $product->id, 'quantity' => 3]],
        'payment_method' => 'cash',
    ], $cashier);

    $oldItem = $sale->items->sortBy('id')->first();

    $response = $this->actingAs($cashier)->postJson(route('cashier.returns.store'), [
        'sale_id' => $sale->id,
        'reason' => 'Defective',
        'items' => [['sale_item_id' => $oldItem->id, 'quantity' => 1]],
    ]);

    $response->assertCreated()
        ->assertJsonPath('return.total_refund', '40000.00');

    $this->assertDatabaseHas('return_items', [
        'sale_item_id' => $oldItem->id,
        'quantity' => 1,
        'line_refund' => 40000,
    ]);
});
