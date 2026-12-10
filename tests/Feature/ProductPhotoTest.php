<?php

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

function photoAdmin(): User
{
    return User::create([
        'first_name' => 'Photo',
        'last_name' => 'Admin',
        'role_id' => 1,
        'email' => fake()->unique()->safeEmail(),
        'password' => Hash::make('password'),
        'status' => true,
    ]);
}

function photoPayload(Category $category, array $overrides = []): array
{
    return array_merge([
        'name' => 'Photo Product '.fake()->unique()->numerify('####'),
        'category_id' => $category->id,
        'brand_id' => '',
        'description' => 'Product with photo',
        'unit' => 'pc',
        'cost_price' => 100,
        'selling_price' => 200,
        'reorder_level' => 1,
        'status' => '1',
    ], $overrides);
}

test('product photo can be uploaded, replaced and removed', function () {
    Storage::fake('public');
    $this->actingAs(photoAdmin());
    $category = Category::create(['name' => 'Photo Category', 'status' => true]);

    $create = $this->post(route('admin.products.create'), [
        ...photoPayload($category),
        'photo' => UploadedFile::fake()->image('first.jpg'),
    ])->assertCreated();

    $product = Product::query()->firstOrFail();
    $firstPhoto = $product->getAttribute('photo');

    expect($firstPhoto)->not->toBeNull()
        ->and($firstPhoto)->toEndWith('.webp');
    Storage::disk('public')->assertExists($firstPhoto);
    $create->assertJsonPath('product.photo_url', Storage::disk('public')->url($firstPhoto));

    $this->post(route('admin.products.update', $product->id), [
        ...photoPayload($category),
        '_method' => 'PUT',
        'photo' => UploadedFile::fake()->image('second.jpg'),
    ])->assertOk();

    $secondPhoto = $product->fresh()->getAttribute('photo');

    expect($secondPhoto)->not->toBe($firstPhoto);
    Storage::disk('public')->assertMissing($firstPhoto);
    Storage::disk('public')->assertExists($secondPhoto);

    $this->post(route('admin.products.update', $product->id), [
        ...photoPayload($category),
        '_method' => 'PUT',
        'remove_photo' => '1',
    ])->assertOk();

    expect($product->fresh()->getAttribute('photo'))->toBeNull();
    Storage::disk('public')->assertMissing($secondPhoto);
});
