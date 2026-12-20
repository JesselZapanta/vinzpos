<?php

use App\Models\Customer;
use App\Models\Role;
use App\Models\ServiceJob;
use App\Models\ServiceType;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

function serviceTypeTestUser(string $roleSlug, string $email): User
{
    $role = Role::firstOrCreate(
        ['slug' => $roleSlug],
        ['name' => ucfirst($roleSlug)],
    );

    return User::create([
        'first_name' => ucfirst($roleSlug),
        'last_name' => 'User',
        'role_id' => $role->id,
        'email' => $email,
        'password' => Hash::make('password'),
        'status' => true,
    ]);
}

function serviceTypeTestJob(ServiceType $serviceType, User $admin, string $number): ServiceJob
{
    $customer = Customer::create([
        'first_name' => 'Test',
        'last_name' => 'Customer',
    ]);

    return ServiceJob::create([
        'job_number' => $number,
        'customer_id' => $customer->id,
        'service_type_id' => $serviceType->id,
        'title' => 'Service job '.$number,
        'priority' => 'normal',
        'status' => 'pending',
        'created_by' => $admin->id,
    ]);
}

test('admin can filter services with directory stats and job counts', function () {
    $admin = serviceTypeTestUser('admin', 'service-type-admin@example.com');

    $active = ServiceType::create([
        'name' => 'CCTV Installation',
        'status' => true,
    ]);
    ServiceType::create([
        'name' => 'Old Service',
        'status' => false,
    ]);

    serviceTypeTestJob($active, $admin, 'SJ-TYPE-0001');

    $this->actingAs($admin)
        ->get(route('admin.services'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('Admin/Service/Index'));

    $this->actingAs($admin)
        ->getJson(route('admin.services.getdata', [
            'search' => 'CCTV',
            'status' => '1',
        ]))
        ->assertOk()
        ->assertJsonPath('services.total', 1)
        ->assertJsonPath('services.data.0.id', $active->id)
        ->assertJsonPath('services.data.0.service_jobs_count', 1)
        ->assertJsonPath('stats.total', 2)
        ->assertJsonPath('stats.active', 1)
        ->assertJsonPath('stats.inactive', 1)
        ->assertJsonPath('stats.jobs', 1);

    $this->actingAs($admin)
        ->getJson(route('admin.services.getdata'))
        ->assertOk()
        ->assertJsonPath('services.total', 2)
        ->assertJsonPath('services.data.0.name', 'CCTV Installation');
});

test('admin can create and update services with unique name validation', function () {
    $admin = serviceTypeTestUser('admin', 'service-type-admin2@example.com');

    ServiceType::create([
        'name' => 'CCTV Installation',
        'status' => true,
    ]);

    $this->actingAs($admin)
        ->postJson(route('admin.services.create'), [])
        ->assertStatus(422)
        ->assertJsonValidationErrors(['name', 'status']);

    $this->actingAs($admin)
        ->postJson(route('admin.services.create'), [
            'name' => 'WiFi Vendo Installation',
            'status' => true,
        ])
        ->assertCreated()
        ->assertJsonPath('message', 'Service created successfully')
        ->assertJsonPath('service.name', 'WiFi Vendo Installation')
        ->assertJsonPath('service.status', true);

    $this->assertDatabaseHas('service_types', [
        'name' => 'WiFi Vendo Installation',
        'status' => true,
    ]);

    $this->actingAs($admin)
        ->postJson(route('admin.services.create'), [
            'name' => 'CCTV Installation',
            'status' => true,
        ])
        ->assertStatus(422)
        ->assertJsonValidationErrors('name');

    $service = ServiceType::where('name', 'CCTV Installation')->firstOrFail();

    $this->actingAs($admin)
        ->putJson(route('admin.services.update', $service->id), [
            'name' => 'CCTV Installation Updated',
            'status' => false,
        ])
        ->assertOk()
        ->assertJsonPath('message', 'Service updated successfully')
        ->assertJsonPath('service.name', 'CCTV Installation Updated')
        ->assertJsonPath('service.status', false);

    $this->assertDatabaseHas('service_types', [
        'id' => $service->id,
        'name' => 'CCTV Installation Updated',
        'status' => false,
    ]);

    $this->actingAs($admin)
        ->putJson(route('admin.services.update', $service->id), [
            'name' => 'CCTV Installation Updated',
            'status' => true,
        ])
        ->assertOk();

    $this->actingAs($admin)
        ->putJson(route('admin.services.update', $service->id), [
            'name' => 'WiFi Vendo Installation',
            'status' => true,
        ])
        ->assertStatus(422)
        ->assertJsonValidationErrors('name');
});

test('a service used by a service job cannot be deleted but an unused service can', function () {
    $admin = serviceTypeTestUser('admin', 'service-type-admin3@example.com');

    $usedService = ServiceType::create([
        'name' => 'Computer Repair',
        'status' => true,
    ]);
    $unusedService = ServiceType::create([
        'name' => 'Unused Service',
        'status' => true,
    ]);

    serviceTypeTestJob($usedService, $admin, 'SJ-TYPE-0002');

    $this->actingAs($admin)
        ->deleteJson(route('admin.services.delete', $usedService->id))
        ->assertStatus(400)
        ->assertJsonPath(
            'message',
            'Cannot delete service. There are service jobs using this service type.',
        );

    expect($usedService->fresh())->not->toBeNull();

    $this->actingAs($admin)
        ->deleteJson(route('admin.services.delete', $unusedService->id))
        ->assertOk()
        ->assertJsonPath('message', 'Service deleted successfully');

    expect(ServiceType::find($unusedService->id))->toBeNull();
});

test('technician and cashier cannot access service management endpoints', function () {
    $technician = serviceTypeTestUser('technician', 'service-type-tech@example.com');
    $cashier = serviceTypeTestUser('cashier', 'service-type-cashier@example.com');

    $this->actingAs($technician)
        ->getJson(route('admin.services.getdata'))
        ->assertForbidden();

    $this->actingAs($technician)
        ->postJson(route('admin.services.create'), [
            'name' => 'Technician Service',
            'status' => true,
        ])
        ->assertForbidden();

    $this->actingAs($cashier)
        ->getJson(route('admin.services.getdata'))
        ->assertForbidden();

    $this->actingAs($cashier)
        ->deleteJson(route('admin.services.delete', 1))
        ->assertForbidden();
});
