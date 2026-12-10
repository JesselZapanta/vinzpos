<?php

use App\Models\Brand;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

function brandPhotoAdmin(): User
{
    return User::create([
        'first_name' => 'Brand',
        'last_name' => 'Admin',
        'role_id' => 1,
        'email' => fake()->unique()->safeEmail(),
        'password' => Hash::make('password'),
        'status' => true,
    ]);
}

function brandPhotoPayload(array $overrides = []): array
{
    return array_merge([
        'name' => 'Brand '.fake()->unique()->numerify('####'),
        'description' => 'Brand with photo',
        'status' => '1',
    ], $overrides);
}

test('brand photo can be uploaded, replaced and removed', function () {
    Storage::fake('public');
    $this->actingAs(brandPhotoAdmin());

    $create = $this->post(route('admin.brands.create'), [
        ...brandPhotoPayload(),
        'photo' => UploadedFile::fake()->image('brand-first.jpg'),
    ])->assertCreated();

    $brand = Brand::query()->firstOrFail();
    $firstPhoto = $brand->getAttribute('photo');

    expect($firstPhoto)->not->toBeNull()
        ->and($firstPhoto)->toEndWith('.webp');
    Storage::disk('public')->assertExists($firstPhoto);
    $create->assertJsonPath('brand.photo_url', Storage::disk('public')->url($firstPhoto));

    $this->post(route('admin.brands.update', $brand->id), [
        ...brandPhotoPayload(),
        '_method' => 'PUT',
        'photo' => UploadedFile::fake()->image('brand-second.jpg'),
    ])->assertOk();

    $secondPhoto = $brand->fresh()->getAttribute('photo');

    expect($secondPhoto)->not->toBe($firstPhoto);
    Storage::disk('public')->assertMissing($firstPhoto);
    Storage::disk('public')->assertExists($secondPhoto);

    $this->post(route('admin.brands.update', $brand->id), [
        ...brandPhotoPayload(),
        '_method' => 'PUT',
        'remove_photo' => '1',
    ])->assertOk();

    expect($brand->fresh()->getAttribute('photo'))->toBeNull();
    Storage::disk('public')->assertMissing($secondPhoto);
});
