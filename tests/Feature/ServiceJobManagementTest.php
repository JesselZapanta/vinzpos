<?php

use App\Models\Customer;
use App\Models\Role;
use App\Models\ServiceJob;
use App\Models\ServiceJobAssignment;
use App\Models\ServiceType;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;

uses(RefreshDatabase::class);

function serviceJobTestRole(string $slug, string $name): Role
{
    return Role::firstOrCreate(['slug' => $slug], ['name' => $name]);
}

function serviceJobTestUser(string $roleSlug, string $email, string $firstName = 'Test', bool $active = true): User
{
    $role = serviceJobTestRole($roleSlug, ucfirst($roleSlug));

    return User::create([
        'first_name' => $firstName,
        'last_name' => 'User',
        'role_id' => $role->id,
        'email' => $email,
        'password' => Hash::make('password'),
        'status' => $active,
    ]);
}

function serviceJobTestType(string $name = 'CCTV Installation'): ServiceType
{
    return ServiceType::create([
        'name' => $name,
        'status' => true,
    ]);
}

function serviceJobTestCustomer(string $firstName = 'Jesse', string $lastName = 'Zapanta'): Customer
{
    return Customer::create([
        'first_name' => $firstName,
        'last_name' => $lastName,
    ]);
}

function serviceJobTestRecord(
    Customer $customer,
    ServiceType $type,
    User $admin,
    string $number,
    string $status = 'pending',
    array $overrides = [],
): ServiceJob {
    return ServiceJob::create([
        'job_number' => $number,
        'customer_id' => $customer->id,
        'service_type_id' => $type->id,
        'title' => 'Service job '.$number,
        'priority' => 'normal',
        'status' => $status,
        'created_by' => $admin->id,
        ...$overrides,
    ]);
}

function serviceJobTestAssignment(
    ServiceJob $job,
    User $technician,
    User $admin,
    ?string $notes = null,
): ServiceJobAssignment {
    return ServiceJobAssignment::create([
        'service_job_id' => $job->id,
        'technician_id' => $technician->id,
        'assigned_by' => $admin->id,
        'assigned_at' => now(),
        'notes' => $notes,
    ]);
}

test('admin can create a service job with customer details and technician assignment', function () {
    $admin = serviceJobTestUser('admin', 'service-job-admin@example.com');
    $technician = serviceJobTestUser('technician', 'service-job-tech@example.com', 'Maria');
    $type = serviceJobTestType();

    $response = $this->actingAs($admin)
        ->postJson(route('admin.service-jobs.create'), [
            'customer' => [
                'last_name' => 'Lim',
                'first_name' => 'Nina',
                'tin' => '123-456-789',
                'contact' => '0917-555-1234',
            ],
            'service_type_id' => $type->id,
            'title' => 'Install CCTV at storefront',
            'description' => 'Four cameras and one recorder.',
            'priority' => 'high',
            'scheduled_at' => '2026-12-18 09:30:00',
            'technician_ids' => [$technician->id],
            'assignment_notes' => 'Bring ladder and cable clips.',
        ]);

    $response
        ->assertCreated()
        ->assertJsonPath('message', 'Service job created successfully')
        ->assertJsonPath('job.status', 'scheduled')
        ->assertJsonPath('job.priority', 'high')
        ->assertJsonPath('job.customer.first_name', 'Nina')
        ->assertJsonPath('job.customer.last_name', 'Lim')
        ->assertJsonPath('job.customer.contact', '0917-555-1234')
        ->assertJsonPath('job.service_type.name', $type->name)
        ->assertJsonCount(1, 'job.active_assignments')
        ->assertJsonPath(
            'job.active_assignments.0.technician.id',
            $technician->id,
        )
        ->assertJsonPath(
            'job.active_assignments.0.notes',
            'Bring ladder and cable clips.',
        );

    $jobNumber = 'SJ-'.now()->format('Y').'-0001';

    expect($response->json('job.job_number'))->toBe($jobNumber);

    $this->assertDatabaseHas('customers', [
        'first_name' => 'Nina',
        'last_name' => 'Lim',
        'tin' => '123-456-789',
        'contact' => '0917-555-1234',
    ]);

    $this->assertDatabaseHas('service_jobs', [
        'job_number' => $jobNumber,
        'title' => 'Install CCTV at storefront',
        'status' => 'scheduled',
        'created_by' => $admin->id,
    ]);

    $this->assertDatabaseHas('service_job_assignments', [
        'technician_id' => $technician->id,
        'assigned_by' => $admin->id,
        'notes' => 'Bring ladder and cable clips.',
    ]);

    $this->assertDatabaseCount('service_job_assignments', 1);
});

