<?php

use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use App\Models\Role;
use App\Models\StockBatch;
use App\Models\StockMovement;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;

uses(RefreshDatabase::class);

function productDirectoryAdmin(): User
{
    $role = Role::firstOrCreate(
        ['slug' => 'admin'],
        ['name' => 'Administrator'],
    );

    return User::create([
        'first_name' => 'Admin',
        'last_name' => 'User',
        'role_id' => $role->id,
        'email' => 'admin-products@example.com',
        'password' => Hash::make('password'),
        'status' => true,
    ]);
}

function productDirectoryProduct(
    Category $category,
    string $name,
    bool $status,
    int $reorderLevel,
    ?Brand $brand = null,
): Product {
    return Product::create([
        'sku' => fake()->unique()->numerify('PRD-#####'),
        'barcode' => fake()->unique()->numerify('97#########'),
        'name' => $name,
        'category_id' => $category->id,
        'brand_id' => $brand?->id,
        'unit' => 'pc',
        'cost_price' => 100,
        'selling_price' => 150,
        'reorder_level' => $reorderLevel,
        'status' => $status,
    ]);
}

test('admin can filter products by category, brand, and status with directory stats', function () {
    $admin = productDirectoryAdmin();

    $peripherals = Category::create(['name' => 'Peripherals', 'status' => true]);
    $storage = Category::create(['name' => 'Storage', 'status' => true]);
    $logitech = Brand::create(['name' => 'Logitech', 'status' => true]);
    $brand = Brand::create(['name' => 'Seagate', 'status' => true]);

    $inStock = productDirectoryProduct($peripherals, 'In Stock Mouse', true, 5, $logitech);
    $lowStock = productDirectoryProduct($peripherals, 'Low Stock Keyboard', true, 5, $logitech);
    $inactive = productDirectoryProduct($storage, 'Retired Drive', false, 0, $brand);

    $inStockBatch = StockBatch::create([
        'product_id' => $inStock->id,
        'unit_cost' => 100,
        'unit_price' => 150,
        'received_at' => now(),
    ]);

    StockMovement::create([
        'batch_id' => $inStockBatch->id,
        'type' => 'opening',
        'quantity' => 10,
        'occurred_at' => now(),
    ]);

    $response = $this->actingAs($admin)
        ->getJson(route('admin.products.getdata', [
            'category_id' => $peripherals->id,
            'brand_id' => $logitech->id,
            'status' => '1',
        ]));

    $response
        ->assertOk()
        ->assertJsonPath('products.total', 2)
        ->assertJsonPath('products.data.0.id', $lowStock->id)
        ->assertJsonPath('products.data.1.id', $inStock->id)
        ->assertJsonPath('products.data.1.on_hand', 10)
        ->assertJsonPath('products.data.0.category.name', 'Peripherals')
        ->assertJsonPath('products.data.0.brand.name', 'Logitech')
        ->assertJsonPath('products.data.0.has_references', false)
        ->assertJsonPath('products.data.1.has_references', true)
        ->assertJsonPath('stats.total', 3)
        ->assertJsonPath('stats.active', 2)
        ->assertJsonPath('stats.inactive', 1)
        ->assertJsonPath('stats.low_stock', 1);

    expect($inactive->fresh())->not->toBeNull();
});

test('a product used in stock movements cannot be deleted', function () {
    $admin = productDirectoryAdmin();

    $category = Category::create(['name' => 'Accessories', 'status' => true]);
    $used = productDirectoryProduct($category, 'Used Product', true, 0);
    $unused = productDirectoryProduct($category, 'Unused Product', true, 0);

    $batch = StockBatch::create([
        'product_id' => $used->id,
        'unit_cost' => 100,
        'unit_price' => 150,
        'received_at' => now(),
    ]);

    StockMovement::create([
        'batch_id' => $batch->id,
        'type' => 'opening',
        'quantity' => 5,
        'occurred_at' => now(),
    ]);

    $this->actingAs($admin)
        ->deleteJson(route('admin.products.delete', $used->id))
        ->assertStatus(400);

    expect($used->fresh())->not->toBeNull();

    $this->actingAs($admin)
        ->deleteJson(route('admin.products.delete', $unused->id))
        ->assertOk();

    expect(Product::find($unused->id))->toBeNull();
});
