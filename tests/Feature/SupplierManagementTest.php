<?php

use App\Models\PurchaseOrder;
use App\Models\Role;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;

uses(RefreshDatabase::class);

function supplierDirectoryAdmin(): User
{
    $role = Role::firstOrCreate(
        ['slug' => 'admin'],
        ['name' => 'Administrator'],
    );

    return User::create([
        'first_name' => 'Admin',
        'last_name' => 'User',
        'role_id' => $role->id,
        'email' => 'admin-suppliers@example.com',
        'password' => Hash::make('password'),
        'status' => true,
    ]);
}

test('admin can filter suppliers by status with directory stats', function () {
    $admin = supplierDirectoryAdmin();

    $active = Supplier::create([
        'name' => 'Active Supplier',
        'contact_first_name' => 'Maria',
        'contact_last_name' => 'Santos',
        'email' => 'maria@example.com',
        'status' => true,
    ]);
    Supplier::create([
        'name' => 'Inactive Supplier',
        'contact_first_name' => 'Pedro',
        'contact_last_name' => 'Cruz',
        'status' => false,
    ]);

    PurchaseOrder::create([
        'po_number' => 'PO-SUP-0001',
        'supplier_id' => $active->id,
        'user_id' => $admin->id,
        'status' => 'ordered',
    ]);

    $this->actingAs($admin)
        ->getJson(route('admin.suppliers.getdata', [
            'search' => 'Maria',
            'status' => '1',
        ]))
        ->assertOk()
        ->assertJsonPath('suppliers.total', 1)
        ->assertJsonPath('suppliers.data.0.id', $active->id)
        ->assertJsonPath('suppliers.data.0.purchase_orders_count', 1)
        ->assertJsonPath('stats.total', 2)
        ->assertJsonPath('stats.active', 1)
        ->assertJsonPath('stats.inactive', 1)
        ->assertJsonPath('stats.orders', 1);
});

test('a supplier with purchase orders cannot be deleted', function () {
    $admin = supplierDirectoryAdmin();

    $used = Supplier::create([
        'name' => 'Used Supplier',
        'status' => true,
    ]);
    $empty = Supplier::create([
        'name' => 'Empty Supplier',
        'status' => true,
    ]);

    PurchaseOrder::create([
        'po_number' => 'PO-SUP-0002',
        'supplier_id' => $used->id,
        'user_id' => $admin->id,
        'status' => 'draft',
    ]);

    $this->actingAs($admin)
        ->deleteJson(route('admin.suppliers.delete', $used->id))
        ->assertStatus(400);

    expect($used->fresh())->not->toBeNull();

    $this->actingAs($admin)
        ->deleteJson(route('admin.suppliers.delete', $empty->id))
        ->assertOk();

    expect(Supplier::find($empty->id))->toBeNull();
});