test('admin can create a service job with multiple technicians', function () {
    $admin = serviceJobTestUser('admin', 'service-job-admin-multi@example.com');
    $technicianOne = serviceJobTestUser('technician', 'service-job-multi-tech1@example.com', 'Maria');
    $technicianTwo = serviceJobTestUser('technician', 'service-job-multi-tech2@example.com', 'Mark');
    $technicianThree = serviceJobTestUser('technician', 'service-job-multi-tech3@example.com', 'Anna');
    $type = serviceJobTestType();

    $response = $this->actingAs($admin)
        ->postJson(route('admin.service-jobs.create'), [
            'customer' => [
                'last_name' => 'Lim',
                'first_name' => 'Nina',
                'tin' => null,
            ],
            'service_type_id' => $type->id,
            'title' => 'Two-technician CCTV install',
            'priority' => 'normal',
            'technician_ids' => [
                $technicianOne->id,
                $technicianThree->id,
            ],
            'assignment_notes' => 'Coordinate on site.',
        ]);

    $response
        ->assertCreated()
        ->assertJsonPath('job.status', 'scheduled')
        ->assertJsonCount(2, 'job.active_assignments');

    $activeTechnicianIds = collect($response->json('job.active_assignments'))
        ->pluck('technician.id')
        ->sort()
        ->values()
        ->all();

    expect($activeTechnicianIds)->toBe(
        collect([$technicianOne->id, $technicianThree->id])
            ->sort()
            ->values()
            ->all(),
    );

    $this->assertDatabaseCount('service_job_assignments', 2);
    $this->assertDatabaseHas('service_job_assignments', [
        'technician_id' => $technicianOne->id,
        'released_at' => null,
        'notes' => 'Coordinate on site.',
    ]);
    $this->assertDatabaseHas('service_job_assignments', [
        'technician_id' => $technicianThree->id,
        'released_at' => null,
        'notes' => 'Coordinate on site.',
    ]);
    $this->assertDatabaseMissing('service_job_assignments', [
        'technician_id' => $technicianTwo->id,
    ]);
});

test('admin can update a job and assign then reassign a technician with history', function () {
    $admin = serviceJobTestUser('admin', 'service-job-admin2@example.com');
    $technicianOne = serviceJobTestUser('technician', 'service-job-tech1@example.com', 'Mark');
    $technicianTwo = serviceJobTestUser('technician', 'service-job-tech2@example.com', 'Anna');
    $type = serviceJobTestType();

    $createResponse = $this->actingAs($admin)
        ->postJson(route('admin.service-jobs.create'), [
            'customer' => [
                'last_name' => 'Zapanta',
                'first_name' => 'Jesse',
                'tin' => null,
            ],
            'service_type_id' => $type->id,
            'title' => 'Initial job title',
            'description' => 'Initial description',
            'priority' => 'normal',
        ]);

    $createResponse
        ->assertCreated()
        ->assertJsonPath('job.status', 'pending')
        ->assertJsonPath('job.customer.first_name', 'Jesse')
        ->assertJsonPath('job.customer.last_name', 'Zapanta')
        ->assertJsonCount(0, 'job.active_assignments');

    $jobId = $createResponse->json('job.id');

    $this->actingAs($admin)
        ->putJson(route('admin.service-jobs.update', $jobId), [
            'customer' => [
                'last_name' => 'Zapanta',
                'first_name' => 'Jesse',
                'tin' => null,
            ],
            'service_type_id' => $type->id,
            'title' => 'Updated job title',
            'description' => 'Updated description',
            'priority' => 'urgent',
            'status' => 'pending',
            'scheduled_at' => '2026-12-19 14:00:00',
        ])
        ->assertOk()
        ->assertJsonPath('message', 'Service job updated successfully')
        ->assertJsonPath('job.title', 'Updated job title')
        ->assertJsonPath('job.priority', 'urgent')
        ->assertJsonPath('job.status', 'pending');

    $this->actingAs($admin)
        ->postJson(route('admin.service-jobs.assign', $jobId), [
            'technician_ids' => [$technicianOne->id],
            'notes' => 'First assignment',
        ])
        ->assertOk()
        ->assertJsonPath('message', 'Technician assigned successfully')
        ->assertJsonPath('job.status', 'scheduled')
        ->assertJsonCount(1, 'job.active_assignments')
        ->assertJsonPath(
            'job.active_assignments.0.technician.id',
            $technicianOne->id,
        );

    $this->actingAs($admin)
        ->postJson(route('admin.service-jobs.assign', $jobId), [
            'technician_ids' => [$technicianTwo->id],
            'notes' => 'Reassigned due to schedule.',
        ])
        ->assertOk()
        ->assertJsonPath('message', 'Technician reassigned successfully')
        ->assertJsonCount(1, 'job.active_assignments')
        ->assertJsonPath(
            'job.active_assignments.0.technician.id',
            $technicianTwo->id,
        );

    $this->actingAs($admin)
        ->postJson(route('admin.service-jobs.assign', $jobId), [
            'technician_ids' => [$technicianTwo->id],
        ])
        ->assertStatus(400)
        ->assertJsonPath(
            'message',
            'The selected technicians are already assigned to this job.',
        );

    $this->assertDatabaseCount('service_job_assignments', 2);
    $this->assertDatabaseHas('service_job_assignments', [
        'technician_id' => $technicianOne->id,
        'notes' => 'First assignment',
    ]);
    $this->assertDatabaseHas('service_job_assignments', [
        'technician_id' => $technicianTwo->id,
        'assigned_by' => $admin->id,
        'notes' => 'Reassigned due to schedule.',
    ]);

    expect(
        ServiceJobAssignment::query()
            ->where('technician_id', $technicianOne->id)
            ->firstOrFail()
            ->released_at,
    )->not->toBeNull();
    expect(
        ServiceJobAssignment::query()
            ->where('technician_id', $technicianTwo->id)
            ->firstOrFail()
            ->released_at,
    )->toBeNull();
});

