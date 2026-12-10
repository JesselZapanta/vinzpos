<?php

use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;

uses(RefreshDatabase::class);

/**
 * @return array{0: User, 1: Role, 2: Role, 3: Role}
 */
function userDirectoryAdmin(): array
{
    $adminRole = Role::firstOrCreate(
        ['slug' => 'admin'],
        ['name' => 'Administrator'],
    );
    $cashierRole = Role::firstOrCreate(
        ['slug' => 'cashier'],
        ['name' => 'Cashier'],
    );
    $technicianRole = Role::firstOrCreate(
        ['slug' => 'technician'],
        ['name' => 'Technician'],
    );

    $admin = User::create([
        'first_name' => 'Admin',
        'last_name' => 'User',
        'role_id' => $adminRole->id,
        'email' => 'admin-users@example.com',
        'password' => Hash::make('password'),
        'status' => true,
    ]);

    return [$admin, $adminRole, $cashierRole, $technicianRole];
}

function userDirectoryUser(
    string $firstName,
    string $email,
    int $roleId,
    bool $status,
): User {
    return User::create([
        'first_name' => $firstName,
        'last_name' => 'Staff',
        'role_id' => $roleId,
        'email' => $email,
        'password' => Hash::make('password'),
        'status' => $status,
    ]);
}

test('admin can filter the user directory by role and status', function () {
    [$admin, , $cashierRole, $technicianRole] = userDirectoryAdmin();

    $activeCashier = userDirectoryUser(
        'Active',
        'active-cashier@example.com',
        $cashierRole->id,
        true,
    );
    userDirectoryUser(
        'Inactive',
        'inactive-cashier@example.com',
        $cashierRole->id,
        false,
    );
    userDirectoryUser(
        'Tech',
        'active-tech@example.com',
        $technicianRole->id,
        true,
    );

    $this->actingAs($admin)
        ->getJson(route('admin.users.getdata', [
            'role_id' => $cashierRole->id,
            'status' => '1',
        ]))
        ->assertOk()
        ->assertJsonPath('users.total', 1)
        ->assertJsonPath('users.data.0.id', $activeCashier->id)
        ->assertJsonPath('users.data.0.role.slug', 'cashier')
        ->assertJsonPath('stats.total', 4)
        ->assertJsonPath('stats.active', 3)
        ->assertJsonPath('stats.inactive', 1)
        ->assertJsonPath('stats.roles', 3);
});

test('admin can create and reactivate a user account', function () {
    [$admin, $adminRole] = userDirectoryAdmin();

    $this->actingAs($admin)
        ->postJson(route('admin.users.create'), [
            'first_name' => 'New',
            'last_name' => 'Staff',
            'email' => 'new-staff@example.com',
            'role_id' => $adminRole->id,
            'password' => 'password',
            'password_confirmation' => 'password',
            'status' => false,
        ])
        ->assertCreated()
        ->assertJsonPath('user.status', false);

    $user = User::where('email', 'new-staff@example.com')->firstOrFail();

    expect($user->status)->toBeFalse();

    $this->actingAs($admin)
        ->putJson(route('admin.users.update', $user->id), [
            'status' => true,
        ])
        ->assertOk();

    expect($user->fresh()->status)->toBeTrue();
});
