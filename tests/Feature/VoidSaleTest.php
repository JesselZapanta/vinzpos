<?php

use App\Actions\StockLedger;
use App\Models\Category;
use App\Models\Customer;
use App\Models\Payment;
use App\Models\Product;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\SaleReturn;
use App\Models\StockMovement;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;

uses(RefreshDatabase::class);

function voidSaleUser(string $email, int $roleId): User
{
    return User::create([
        'first_name' => 'Void',
        'last_name' => 'User',
        'role_id' => $roleId,
        'email' => $email,
        'password' => Hash::make('password'),
        'status' => true,
    ]);
}

function voidSaleSetup(User $cashier, string $invoice, string $status = 'completed'): Sale
{
    $category = Category::create([
        'name' => fake()->unique()->word(),
        'status' => true,
    ]);

    $product = Product::create([
        'sku' => fake()->unique()->numerify('VOID-#####'),
        'barcode' => fake()->unique()->numerify('96#########'),
        'name' => 'Void Test Product',
        'category_id' => $category->id,
        'unit' => 'pc',
        'cost_price' => 100,
        'selling_price' => 500,
        'reorder_level' => 1,
        'status' => true,
    ]);

    $customer = Customer::create([
        'first_name' => 'Pedro',
        'last_name' => 'Cruz',
        'tin' => '555-666-777',
    ]);

    $ledger = app(StockLedger::class);
    $ledger->receive($product, 10, 100, 500, 'purchase_order', $product->id, $cashier, 'Opening stock');

    $sale = Sale::create([
        'invoice_number' => $invoice,
        'cashier_id' => $cashier->id,
        'customer_id' => $customer->id,
        'status' => $status,
        'subtotal' => 1000,
        'discount_total' => 0,
        'tax_total' => 0,
        'total' => 1000,
        'sold_at' => now(),
    ]);

    $saleItem = SaleItem::create([
        'sale_id' => $sale->id,
        'product_id' => $product->id,
        'product_name' => $product->name,
        'sku' => $product->sku,
        'quantity' => 2,
        'unit_price' => 500,
        'discount_amount' => 0,
        'line_total' => 1000,
    ]);

    $ledger->consume($product, 2, $saleItem, $cashier, "Sold via {$invoice}");

    Payment::create([
        'sale_id' => $sale->id,
        'method' => 'cash',
        'amount' => 1000,
    ]);

    return $sale;
}

test('admin can open the void sales page', function () {
    $this->actingAs(voidSaleUser('admin-void-page@example.com', 1))
        ->get(route('admin.void-sales'))
        ->assertOk();
});

test('cashier cannot open the void sales endpoints', function () {
    $this->actingAs(voidSaleUser('cashier-void-page@example.com', 2));

    $this->get(route('admin.void-sales'))->assertForbidden();
    $this->getJson(route('admin.void-sales.getdata'))->assertForbidden();
    $this->getJson(route('admin.void-sales.search'))->assertForbidden();
    $this->postJson(route('admin.void-sales.store'), [])->assertForbidden();
    $this->postJson(route('admin.void-sales.reverse', 1))->assertForbidden();
});

test('admin getdata lists only voided sales and searches them by invoice, customer and product', function () {
    $cashier = voidSaleUser('cashier-list@example.com', 2);
    voidSaleSetup($cashier, 'INV-20261203-0001');
    voidSaleSetup($cashier, 'INV-20261203-0002', 'voided');

    $this->actingAs(voidSaleUser('admin-list@example.com', 1));

    $this->getJson(route('admin.void-sales.getdata'))
        ->assertOk()
        ->assertJsonPath('sales.total', 1)
        ->assertJsonPath('sales.data.0.invoice_number', 'INV-20261203-0002')
        ->assertJsonPath('sales.data.0.status', 'voided')
        ->assertJsonPath('sales.data.0.returns_count', 0)
        ->assertJsonPath('stats.total', 1)
        ->assertJsonPath('stats.amount', 1000)
        ->assertJsonPath('stats.items', 2)
        ->assertJsonPath('stats.reversible', 1);

    $this->getJson(route('admin.void-sales.getdata', ['search' => 'INV-20261203-0001']))
        ->assertOk()
        ->assertJsonPath('sales.total', 0);

    $this->getJson(route('admin.void-sales.getdata', ['search' => 'INV-20261203-0002']))
        ->assertOk()
        ->assertJsonPath('sales.total', 1);

    $this->getJson(route('admin.void-sales.getdata', ['search' => 'Pedro']))
        ->assertOk()
        ->assertJsonPath('sales.total', 1);

    $this->getJson(route('admin.void-sales.getdata', ['search' => 'Void Test Product']))
        ->assertOk()
        ->assertJsonPath('sales.total', 1);
});