test('admin can assign multiple technicians and replace the assigned set with history', function () {
    $admin = serviceJobTestUser('admin', 'service-job-admin-multiassign@example.com');
    $technicianOne = serviceJobTestUser('technician', 'service-job-multiassign-tech1@example.com', 'Maria');
    $technicianTwo = serviceJobTestUser('technician', 'service-job-multiassign-tech2@example.com', 'Mark');
    $technicianThree = serviceJobTestUser('technician', 'service-job-multiassign-tech3@example.com', 'Anna');
    $customer = serviceJobTestCustomer();
    $type = serviceJobTestType();
    $job = serviceJobTestRecord($customer, $type, $admin, 'SJ-TEST-MULTI', 'pending');

    $this->actingAs($admin)
        ->postJson(route('admin.service-jobs.assign', $job->id), [
            'technician_ids' => [
                $technicianOne->id,
                $technicianTwo->id,
            ],
            'notes' => 'First team',
        ])
        ->assertOk()
        ->assertJsonPath('message', 'Technicians assigned successfully')
        ->assertJsonPath('job.status', 'scheduled')
        ->assertJsonCount(2, 'job.active_assignments');

    expect(
        $job->refresh()->isCurrentlyAssignedTo($technicianOne->id),
    )->toBeTrue();
    expect(
        $job->refresh()->isCurrentlyAssignedTo($technicianTwo->id),
    )->toBeTrue();

    $this->actingAs($admin)
        ->postJson(route('admin.service-jobs.assign', $job->id), [
            'technician_ids' => [
                $technicianTwo->id,
                $technicianThree->id,
            ],
            'notes' => 'Updated team',
        ])
        ->assertOk()
        ->assertJsonPath('message', 'Technicians reassigned successfully')
        ->assertJsonCount(2, 'job.active_assignments');

    expect($job->refresh()->isCurrentlyAssignedTo($technicianOne->id))->toBeFalse();
    expect($job->refresh()->isCurrentlyAssignedTo($technicianTwo->id))->toBeTrue();
    expect($job->refresh()->isCurrentlyAssignedTo($technicianThree->id))->toBeTrue();

    $this->assertDatabaseCount('service_job_assignments', 4);
    expect(
        ServiceJobAssignment::query()
            ->whereNull('released_at')
            ->count(),
    )->toBe(2);
});

