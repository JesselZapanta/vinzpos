<?php

use App\Models\Category;
use App\Models\Customer;
use App\Models\Payment;
use App\Models\Product;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;

uses(RefreshDatabase::class);

function historyUser(string $email, int $roleId): User
{
    return User::create([
        'first_name' => 'History',
        'last_name' => 'User',
        'role_id' => $roleId,
        'email' => $email,
        'password' => Hash::make('password'),
        'status' => true,
    ]);
}

function historySale(User $cashier, string $invoice, string $soldAt, string $status = 'completed'): Sale
{
    $category = Category::create([
        'name' => fake()->unique()->word(),
        'status' => true,
    ]);

    $product = Product::create([
        'sku' => fake()->unique()->numerify('HIST-#####'),
        'barcode' => fake()->unique()->numerify('99#########'),
        'name' => 'History Product',
        'category_id' => $category->id,
        'unit' => 'pc',
        'cost_price' => 100,
        'selling_price' => 200,
        'reorder_level' => 1,
        'status' => true,
    ]);

    $customer = Customer::create([
        'first_name' => 'Juan',
        'last_name' => 'Dela Cruz',
        'tin' => '123-456-789',
    ]);

    $sale = Sale::create([
        'invoice_number' => $invoice,
        'cashier_id' => $cashier->id,
        'customer_id' => $customer->id,
        'status' => $status,
        'subtotal' => 200,
        'discount_total' => 0,
        'tax_total' => 0,
        'total' => 200,
        'sold_at' => $soldAt,
    ]);

    SaleItem::create([
        'sale_id' => $sale->id,
        'product_id' => $product->id,
        'product_name' => $product->name,
        'sku' => $product->sku,
        'quantity' => 1,
        'unit_price' => 200,
        'discount_amount' => 0,
        'line_total' => 200,
    ]);

    Payment::create([
        'sale_id' => $sale->id,
        'method' => 'cash',
        'amount' => 200,
    ]);

    return $sale;
}

test('admin can open the sales history page', function () {
    $this->actingAs(historyUser('admin-history@example.com', 1))
        ->get(route('admin.sales-history'))
        ->assertOk();
});

test('cashier can open their sales history page', function () {
    $this->actingAs(historyUser('cashier-history@example.com', 2))
        ->get(route('cashier.sales-history'))
        ->assertOk();
});

test('cashier cannot open the admin sales history', function () {
    $this->actingAs(historyUser('cashier-denied@example.com', 2))
        ->get(route('admin.sales-history'))
        ->assertForbidden();
});

test('admin getdata filters sales by search, status, date and cashier', function () {
    $first = historyUser('cashier-one@example.com', 2);
    $second = historyUser('cashier-two@example.com', 2);

    historySale($first, 'INV-20261201-0001', '2026-12-01 10:00:00');
    historySale($first, 'INV-20261202-0002', '2026-12-02 10:00:00', 'voided');
    historySale($second, 'INV-20261203-0003', '2026-12-03 10:00:00');

    $this->actingAs(historyUser('admin-filter@example.com', 1));

    $this->getJson(route('admin.sales-history.getdata'))
        ->assertOk()
        ->assertJsonPath('sales.total', 3)
        ->assertJsonCount(3, 'sales.data')
        ->assertJsonPath('stats.total', 3)
        ->assertJsonPath('stats.completed', 2)
        ->assertJsonPath('stats.voided', 1)
        ->assertJsonPath('stats.revenue', 400);

    $this->getJson(route('admin.sales-history.getdata', [
        'search' => 'INV-20261202',
    ]))
        ->assertOk()
        ->assertJsonPath('sales.total', 1)
        ->assertJsonPath('sales.data.0.invoice_number', 'INV-20261202-0002')
        ->assertJsonPath('stats.total', 1)
        ->assertJsonPath('stats.completed', 0)
        ->assertJsonPath('stats.voided', 1)
        ->assertJsonPath('stats.revenue', 0);

    $this->getJson(route('admin.sales-history.getdata', [
        'status' => 'voided',
    ]))
        ->assertOk()
        ->assertJsonPath('sales.total', 1);

    $this->getJson(route('admin.sales-history.getdata', [
        'date_from' => '2026-12-02',
        'date_to' => '2026-12-03',
    ]))
        ->assertOk()
        ->assertJsonPath('sales.total', 2)
        ->assertJsonPath('stats.total', 2)
        ->assertJsonPath('stats.completed', 1)
        ->assertJsonPath('stats.voided', 1)
        ->assertJsonPath('stats.revenue', 200);

    $this->getJson(route('admin.sales-history.getdata', [
        'cashier_id' => $second->id,
    ]))
        ->assertOk()
        ->assertJsonPath('sales.total', 1)
        ->assertJsonPath('sales.data.0.invoice_number', 'INV-20261203-0003');
});

test('cashier getdata returns only their own sales', function () {
    $first = historyUser('cashier-own@example.com', 2);
    $second = historyUser('cashier-other@example.com', 2);

    historySale($first, 'INV-20261202-0010', '2026-12-02 10:00:00');
    historySale($second, 'INV-20261202-0011', '2026-12-02 11:00:00');

    $this->actingAs($first)
        ->getJson(route('cashier.sales-history.getdata'))
        ->assertOk()
        ->assertJsonPath('sales.total', 1)
        ->assertJsonPath('sales.data.0.invoice_number', 'INV-20261202-0010')
        ->assertJsonPath('stats.total', 1)
        ->assertJsonPath('stats.completed', 1)
        ->assertJsonPath('stats.voided', 0)
        ->assertJsonPath('stats.revenue', 200);

    $this->getJson(route('cashier.sales-history.getdata', [
        'status' => 'voided',
    ]))
        ->assertOk()
        ->assertJsonPath('sales.total', 0)
        ->assertJsonPath('stats.total', 0)
        ->assertJsonPath('stats.completed', 0)
        ->assertJsonPath('stats.voided', 0)
        ->assertJsonPath('stats.revenue', 0);
});

test('admin can view any sale details', function () {
    $cashier = historyUser('cashier-detail@example.com', 2);
    $sale = historySale($cashier, 'INV-20261202-0020', '2026-12-02 10:00:00');

    $this->actingAs(historyUser('admin-detail@example.com', 1))
        ->getJson(route('admin.sales-history.show', $sale->id))
        ->assertOk()
        ->assertJsonPath('sale.invoice_number', 'INV-20261202-0020')
        ->assertJsonCount(1, 'sale.items')
        ->assertJsonCount(1, 'sale.payments')
        ->assertJsonPath('sale.customer.first_name', 'Juan');
});

test('cashier cannot view another cashiers sale', function () {
    $owner = historyUser('cashier-owner@example.com', 2);
    $other = historyUser('cashier-intruder@example.com', 2);
    $sale = historySale($owner, 'INV-20261202-0030', '2026-12-02 10:00:00');

    $this->actingAs($other)
        ->getJson(route('cashier.sales-history.show', $sale->id))
        ->assertNotFound();
});
