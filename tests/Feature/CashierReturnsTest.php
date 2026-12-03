<?php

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

function cashierReturnsUser(string $email, int $roleId): User
{
    return User::create([
        'first_name' => 'Cashier',
        'last_name' => 'Returns',
        'role_id' => $roleId,
        'email' => $email,
        'password' => Hash::make('password'),
        'status' => true,
    ]);
}

function cashierReturnsSale(User $cashier, string $invoice, int $quantity = 2, string $status = 'completed'): Sale
{
    $category = Category::create([
        'name' => fake()->unique()->word(),
        'status' => true,
    ]);

    $product = Product::create([
        'sku' => fake()->unique()->numerify('CRT-#####'),
        'barcode' => fake()->unique()->numerify('97#########'),
        'name' => 'Cashier Return Product',
        'category_id' => $category->id,
        'unit' => 'pc',
        'cost_price' => 100,
        'selling_price' => 500,
        'reorder_level' => 1,
        'status' => true,
    ]);

    $customer = Customer::create([
        'first_name' => 'Ana',
        'last_name' => 'Reyes',
        'tin' => '111-222-333',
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

test('cashier can open the returns page', function () {
    $this->actingAs(cashierReturnsUser('cashier-page@example.com', 2))
        ->get(route('cashier.returns'))
        ->assertOk();
});

test('admin cannot open the cashier returns endpoints', function () {
    $this->actingAs(cashierReturnsUser('admin-denied@example.com', 1));

    $this->get(route('cashier.returns'))->assertForbidden();
    $this->getJson(route('cashier.returns.getdata'))->assertForbidden();
    $this->getJson(route('cashier.returns.sales'))->assertForbidden();
    $this->postJson(route('cashier.returns.store'), [])->assertForbidden();
});

test('cashier getdata returns only returns on their own sales', function () {
    $cashier = cashierReturnsUser('cashier-own@example.com', 2);
    $other = cashierReturnsUser('cashier-other@example.com', 2);

    $ownSale = cashierReturnsSale($cashier, 'INV-20261202-0101');
    $otherSale = cashierReturnsSale($other, 'INV-20261202-0102');

    foreach ([$ownSale, $otherSale] as $sale) {
        SaleReturn::create([
            'return_number' => fake()->unique()->numerify('RET-20261202-#####'),
            'sale_id' => $sale->id,
            'user_id' => $cashier->id,
            'reason' => 'Test return',
            'total_refund' => 500,
            'returned_at' => now(),
        ]);
    }

    $this->actingAs($cashier);

    $this->getJson(route('cashier.returns.getdata'))
        ->assertOk()
        ->assertJsonPath('returns.total', 1)
        ->assertJsonPath('returns.data.0.sale.invoice_number', $ownSale->invoice_number);

    $this->getJson(route('cashier.returns.getdata', ['search' => $otherSale->invoice_number]))
        ->assertOk()
        ->assertJsonPath('returns.total', 0);
});

test('cashier sale options include only their completed sales', function () {
    $cashier = cashierReturnsUser('cashier-options@example.com', 2);
    $other = cashierReturnsUser('cashier-options-other@example.com', 2);

    cashierReturnsSale($cashier, 'INV-20261202-0110');
    cashierReturnsSale($cashier, 'INV-20261202-0111', 2, 'voided');
    cashierReturnsSale($other, 'INV-20261202-0112');

    $this->actingAs($cashier)
        ->getJson(route('cashier.returns.sales'))
        ->assertOk()
        ->assertJsonCount(1, 'sales')
        ->assertJsonPath('sales.0.invoice_number', 'INV-20261202-0110');
});

test('cashier can load sale items but not another cashiers sale', function () {
    $cashier = cashierReturnsUser('cashier-items@example.com', 2);
    $other = cashierReturnsUser('cashier-items-other@example.com', 2);

    $ownSale = cashierReturnsSale($cashier, 'INV-20261202-0120', 3);
    $otherSale = cashierReturnsSale($other, 'INV-20261202-0121');

    $this->actingAs($cashier);

    $this->getJson(route('cashier.returns.sale', $ownSale->id))
        ->assertOk()
        ->assertJsonPath('sale.items.0.remaining_quantity', 3)
        ->assertJsonPath('sale.items.0.unit_price', '500.00');

    $this->getJson(route('cashier.returns.sale', $otherSale->id))
        ->assertNotFound();
});

test('cashier can record a return on their own sale and restore stock', function () {
    $cashier = cashierReturnsUser('cashier-create@example.com', 2);
    $sale = cashierReturnsSale($cashier, 'INV-20261202-0130', 2);
    $item = $sale->items()->first();

    $response = $this->actingAs($cashier)->postJson(route('cashier.returns.store'), [
        'sale_id' => $sale->id,
        'reason' => 'Returned at counter',
        'items' => [
            ['sale_item_id' => $item->id, 'quantity' => 1],
        ],
    ]);

    $response->assertCreated()
        ->assertJsonPath('return.return_number', 'RET-'.now()->format('Ymd').'-0001')
        ->assertJsonPath('return.total_refund', '500.00')
        ->assertJsonCount(1, 'return.items');

    $return = SaleReturn::query()->firstOrFail();

    $this->assertDatabaseHas('stock_movements', [
        'product_id' => $item->product_id,
        'user_id' => $cashier->id,
        'type' => 'return',
        'quantity' => 1,
        'reference_type' => 'return',
        'reference_id' => $return->id,
    ]);
});

test('cashier cannot return another cashiers sale', function () {
    $cashier = cashierReturnsUser('cashier-blocked@example.com', 2);
    $other = cashierReturnsUser('cashier-blocked-other@example.com', 2);
    $sale = cashierReturnsSale($other, 'INV-20261202-0140');
    $item = $sale->items()->first();

    $this->actingAs($cashier)
        ->postJson(route('cashier.returns.store'), [
            'sale_id' => $sale->id,
            'reason' => 'Not my sale',
            'items' => [
                ['sale_item_id' => $item->id, 'quantity' => 1],
            ],
        ])
        ->assertNotFound();

    expect(SaleReturn::query()->count())->toBe(0);
});

test('cashier cannot view another cashiers return', function () {
    $cashier = cashierReturnsUser('cashier-show@example.com', 2);
    $other = cashierReturnsUser('cashier-show-other@example.com', 2);
    $sale = cashierReturnsSale($other, 'INV-20261202-0150');

    $return = SaleReturn::create([
        'return_number' => 'RET-20261202-0150',
        'sale_id' => $sale->id,
        'user_id' => $other->id,
        'reason' => 'Other return',
        'total_refund' => 500,
        'returned_at' => now(),
    ]);

    $this->actingAs($cashier)
        ->getJson(route('cashier.returns.show', $return->id))
        ->assertNotFound();
});

test('cashier can view their own return details', function () {
    $cashier = cashierReturnsUser('cashier-detail@example.com', 2);
    $sale = cashierReturnsSale($cashier, 'INV-20261202-0160');
    $item = $sale->items()->first();

    $return = SaleReturn::create([
        'return_number' => 'RET-20261202-0160',
        'sale_id' => $sale->id,
        'user_id' => $cashier->id,
        'reason' => 'Defective',
        'total_refund' => 500,
        'returned_at' => now(),
    ]);

    $return->items()->create([
        'sale_item_id' => $item->id,
        'quantity' => 1,
        'line_refund' => 500,
    ]);

    $this->actingAs($cashier)
        ->getJson(route('cashier.returns.show', $return->id))
        ->assertOk()
        ->assertJsonPath('return.sale.invoice_number', $sale->invoice_number)
        ->assertJsonCount(1, 'return.items');
});
