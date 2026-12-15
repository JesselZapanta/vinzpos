<?php

use App\Actions\StockLedger;
use App\Models\Category;
use App\Models\Customer;
use App\Models\Payment;
use App\Models\Product;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\StockMovement;
use App\Models\StoreSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;

uses(RefreshDatabase::class);

function posTestUser(int $roleId): User
{
    return User::create([
        'first_name' => 'Test',
        'last_name' => 'Cashier',
        'role_id' => $roleId,
        'email' => "pos-{$roleId}@example.com",
        'password' => Hash::make('password'),
        'status' => true,
    ]);
}

function posTestStore(bool $pricesIncludeTax = true): void
{
    StoreSetting::create([
        'store_name' => 'Test Store',
        'currency' => 'PHP',
        'tax_rate' => 12,
        'prices_include_tax' => $pricesIncludeTax,
        'invoice_prefix' => 'INV',
    ]);
}

function posTestProduct(int $onHand = 10, ?User $user = null): Product
{
    $category = Category::create([
        'name' => fake()->unique()->word(),
        'status' => true,
    ]);

    $product = Product::create([
        'sku' => fake()->unique()->numerify('SKU-#####'),
        'barcode' => fake()->unique()->numerify('88#########'),
        'name' => 'Test Laptop',
        'category_id' => $category->id,
        'unit' => 'pc',
        'cost_price' => 100,
        'selling_price' => 500,
        'reorder_level' => 1,
        'status' => true,
    ]);

    if ($onHand > 0) {
        $user ??= User::create([
            'first_name' => 'Stock',
            'last_name' => 'Clerk',
            'role_id' => 2,
            'email' => fake()->unique()->safeEmail(),
            'password' => Hash::make('password'),
            'status' => true,
        ]);

        app(StockLedger::class)->receive(
            $product,
            $onHand,
            100,
            500,
            'purchase_order',
            $product->id,
            $user,
            'Opening stock',
        );
    }

    return $product;
}

/**
 * @return array<string, mixed>
 */
function posPayload(Product $product, int $quantity = 1): array
{
    return [
        'items' => [
            ['product_id' => $product->id, 'quantity' => $quantity],
        ],
        'customer' => [
            'first_name' => 'Juan',
            'last_name' => 'Dela Cruz',
            'tin' => '123-456-789',
        ],
        'payment_method' => 'cash',
    ];
}

test('guests cannot complete a sale', function () {
    $this->postJson(route('cashier.pos.store'), [])
        ->assertUnauthorized();
});

test('admins cannot complete a sale', function () {
    $this->actingAs(posTestUser(1))
        ->postJson(route('cashier.pos.store'), [])
        ->assertForbidden();
});

test('checkout rejects an empty cart and missing payment method', function () {
    $this->actingAs(posTestUser(2))
        ->postJson(route('cashier.pos.store'), [])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['items', 'payment_method']);
});

test('checkout persists the sale using database prices and ignores client totals', function () {
    $cashier = posTestUser(2);
    posTestStore();
    $product = posTestProduct(10);

    $payload = posPayload($product, 2);
    $payload['discount_total'] = 100;
    $payload['items'][0]['unit_cost'] = 1;
    $payload['items'][0]['line_total'] = 1;
    $payload['subtotal'] = 1;
    $payload['total'] = 1;

    $response = $this->actingAs($cashier)
        ->postJson(route('cashier.pos.store'), $payload);

    $response->assertCreated()
        ->assertJsonPath('message', 'Sale completed.')
        ->assertJsonPath('sale.cashier.first_name', 'Test');

    $sale = Sale::firstOrFail();
    $customer = Customer::firstOrFail();

    expect($sale->invoice_number)->toMatch('/^INV-\d{8}-\d{4}$/');
    expect(substr($sale->invoice_number, 4, 8))->toBe(now()->format('Ymd'));

    $this->assertDatabaseHas('sales', [
        'id' => $sale->id,
        'cashier_id' => $cashier->id,
        'customer_id' => $customer->id,
        'subtotal' => '1000.00',
        'discount_total' => '100.00',
        'tax_total' => '108.00',
        'total' => '1008.00',
        'status' => 'completed',
    ]);
    $this->assertDatabaseHas('sale_items', [
        'sale_id' => $sale->id,
        'product_id' => $product->id,
        'product_name' => 'Test Laptop',
        'quantity' => 2,
        'unit_price' => '500.00',
        'line_total' => '1000.00',
    ]);
    $this->assertDatabaseHas('payments', [
        'sale_id' => $sale->id,
        'method' => 'cash',
        'amount' => '1008.00',
    ]);
    $movement = StockMovement::query()
        ->where('type', 'sale')
        ->where('reference_type', 'sale')
        ->where('reference_id', $sale->id)
        ->firstOrFail();

    $this->assertDatabaseHas('stock_batches', [
        'id' => $movement->batch_id,
        'product_id' => $product->id,
    ]);

    expect((int) $movement->quantity)->toBe(-2)
        ->and(StockMovement::whereHas('batch', fn ($query) => $query->where('product_id', $product->id))->sum('quantity'))->toBe(8);
});