test('updating customer details on a job creates a new linked customer record only when changed', function () {
    $admin = serviceJobTestUser('admin', 'service-job-admin7@example.com');
    $type = serviceJobTestType();

    $createResponse = $this->actingAs($admin)
        ->postJson(route('admin.service-jobs.create'), [
            'customer' => [
                'last_name' => 'Dela Cruz',
                'first_name' => 'Juan',
                'tin' => null,
                'contact' => '0917-111-2222',
            ],
            'service_type_id' => $type->id,
            'title' => 'Initial job',
            'priority' => 'normal',
        ]);

    $createResponse->assertCreated();

    $jobId = $createResponse->json('job.id');
    $originalCustomerId = $createResponse->json('job.customer_id');

    $unchangedResponse = $this->actingAs($admin)
        ->putJson(route('admin.service-jobs.update', $jobId), [
            'customer' => [
                'last_name' => 'Dela Cruz',
                'first_name' => 'Juan',
                'tin' => null,
                'contact' => '0917-111-2222',
            ],
            'service_type_id' => $type->id,
            'title' => 'Title only change',
            'priority' => 'normal',
            'status' => 'pending',
        ]);

    $unchangedResponse
        ->assertOk()
        ->assertJsonPath('job.customer_id', $originalCustomerId);

    $this->assertDatabaseCount('customers', 1);

    $changedResponse = $this->actingAs($admin)
        ->putJson(route('admin.service-jobs.update', $jobId), [
            'customer' => [
                'last_name' => 'Santos',
                'first_name' => 'Juan',
                'tin' => '999-888-777',
                'contact' => '0917-333-4444',
            ],
            'service_type_id' => $type->id,
            'title' => 'Title only change',
            'priority' => 'normal',
            'status' => 'pending',
        ]);

    $changedResponse
        ->assertOk()
        ->assertJsonPath('job.customer.last_name', 'Santos')
        ->assertJsonPath('job.customer.tin', '999-888-777')
        ->assertJsonPath('job.customer.contact', '0917-333-4444');

    expect($changedResponse->json('job.customer_id'))->not->toBe($originalCustomerId);
    $this->assertDatabaseCount('customers', 2);
    $this->assertDatabaseHas('customers', [
        'id' => $originalCustomerId,
        'last_name' => 'Dela Cruz',
        'tin' => null,
        'contact' => '0917-111-2222',
    ]);
});

test('admin can cancel jobs and delete only pending or cancelled jobs', function () {
    $admin = serviceJobTestUser('admin', 'service-job-admin3@example.com');
    $technician = serviceJobTestUser('technician', 'service-job-tech3@example.com');
    $customer = serviceJobTestCustomer();
    $type = serviceJobTestType();

    $scheduled = serviceJobTestRecord($customer, $type, $admin, 'SJ-TEST-0001', 'scheduled');
    serviceJobTestAssignment($scheduled, $technician, $admin);

    $this->actingAs($admin)
        ->deleteJson(route('admin.service-jobs.delete', $scheduled->id))
        ->assertStatus(400)
        ->assertJsonPath('message', 'Only pending or cancelled service jobs can be deleted.');

    $this->actingAs($admin)
        ->postJson(route('admin.service-jobs.cancel', $scheduled->id))
        ->assertOk()
        ->assertJsonPath('message', 'Service job cancelled')
        ->assertJsonPath('job.status', 'cancelled');

    $this->actingAs($admin)
        ->postJson(route('admin.service-jobs.cancel', $scheduled->id))
        ->assertStatus(400);

    $this->actingAs($admin)
        ->postJson(route('admin.service-jobs.assign', $scheduled->id), [
            'technician_ids' => [$technician->id],
        ])
        ->assertStatus(400);

    $this->actingAs($admin)
        ->deleteJson(route('admin.service-jobs.delete', $scheduled->id))
        ->assertOk()
        ->assertJsonPath('message', 'Service job deleted successfully');

    expect(ServiceJob::find($scheduled->id))->toBeNull();
    $this->assertDatabaseCount('service_job_assignments', 0);

    $completed = serviceJobTestRecord($customer, $type, $admin, 'SJ-TEST-0002', 'completed');

    $this->actingAs($admin)
        ->postJson(route('admin.service-jobs.cancel', $completed->id))
        ->assertStatus(400)
        ->assertJsonPath('message', 'A completed service job cannot be cancelled.');
});

