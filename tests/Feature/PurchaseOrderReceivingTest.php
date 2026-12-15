<?php

use App\Models\Category;
use App\Models\Product;
use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use App\Models\StockMovement;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;

uses(RefreshDatabase::class);

function poReceiveUser(): User
{
    return User::create([
        'first_name' => 'PO',
        'last_name' => 'Admin',
        'role_id' => 1,
        'email' => fake()->unique()->safeEmail(),
        'password' => Hash::make('password'),
        'status' => true,
    ]);
}

/**
 * @return array{order: PurchaseOrder, item: PurchaseOrderItem, product: Product}
 */
function poReceiveSetup(): array
{
    $category = Category::create([
        'name' => fake()->unique()->word(),
        'status' => true,
    ]);

    $product = Product::create([
        'sku' => fake()->unique()->numerify('PO-#####'),
        'barcode' => fake()->unique()->numerify('93#########'),
        'name' => 'PO Receive Product',
        'category_id' => $category->id,
        'unit' => 'pc',
        'cost_price' => 40000,
        'selling_price' => 65000,
        'reorder_level' => 1,
        'status' => true,
    ]);

    $supplier = Supplier::create([
        'name' => fake()->unique()->company(),
        'status' => true,
    ]);

    $order = PurchaseOrder::create([
        'po_number' => fake()->unique()->numerify('PO-RCV-####'),
        'supplier_id' => $supplier->id,
        'user_id' => poReceiveUser()->id,
        'status' => 'ordered',
    ]);

    $item = PurchaseOrderItem::create([
        'purchase_order_id' => $order->id,
        'product_id' => $product->id,
        'quantity' => 3,
        'unit_cost' => 40000,
    ]);

    return ['order' => $order, 'item' => $item, 'product' => $product];
}

test('receiving requires a selling price for every item', function () {
    ['order' => $order] = poReceiveSetup();

    $this->actingAs(poReceiveUser())
        ->postJson(route('admin.purchase-orders.receive', $order->id), [])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('items');
});

test('receiving captures the confirmed selling price in the batch and product', function () {
    ['order' => $order, 'item' => $item, 'product' => $product] = poReceiveSetup();

    $this->actingAs(poReceiveUser())
        ->postJson(route('admin.purchase-orders.receive', $order->id), [
            'items' => [
                [
                    'purchase_order_item_id' => $item->id,
                    'selling_price' => 85000,
                ],
            ],
        ])
        ->assertOk();

    $this->assertDatabaseHas('purchase_orders', [
        'id' => $order->id,
        'status' => 'received',
    ]);

    $this->assertDatabaseHas('products', [
        'id' => $product->id,
        'selling_price' => 85000,
    ]);

    $movement = StockMovement::query()
        ->where('type', 'purchase_receipt')
        ->whereHas('batch', fn ($query) => $query->where('product_id', $product->id))
        ->firstOrFail();

    expect((float) $movement->batch->unit_price)->toBe(85000.0)
        ->and((int) $movement->quantity)->toBe(3)
        ->and((int) $movement->batch->product_id)->toBe((int) $product->id);
});