test('checkout rejects a quantity greater than available stock', function () {
    posTestStore();
    $product = posTestProduct(1);

    $response = $this->actingAs(posTestUser(2))
        ->postJson(route('cashier.pos.store'), posPayload($product, 3));

    $response->assertUnprocessable()
        ->assertJsonPath('message', 'No items left for Test Laptop.');

    expect(Sale::count())->toBe(0);
    expect(SaleItem::count())->toBe(0);
    expect(Payment::count())->toBe(0);
    expect(StockMovement::where('type', 'sale')->count())->toBe(0);
});

test('checkout allows a quantity equal to available stock', function () {
    posTestStore();
    $product = posTestProduct(2);

    $this->actingAs(posTestUser(2))
        ->postJson(route('cashier.pos.store'), posPayload($product, 2))
        ->assertCreated();

    expect(SaleItem::firstOrFail()->quantity)->toBe(2);
    expect(StockMovement::whereHas('batch', fn ($query) => $query->where('product_id', $product->id))->sum('quantity'))->toBe(0);
});

test('checkout rejects an out of stock product', function () {
    posTestStore();
    $product = posTestProduct(0);

    $response = $this->actingAs(posTestUser(2))
        ->postJson(route('cashier.pos.store'), posPayload($product));

    $response->assertUnprocessable()
        ->assertJsonPath('message', 'No items left for Test Laptop.');

    expect(Sale::count())->toBe(0);
    expect(StockMovement::where('type', 'sale')->count())->toBe(0);
});

test('checkout rejects an unsupported payment method', function () {
    posTestStore();
    $product = posTestProduct();
    $payload = posPayload($product);
    $payload['payment_method'] = 'bitcoin';

    $this->actingAs(posTestUser(2))
        ->postJson(route('cashier.pos.store'), $payload)
        ->assertUnprocessable()
        ->assertJsonValidationErrors('payment_method');

    expect(Sale::count())->toBe(0);
});

test('checkout sets zero tax when prices exclude tax', function () {
    posTestStore(false);
    $product = posTestProduct(5);
    $payload = posPayload($product, 2);
    $payload['discount_total'] = 100;

    $this->actingAs(posTestUser(2))
        ->postJson(route('cashier.pos.store'), $payload)
        ->assertCreated();

    $this->assertDatabaseHas('sales', [
        'subtotal' => '1000.00',
        'discount_total' => '100.00',
        'tax_total' => '0.00',
        'total' => '900.00',
    ]);
    expect(Payment::firstOrFail()->amount)->toBe('900.00');
});

test('checkout generates unique invoice numbers for the same day', function () {
    posTestStore();
    $product = posTestProduct(10);

    $this->actingAs(posTestUser(2));

    $first = $this->postJson(route('cashier.pos.store'), posPayload($product, 1))
        ->assertCreated()
        ->json('sale.invoice_number');
    $second = $this->postJson(route('cashier.pos.store'), posPayload($product, 1))
        ->assertCreated()
        ->json('sale.invoice_number');

    expect($first)->toMatch('/^INV-\d{8}-\d{4}$/');
    expect($second)->toMatch('/^INV-\d{8}-\d{4}$/');
    expect($first)->not->toBe($second);
    expect(Sale::count())->toBe(2);
});

test('checkout leaves the customer optional', function () {
    posTestStore();
    $product = posTestProduct();
    $payload = posPayload($product);
    unset($payload['customer']);

    $this->actingAs(posTestUser(2))
        ->postJson(route('cashier.pos.store'), $payload)
        ->assertCreated();

    expect(Customer::count())->toBe(0);
    expect(Sale::firstOrFail()->customer_id)->toBeNull();
});