test('admin can filter jobs by search, status, and technician with directory stats', function () {
    $admin = serviceJobTestUser('admin', 'service-job-admin4@example.com');
    $technicianOne = serviceJobTestUser('technician', 'service-job-tech4@example.com', 'Mark');
    $technicianTwo = serviceJobTestUser('technician', 'service-job-tech5@example.com', 'Anna');
    $customer = serviceJobTestCustomer('Nina', 'Lim');
    $type = serviceJobTestType();

    $pending = serviceJobTestRecord($customer, $type, $admin, 'SJ-TEST-0010', 'pending', [
        'title' => 'CCTV install',
    ]);
    serviceJobTestAssignment($pending, $technicianOne, $admin);

    $unassigned = serviceJobTestRecord($customer, $type, $admin, 'SJ-TEST-0011', 'scheduled', [
        'title' => 'WiFi setup',
    ]);

    $completed = serviceJobTestRecord($customer, $type, $admin, 'SJ-TEST-0012', 'completed', [
        'title' => 'Laptop repair',
    ]);
    serviceJobTestAssignment($completed, $technicianTwo, $admin);

    $this->actingAs($admin)
        ->getJson(route('admin.service-jobs.getdata'))
        ->assertOk()
        ->assertJsonPath('jobs.total', 3)
        ->assertJsonPath('stats.total', 3)
        ->assertJsonPath('stats.pending', 1)
        ->assertJsonPath('stats.scheduled', 1)
        ->assertJsonPath('stats.completed', 1)
        ->assertJsonPath('stats.unassigned', 1)
        ->assertJsonCount(1, 'service_types')
        ->assertJsonCount(2, 'technicians');

    $this->actingAs($admin)
        ->getJson(route('admin.service-jobs.getdata', ['technician' => 'unassigned']))
        ->assertOk()
        ->assertJsonPath('jobs.total', 1)
        ->assertJsonPath('jobs.data.0.id', $unassigned->id);

    $this->actingAs($admin)
        ->getJson(route('admin.service-jobs.getdata', ['technician' => (string) $technicianOne->id]))
        ->assertOk()
        ->assertJsonPath('jobs.total', 1)
        ->assertJsonPath('jobs.data.0.id', $pending->id);

    $this->actingAs($admin)
        ->getJson(route('admin.service-jobs.getdata', [
            'search' => 'Laptop',
            'status' => 'completed',
        ]))
        ->assertOk()
        ->assertJsonPath('jobs.total', 1)
        ->assertJsonPath('jobs.data.0.id', $completed->id);
});

test('service job validation rejects missing customer and non-technician assignments', function () {
    $admin = serviceJobTestUser('admin', 'service-job-admin5@example.com');
    $cashier = serviceJobTestUser('cashier', 'service-job-cashier@example.com');
    $type = serviceJobTestType();

    $this->actingAs($admin)
        ->postJson(route('admin.service-jobs.create'), [
            'service_type_id' => $type->id,
            'title' => 'Missing customer job',
            'priority' => 'normal',
        ])
        ->assertStatus(422)
        ->assertJsonValidationErrors('customer.first_name')
        ->assertJsonValidationErrors('customer.last_name');

    $this->actingAs($admin)
        ->postJson(route('admin.service-jobs.create'), [
            'customer' => [
                'first_name' => 'Only',
            ],
            'service_type_id' => $type->id,
            'title' => 'Incomplete customer job',
            'priority' => 'normal',
        ])
        ->assertStatus(422)
        ->assertJsonValidationErrors('customer.last_name');

    $this->actingAs($admin)
        ->postJson(route('admin.service-jobs.create'), [
            'customer' => [
                'last_name' => 'Dela Cruz',
                'first_name' => 'Juan',
                'tin' => null,
            ],
            'service_type_id' => $type->id,
            'title' => 'Cashier assignment job',
            'priority' => 'normal',
            'technician_ids' => [$cashier->id],
        ])
        ->assertStatus(422)
        ->assertJsonValidationErrors('technician_ids');
});

test('technician and cashier cannot access admin service job endpoints', function () {
    $admin = serviceJobTestUser('admin', 'service-job-admin6@example.com');
    $technician = serviceJobTestUser('technician', 'service-job-tech6@example.com');
    $cashier = serviceJobTestUser('cashier', 'service-job-cashier2@example.com');
    $customer = serviceJobTestCustomer();
    $type = serviceJobTestType();
    $job = serviceJobTestRecord($customer, $type, $admin, 'SJ-TEST-0020');

    $this->actingAs($technician)
        ->getJson(route('admin.service-jobs.getdata'))
        ->assertForbidden();

    $this->actingAs($technician)
        ->postJson(route('admin.service-jobs.assign', $job->id), [
            'technician_ids' => [$technician->id],
        ])
        ->assertForbidden();

    $this->actingAs($cashier)
        ->postJson(route('admin.service-jobs.create'), [
            'customer' => [
                'last_name' => 'Dela Cruz',
                'first_name' => 'Juan',
                'tin' => null,
            ],
            'service_type_id' => $type->id,
            'title' => 'Cashier created job',
            'priority' => 'normal',
        ])
        ->assertForbidden();
});