test('server side sale search finds completed sales only', function () {
    $cashier = voidSaleUser('cashier-search@example.com', 2);
    voidSaleSetup($cashier, 'INV-20261203-0010');
    voidSaleSetup($cashier, 'INV-20261203-0011', 'voided');

    $this->actingAs(voidSaleUser('admin-search@example.com', 1));

    $this->getJson(route('admin.void-sales.search'))
        ->assertOk()
        ->assertJsonCount(1, 'sales')
        ->assertJsonPath('sales.0.invoice_number', 'INV-20261203-0010')
        ->assertJsonPath('sales.0.status', 'completed');

    $this->getJson(route('admin.void-sales.search', ['search' => 'INV-20261203-0010']))
        ->assertOk()
        ->assertJsonCount(1, 'sales');

    $this->getJson(route('admin.void-sales.search', ['search' => 'VOID-']))
        ->assertOk()
        ->assertJsonCount(1, 'sales');
});

test('admin can view sale details before voiding', function () {
    $cashier = voidSaleUser('cashier-detail@example.com', 2);
    $sale = voidSaleSetup($cashier, 'INV-20261203-0020');

    $this->actingAs(voidSaleUser('admin-detail@example.com', 1))
        ->getJson(route('admin.void-sales.show', $sale->id))
        ->assertOk()
        ->assertJsonPath('sale.invoice_number', $sale->invoice_number)
        ->assertJsonCount(1, 'sale.items')
        ->assertJsonCount(1, 'sale.payments')
        ->assertJsonPath('sale.customer.first_name', 'Pedro')
        ->assertJsonPath('sale.returns_count', 0);
});

test('admin can void a sale and reverse its stock without deleting records', function () {
    $cashier = voidSaleUser('cashier-void@example.com', 2);
    $sale = voidSaleSetup($cashier, 'INV-20261203-0030');
    $item = $sale->items()->first();
    $admin = voidSaleUser('admin-void@example.com', 1);

    $this->actingAs($admin)
        ->postJson(route('admin.void-sales.store'), ['sale_id' => $sale->id])
        ->assertCreated()
        ->assertJsonPath('sale.status', 'voided')
        ->assertJsonPath('message', 'Sale voided successfully');

    $this->assertDatabaseHas('sales', [
        'id' => $sale->id,
        'status' => 'voided',
    ]);
    $this->assertDatabaseHas('sale_items', ['id' => $item->id]);
    $this->assertDatabaseHas('payments', ['sale_id' => $sale->id]);

    $movement = StockMovement::query()
        ->where('user_id', $admin->id)
        ->where('type', 'void_reversal')
        ->where('quantity', 2)
        ->where('reference_type', 'void_reversal')
        ->where('reference_id', $sale->id)
        ->firstOrFail();

    $this->assertDatabaseHas('stock_batches', [
        'id' => $movement->batch_id,
        'product_id' => $item->product_id,
    ]);

    $onHand = StockMovement::query()
        ->whereHas('batch', fn ($query) => $query->where('product_id', $item->product_id))
        ->sum('quantity');

    expect($onHand)->toBe(10);
});

