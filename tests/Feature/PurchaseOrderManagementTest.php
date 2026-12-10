<?php

use App\Models\PurchaseOrder;
use App\Models\Role;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;

uses(RefreshDatabase::class);

function purchaseOrderDirectoryAdmin(): User
{
    $role = Role::firstOrCreate(
        ['slug' => 'admin'],
        ['name' => 'Administrator'],
    );

    return User::create([
        'first_name' => 'Admin',
        'last_name' => 'User',
        'role_id' => $role->id,
        'email' => 'admin-purchase-orders@example.com',
        'password' => Hash::make('password'),
        'status' => true,
    ]);
}

function purchaseOrderDirectoryOrder(
    Supplier $supplier,
    User $user,
    string $number,
    string $status,
): PurchaseOrder {
    return PurchaseOrder::create([
        'po_number' => $number,
        'supplier_id' => $supplier->id,
        'user_id' => $user->id,
        'status' => $status,
    ]);
}

test('admin can filter purchase orders by status with directory stats', function () {
    $admin = purchaseOrderDirectoryAdmin();
    $supplier = Supplier::create([
        'name' => 'Supplier One',
        'status' => true,
    ]);

    $draft = purchaseOrderDirectoryOrder($supplier, $admin, 'PO-TEST-0001', 'draft');
    purchaseOrderDirectoryOrder($supplier, $admin, 'PO-TEST-0002', 'ordered');
    purchaseOrderDirectoryOrder($supplier, $admin, 'PO-TEST-0003', 'received');
    purchaseOrderDirectoryOrder($supplier, $admin, 'PO-TEST-0004', 'cancelled');

    $this->actingAs($admin)
        ->getJson(route('admin.purchase-orders.getdata', [
            'search' => 'PO-TEST',
            'status' => 'draft',
        ]))
        ->assertOk()
        ->assertJsonPath('orders.total', 1)
        ->assertJsonPath('orders.data.0.id', $draft->id)
        ->assertJsonPath('stats.total', 4)
        ->assertJsonPath('stats.draft', 1)
        ->assertJsonPath('stats.ordered', 1)
        ->assertJsonPath('stats.received', 1)
        ->assertJsonPath('stats.cancelled', 1);
});

test('only draft purchase orders can be deleted', function () {
    $admin = purchaseOrderDirectoryAdmin();
    $supplier = Supplier::create([
        'name' => 'Supplier Two',
        'status' => true,
    ]);

    $draft = purchaseOrderDirectoryOrder($supplier, $admin, 'PO-TEST-0005', 'draft');
    $ordered = purchaseOrderDirectoryOrder($supplier, $admin, 'PO-TEST-0006', 'ordered');

    $this->actingAs($admin)
        ->deleteJson(route('admin.purchase-orders.delete', $ordered->id))
        ->assertStatus(400);

    expect($ordered->fresh())->not->toBeNull();

    $this->actingAs($admin)
        ->deleteJson(route('admin.purchase-orders.delete', $draft->id))
        ->assertOk();

    expect(PurchaseOrder::find($draft->id))->toBeNull();
});
