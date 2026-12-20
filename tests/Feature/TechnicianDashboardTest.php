<?php

use App\Models\Role;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Database\Seeders\UserSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

function technicianDashboardUser(Role $role, string $email): User
{
    return User::create([
        'first_name' => 'Test',
        'last_name' => 'Technician',
        'role_id' => $role->id,
        'email' => $email,
        'password' => Hash::make('password'),
        'status' => true,
    ]);
}

test('technician is redirected to the technician dashboard from the default dashboard', function () {
    $role = Role::firstOrCreate(['slug' => 'technician'], ['name' => 'Technician']);
    $user = technicianDashboardUser($role, 'technician-redirect@example.com');

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertRedirect(route('technician.dashboard'));
});

test('technician can view the technician dashboard', function () {
    $role = Role::firstOrCreate(['slug' => 'technician'], ['name' => 'Technician']);
    $user = technicianDashboardUser($role, 'technician-dashboard@example.com');

    $this->actingAs($user)
        ->get(route('technician.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('Technician/dashboard'));
});

test('admin and cashier cannot access the technician dashboard', function () {
    $adminRole = Role::firstOrCreate(['slug' => 'admin'], ['name' => 'Administrator']);
    $cashierRole = Role::firstOrCreate(['slug' => 'cashier'], ['name' => 'Cashier']);
    $admin = technicianDashboardUser($adminRole, 'technician-admin-block@example.com');
    $cashier = technicianDashboardUser($cashierRole, 'technician-cashier-block@example.com');

    $this->actingAs($admin)
        ->get(route('technician.dashboard'))
        ->assertForbidden();

    $this->actingAs($cashier)
        ->get(route('technician.dashboard'))
        ->assertForbidden();
});

test('user seeder creates three technician accounts', function () {
    $this->seed([RoleSeeder::class, UserSeeder::class]);

    expect(User::query()->whereHas('role', fn ($query) => $query->where('slug', 'technician'))->count())->toBe(3)
        ->and(User::query()->where('email', 'technician@vinzpos.com')->exists())->toBeTrue()
        ->and(User::query()->where('email', 'technician2@vinzpos.com')->exists())->toBeTrue()
        ->and(User::query()->where('email', 'technician3@vinzpos.com')->exists())->toBeTrue();
});