test('sale with returns cannot be voided', function () {
    $cashier = voidSaleUser('cashier-returned@example.com', 2);
    $sale = voidSaleSetup($cashier, 'INV-20261203-0040');
    $admin = voidSaleUser('admin-returned@example.com', 1);

    SaleReturn::create([
        'return_number' => 'RET-20261203-0040',
        'sale_id' => $sale->id,
        'user_id' => $admin->id,
        'reason' => 'Damaged',
        'total_refund' => 500,
        'returned_at' => now(),
    ]);

    $this->actingAs($admin)
        ->postJson(route('admin.void-sales.store'), ['sale_id' => $sale->id])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('sale');

    expect($sale->fresh()->status)->toBe('completed');
    expect(StockMovement::query()->where('type', 'void_reversal')->count())->toBe(0);
});

test('already voided sale cannot be voided again', function () {
    $cashier = voidSaleUser('cashier-twice@example.com', 2);
    $sale = voidSaleSetup($cashier, 'INV-20261203-0050', 'voided');

    $this->actingAs(voidSaleUser('admin-twice@example.com', 1))
        ->postJson(route('admin.void-sales.store'), ['sale_id' => $sale->id])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('sale');

    expect(StockMovement::query()->where('type', 'void_reversal')->count())->toBe(0);
});

test('store requires a sale id', function () {
    $this->actingAs(voidSaleUser('admin-required@example.com', 1))
        ->postJson(route('admin.void-sales.store'), [])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('sale_id');
});

test('admin can reverse a void and deduct the restored stock', function () {
    $cashier = voidSaleUser('cashier-reverse@example.com', 2);
    $sale = voidSaleSetup($cashier, 'INV-20261203-0060');
    $item = $sale->items()->first();
    $admin = voidSaleUser('admin-reverse@example.com', 1);

    $this->actingAs($admin)
        ->postJson(route('admin.void-sales.store'), ['sale_id' => $sale->id])
        ->assertCreated();

    $this->actingAs($admin)
        ->postJson(route('admin.void-sales.reverse', $sale->id))
        ->assertOk()
        ->assertJsonPath('sale.status', 'completed')
        ->assertJsonPath('message', 'Void reversed successfully');

    $this->assertDatabaseHas('sales', [
        'id' => $sale->id,
        'status' => 'completed',
    ]);

    $movements = StockMovement::query()
        ->where('type', 'void_reversal')
        ->where('reference_id', $sale->id)
        ->orderBy('id')
        ->get();

    expect($movements->pluck('quantity')->all())->toBe([2, -2]);

    $onHand = StockMovement::query()
        ->whereHas('batch', fn ($query) => $query->where('product_id', $item->product_id))
        ->sum('quantity');

    expect($onHand)->toBe(8);
});

test('reverse rejects a sale that is not voided', function () {
    $cashier = voidSaleUser('cashier-not-voided@example.com', 2);
    $sale = voidSaleSetup($cashier, 'INV-20261203-0070');

    $this->actingAs(voidSaleUser('admin-not-voided@example.com', 1))
        ->postJson(route('admin.void-sales.reverse', $sale->id))
        ->assertUnprocessable()
        ->assertJsonValidationErrors('sale');

    expect($sale->fresh()->status)->toBe('completed');
});

test('reverse rejects a voided sale with returns', function () {
    $cashier = voidSaleUser('cashier-returned-void@example.com', 2);
    $sale = voidSaleSetup($cashier, 'INV-20261203-0080', 'voided');
    $admin = voidSaleUser('admin-returned-void@example.com', 1);

    SaleReturn::create([
        'return_number' => 'RET-20261203-0080',
        'sale_id' => $sale->id,
        'user_id' => $admin->id,
        'reason' => 'Damaged',
        'total_refund' => 500,
        'returned_at' => now(),
    ]);

    $this->actingAs($admin)
        ->postJson(route('admin.void-sales.reverse', $sale->id))
        ->assertUnprocessable()
        ->assertJsonValidationErrors('sale');

    expect($sale->fresh()->status)->toBe('voided');
});
