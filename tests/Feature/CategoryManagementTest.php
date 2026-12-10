<?php

use App\Models\Category;
use App\Models\Product;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;

uses(RefreshDatabase::class);

function categoryDirectoryAdmin(): User
{
    $role = Role::firstOrCreate(
        ['slug' => 'admin'],
        ['name' => 'Administrator'],
    );

    return User::create([
        'first_name' => 'Admin',
        'last_name' => 'User',
        'role_id' => $role->id,
        'email' => 'admin-categories@example.com',
        'password' => Hash::make('password'),
        'status' => true,
    ]);
}

function categoryDirectoryProduct(Category $category): Product
{
    return Product::create([
        'sku' => fake()->unique()->numerify('CAT-#####'),
        'barcode' => fake()->unique()->numerify('96#########'),
        'name' => 'Category Test Product',
        'category_id' => $category->id,
        'unit' => 'pc',
        'cost_price' => 100,
        'selling_price' => 150,
        'reorder_level' => 1,
        'status' => true,
    ]);
}

test('admin can filter categories by status with directory stats', function () {
    $admin = categoryDirectoryAdmin();

    $active = Category::create([
        'name' => 'Active Category',
        'description' => 'Visible to staff',
        'status' => true,
    ]);
    Category::create([
        'name' => 'Inactive Category',
        'description' => 'Hidden from staff',
        'status' => false,
    ]);
    categoryDirectoryProduct($active);

    $this->actingAs($admin)
        ->getJson(route('admin.categories.getdata', [
            'search' => 'Category',
            'status' => '1',
        ]))
        ->assertOk()
        ->assertJsonPath('categories.total', 1)
        ->assertJsonPath('categories.data.0.id', $active->id)
        ->assertJsonPath('categories.data.0.products_count', 1)
        ->assertJsonPath('stats.total', 2)
        ->assertJsonPath('stats.active', 1)
        ->assertJsonPath('stats.inactive', 1)
        ->assertJsonPath('stats.products', 1);
});

test('a category with products cannot be deleted', function () {
    $admin = categoryDirectoryAdmin();

    $usedCategory = Category::create([
        'name' => 'Used Category',
        'status' => true,
    ]);
    categoryDirectoryProduct($usedCategory);

    $emptyCategory = Category::create([
        'name' => 'Empty Category',
        'status' => true,
    ]);

    $this->actingAs($admin)
        ->deleteJson(route('admin.categories.delete', $usedCategory->id))
        ->assertStatus(400);

    expect($usedCategory->fresh())->not->toBeNull();

    $this->actingAs($admin)
        ->deleteJson(route('admin.categories.delete', $emptyCategory->id))
        ->assertOk();

    expect(Category::find($emptyCategory->id))->toBeNull();
});
