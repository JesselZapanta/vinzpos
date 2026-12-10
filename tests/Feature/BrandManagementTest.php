<?php

use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;

uses(RefreshDatabase::class);

function brandDirectoryAdmin(): User
{
    $role = Role::firstOrCreate(
        ['slug' => 'admin'],
        ['name' => 'Administrator'],
    );

    return User::create([
        'first_name' => 'Admin',
        'last_name' => 'User',
        'role_id' => $role->id,
        'email' => 'admin-brands@example.com',
        'password' => Hash::make('password'),
        'status' => true,
    ]);
}

function brandDirectoryProduct(Brand $brand): Product
{
    $category = Category::create([
        'name' => 'Brand Test Category',
        'status' => true,
    ]);

    return Product::create([
        'sku' => fake()->unique()->numerify('BRD-#####'),
        'barcode' => fake()->unique()->numerify('95#########'),
        'name' => 'Brand Test Product',
        'category_id' => $category->id,
        'brand_id' => $brand->id,
        'unit' => 'pc',
        'cost_price' => 100,
        'selling_price' => 150,
        'reorder_level' => 1,
        'status' => true,
    ]);
}

test('admin can filter brands by status with directory stats', function () {
    $admin = brandDirectoryAdmin();

    $active = Brand::create([
        'name' => 'Active Brand',
        'description' => 'Visible to staff',
        'status' => true,
    ]);
    Brand::create([
        'name' => 'Inactive Brand',
        'description' => 'Hidden from staff',
        'status' => false,
    ]);
    brandDirectoryProduct($active);

    $this->actingAs($admin)
        ->getJson(route('admin.brands.getdata', [
            'search' => 'Brand',
            'status' => '1',
        ]))
        ->assertOk()
        ->assertJsonPath('brands.total', 1)
        ->assertJsonPath('brands.data.0.id', $active->id)
        ->assertJsonPath('brands.data.0.products_count', 1)
        ->assertJsonPath('stats.total', 2)
        ->assertJsonPath('stats.active', 1)
        ->assertJsonPath('stats.inactive', 1)
        ->assertJsonPath('stats.products', 1);
});

test('a brand with products cannot be deleted', function () {
    $admin = brandDirectoryAdmin();

    $usedBrand = Brand::create([
        'name' => 'Used Brand',
        'status' => true,
    ]);
    brandDirectoryProduct($usedBrand);

    $emptyBrand = Brand::create([
        'name' => 'Empty Brand',
        'status' => true,
    ]);

    $this->actingAs($admin)
        ->deleteJson(route('admin.brands.delete', $usedBrand->id))
        ->assertStatus(400);

    expect($usedBrand->fresh())->not->toBeNull();

    $this->actingAs($admin)
        ->deleteJson(route('admin.brands.delete', $emptyBrand->id))
        ->assertOk();

    expect(Brand::find($emptyBrand->id))->toBeNull();
});
