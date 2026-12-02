<?php

use App\Models\StoreSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Hash;

uses(LazilyRefreshDatabase::class);

function storeSettingsPayload(array $overrides = []): array
{
    return array_merge([
        'store_name' => 'Test Store',
        'currency' => 'PHP',
        'tax_rate' => '12.00',
        'invoice_prefix' => 'INV',
        'return_prefix' => 'RET',
    ], $overrides);
}

function storeSettingsTestUser(): User
{
    return User::create([
        'first_name' => 'Test',
        'last_name' => 'Admin',
        'role_id' => 1,
        'email' => 'store-settings@example.com',
        'password' => Hash::make('password'),
        'status' => true,
    ]);
}

test('prices include tax can be turned off', function () {
    $user = storeSettingsTestUser();
    $storeSetting = StoreSetting::create(storeSettingsPayload() + ['prices_include_tax' => true]);

    $response = $this
        ->actingAs($user)
        ->patch(route('store.update'), storeSettingsPayload(['prices_include_tax' => '0']));

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('store.edit'));

    expect($storeSetting->refresh()->prices_include_tax)->toBeFalse();
});

test('prices include tax can be turned back on', function () {
    $user = storeSettingsTestUser();
    $storeSetting = StoreSetting::create(storeSettingsPayload() + ['prices_include_tax' => false]);

    $response = $this
        ->actingAs($user)
        ->patch(route('store.update'), storeSettingsPayload(['prices_include_tax' => '1']));

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('store.edit'));

    expect($storeSetting->refresh()->prices_include_tax)->toBeTrue();
});

test('prices include tax is turned off when the checkbox submits no value', function () {
    $user = storeSettingsTestUser();
    $storeSetting = StoreSetting::create(storeSettingsPayload() + ['prices_include_tax' => true]);

    $response = $this
        ->actingAs($user)
        ->patch(route('store.update'), storeSettingsPayload());

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('store.edit'));

    expect($storeSetting->refresh()->prices_include_tax)->toBeFalse();
});
