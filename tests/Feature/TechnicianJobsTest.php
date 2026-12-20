<?php

use App\Models\Customer;
use App\Models\Role;
use App\Models\ServiceJob;
use App\Models\ServiceJobAssignment;
use App\Models\ServiceType;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

function technicianJobsRole(string $slug, string $name): Role
{
    return Role::firstOrCreate(['slug' => $slug], ['name' => $name]);
}

function technicianJobsUser(string $roleSlug, string $email, string $firstName = 'Test'): User
{
    $role = technicianJobsRole($roleSlug, ucfirst($roleSlug));

    return User::create([
        'first_name' => $firstName,
        'last_name' => 'User',
        'role_id' => $role->id,
        'email' => $email,
        'password' => Hash::make('password'),
        'status' => true,
    ]);
}

function technicianJobsType(string $name = 'CCTV Installation'): ServiceType
{
    return ServiceType::create([
        'name' => $name,
        'status' => true,
    ]);
}

function technicianJobsCustomer(string $firstName = 'Jesse'): Customer
{
    return Customer::create([
        'first_name' => $firstName,
        'last_name' => 'Zapanta',
    ]);
}

function technicianJobsRecord(
    Customer $customer,
    ServiceType $type,
    User $admin,
    string $number,
    array $overrides = [],
): ServiceJob {
    return ServiceJob::create([
        'job_number' => $number,
        'customer_id' => $customer->id,
        'service_type_id' => $type->id,
        'title' => 'Service job '.$number,
        'priority' => 'normal',
        'status' => 'scheduled',
        'created_by' => $admin->id,
        ...$overrides,
    ]);
}

function technicianJobsAssignment(
    ServiceJob $job,
    User $technician,
    User $admin,
    ?string $notes = null,
    bool $released = false,
): ServiceJobAssignment {
    return ServiceJobAssignment::create([
        'service_job_id' => $job->id,
        'technician_id' => $technician->id,
        'assigned_by' => $admin->id,
        'assigned_at' => now(),
        'released_at' => $released ? now() : null,
        'notes' => $notes,
    ]);
}

test('technician dashboard shows only their active jobs and schedule stats', function () {
    $admin = technicianJobsUser('admin', 'tech-jobs-admin@example.com');
    $technician = technicianJobsUser('technician', 'tech-jobs-tech@example.com', 'Maria');
    $otherTechnician = technicianJobsUser('technician', 'tech-jobs-tech2@example.com', 'Mark');
    $customer = technicianJobsCustomer();
    $type = technicianJobsType();

    $today = now()->startOfDay()->addHours(10);
    $tomorrow = now()->addDay()->setTime(9, 0);

    $todayJob = technicianJobsRecord($customer, $type, $admin, 'SJ-TEST-1001', [
        'title' => 'CCTV installation today',
        'status' => 'scheduled',
        'scheduled_at' => $today,
    ]);
    technicianJobsAssignment($todayJob, $technician, $admin);

    $inProgressJob = technicianJobsRecord($customer, $type, $admin, 'SJ-TEST-1002', [
        'title' => 'Laptop repair in progress',
        'status' => 'in_progress',
        'scheduled_at' => $tomorrow,
    ]);
    technicianJobsAssignment($inProgressJob, $technician, $admin);

    $completedJob = technicianJobsRecord($customer, $type, $admin, 'SJ-TEST-1003', [
        'title' => 'Completed job this month',
        'status' => 'completed',
        'scheduled_at' => now()->subDay(),
    ]);
    technicianJobsAssignment($completedJob, $technician, $admin);

    $cancelledJob = technicianJobsRecord($customer, $type, $admin, 'SJ-TEST-1004', [
        'title' => 'Cancelled job today',
        'status' => 'cancelled',
        'scheduled_at' => $today,
    ]);
    technicianJobsAssignment($cancelledJob, $technician, $admin);

    $otherJob = technicianJobsRecord($customer, $type, $admin, 'SJ-TEST-1005', [
        'title' => 'Other technician job',
        'status' => 'scheduled',
        'scheduled_at' => $today,
    ]);
    technicianJobsAssignment($otherJob, $otherTechnician, $admin);

    $this->actingAs($technician)
        ->get(route('technician.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Technician/dashboard')
            ->where('stats.assigned', 2)
            ->where('stats.scheduled_today', 1)
            ->where('stats.in_progress', 1)
            ->where('stats.completed_this_month', 1)
            ->has('jobs', 2)
            ->has('todaySchedule', 1)
            ->where('todaySchedule.0.id', $todayJob->id));
});

test('technician job list only includes jobs whose latest assignment is to them', function () {
    $admin = technicianJobsUser('admin', 'tech-jobs-admin2@example.com');
    $technician = technicianJobsUser('technician', 'tech-jobs-tech3@example.com', 'Maria');
    $otherTechnician = technicianJobsUser('technician', 'tech-jobs-tech4@example.com', 'Mark');
    $customer = technicianJobsCustomer();
    $type = technicianJobsType();

    $ownJob = technicianJobsRecord($customer, $type, $admin, 'SJ-TEST-2001', [
        'title' => 'My CCTV install',
    ]);
    technicianJobsAssignment($ownJob, $technician, $admin);

    $reassignedJob = technicianJobsRecord($customer, $type, $admin, 'SJ-TEST-2002', [
        'title' => 'Reassigned WiFi setup',
    ]);
    technicianJobsAssignment($reassignedJob, $technician, $admin, 'Initially assigned', true);
    technicianJobsAssignment($reassignedJob, $otherTechnician, $admin, 'Reassigned');

    $this->actingAs($technician)
        ->get(route('technician.jobs'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('Technician/Jobs/Index'));

    $this->actingAs($technician)
        ->getJson(route('technician.jobs.getdata'))
        ->assertOk()
        ->assertJsonPath('jobs.total', 1)
        ->assertJsonPath('jobs.data.0.id', $ownJob->id)
        ->assertJsonPath('stats.assigned', 1);

    $this->actingAs($otherTechnician)
        ->getJson(route('technician.jobs.getdata'))
        ->assertOk()
        ->assertJsonPath('jobs.total', 1)
        ->assertJsonPath('jobs.data.0.id', $reassignedJob->id)
        ->assertJsonPath('stats.assigned', 1);

    $this->actingAs($otherTechnician)
        ->getJson(route('technician.jobs.getdata', [
            'search' => 'WiFi setup',
        ]))
        ->assertOk()
        ->assertJsonPath('jobs.total', 1)
        ->assertJsonPath('jobs.data.0.id', $reassignedJob->id);
});

test('job with multiple active technicians appears for each assigned technician', function () {
    $admin = technicianJobsUser('admin', 'tech-jobs-admin-multi@example.com');
    $technicianOne = technicianJobsUser('technician', 'tech-jobs-multi1@example.com', 'Maria');
    $technicianTwo = technicianJobsUser('technician', 'tech-jobs-multi2@example.com', 'Mark');
    $technicianThree = technicianJobsUser('technician', 'tech-jobs-multi3@example.com', 'Anna');
    $customer = technicianJobsCustomer();
    $type = technicianJobsType();
    $job = technicianJobsRecord($customer, $type, $admin, 'SJ-TEST-MULTI', [
        'title' => 'Shared installation job',
    ]);

    technicianJobsAssignment($job, $technicianOne, $admin);
    technicianJobsAssignment($job, $technicianTwo, $admin);

    foreach ([$technicianOne, $technicianTwo] as $technician) {
        $this->actingAs($technician)
            ->getJson(route('technician.jobs.getdata'))
            ->assertOk()
            ->assertJsonPath('jobs.total', 1)
            ->assertJsonPath('jobs.data.0.id', $job->id)
            ->assertJsonPath('stats.assigned', 1);
    }

    $this->actingAs($technicianThree)
        ->getJson(route('technician.jobs.getdata'))
        ->assertOk()
        ->assertJsonPath('jobs.total', 0);

    ServiceJobAssignment::query()
        ->where('service_job_id', $job->id)
        ->where('technician_id', $technicianOne->id)
        ->update(['released_at' => now()]);

    $this->actingAs($technicianOne)
        ->getJson(route('technician.jobs.getdata'))
        ->assertOk()
        ->assertJsonPath('jobs.total', 0);

    $this->actingAs($technicianTwo)
        ->getJson(route('technician.jobs.getdata'))
        ->assertOk()
        ->assertJsonPath('jobs.total', 1);
});

test('technician can view and update their own job status but not other jobs', function () {
    $admin = technicianJobsUser('admin', 'tech-jobs-admin3@example.com');
    $technician = technicianJobsUser('technician', 'tech-jobs-tech5@example.com', 'Maria');
    $otherTechnician = technicianJobsUser('technician', 'tech-jobs-tech6@example.com', 'Mark');
    $customer = technicianJobsCustomer();
    $type = technicianJobsType();

    $job = technicianJobsRecord($customer, $type, $admin, 'SJ-TEST-3001', [
        'title' => 'My repair job',
        'status' => 'scheduled',
        'scheduled_at' => now(),
    ]);
    technicianJobsAssignment($job, $technician, $admin, 'Check power supply.');

    $otherJob = technicianJobsRecord($customer, $type, $admin, 'SJ-TEST-3002', [
        'title' => 'Other repair job',
        'status' => 'scheduled',
    ]);
    technicianJobsAssignment($otherJob, $otherTechnician, $admin);

    $this->actingAs($technician)
        ->getJson(route('technician.jobs.show', $job->id))
        ->assertOk()
        ->assertJsonPath('job.id', $job->id)
        ->assertJsonPath('can_update', true)
        ->assertJsonPath('job.latest_assignment.notes', 'Check power supply.')
        ->assertJsonPath(
            'job.latest_assignment.assigned_by_user.first_name',
            $admin->first_name,
        );

    $this->actingAs($technician)
        ->putJson(route('technician.jobs.status', $job->id), [
            'status' => 'in_progress',
        ])
        ->assertOk()
        ->assertJsonPath('message', 'Job status updated successfully')
        ->assertJsonPath('job.status', 'in_progress');

    $this->actingAs($technician)
        ->putJson(route('technician.jobs.status', $job->id), [
            'status' => 'waiting_for_parts',
        ])
        ->assertOk()
        ->assertJsonPath('job.status', 'waiting_for_parts');

    $this->actingAs($technician)
        ->putJson(route('technician.jobs.status', $job->id), [
            'status' => 'completed',
        ])
        ->assertOk()
        ->assertJsonPath('job.status', 'completed');

    $this->actingAs($technician)
        ->putJson(route('technician.jobs.status', $job->id), [
            'status' => 'in_progress',
        ])
        ->assertStatus(400)
        ->assertJsonPath('message', 'Completed or cancelled service jobs cannot be updated.');

    $activeJob = technicianJobsRecord($customer, $type, $admin, 'SJ-TEST-3003', [
        'title' => 'Active repair job',
        'status' => 'scheduled',
    ]);
    technicianJobsAssignment($activeJob, $technician, $admin);

    $this->actingAs($technician)
        ->putJson(route('technician.jobs.status', $activeJob->id), [
            'status' => 'pending',
        ])
        ->assertStatus(422)
        ->assertJsonValidationErrors('status');

    $this->actingAs($technician)
        ->getJson(route('technician.jobs.show', $otherJob->id))
        ->assertOk()
        ->assertJsonPath('job.id', $otherJob->id)
        ->assertJsonPath('can_update', false);

    $this->actingAs($technician)
        ->putJson(route('technician.jobs.status', $otherJob->id), [
            'status' => 'in_progress',
        ])
        ->assertNotFound();
});

test('technician can view all jobs with search, status filter, and stats', function () {
    $admin = technicianJobsUser('admin', 'tech-jobs-admin-all@example.com');
    $technician = technicianJobsUser('technician', 'tech-jobs-tech-all@example.com', 'Maria');
    $otherTechnician = technicianJobsUser('technician', 'tech-jobs-tech-all2@example.com', 'Mark');
    $customer = technicianJobsCustomer();
    $type = technicianJobsType();

    $scheduled = technicianJobsRecord($customer, $type, $admin, 'SJ-TEST-4001', [
        'title' => 'CCTV install job',
        'status' => 'scheduled',
    ]);
    technicianJobsAssignment($scheduled, $technician, $admin);

    $inProgress = technicianJobsRecord($customer, $type, $admin, 'SJ-TEST-4002', [
        'title' => 'Laptop repair job',
        'status' => 'in_progress',
    ]);

    $completed = technicianJobsRecord($customer, $type, $admin, 'SJ-TEST-4003', [
        'title' => 'WiFi setup job',
        'status' => 'completed',
    ]);
    technicianJobsAssignment($completed, $otherTechnician, $admin);

    $this->actingAs($technician)
        ->get(route('technician.all-jobs'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('Technician/AllJobs/Index'));

    $this->actingAs($technician)
        ->getJson(route('technician.all-jobs.getdata'))
        ->assertOk()
        ->assertJsonPath('jobs.total', 3)
        ->assertJsonPath('jobs.data.0.id', $completed->id)
        ->assertJsonPath('stats.total', 3)
        ->assertJsonPath('stats.scheduled', 1)
        ->assertJsonPath('stats.in_progress', 1)
        ->assertJsonPath('stats.completed', 1);

    $this->actingAs($technician)
        ->getJson(route('technician.all-jobs.getdata', [
            'search' => 'Laptop',
        ]))
        ->assertOk()
        ->assertJsonPath('jobs.total', 1)
        ->assertJsonPath('jobs.data.0.id', $inProgress->id);

    $this->actingAs($technician)
        ->getJson(route('technician.all-jobs.getdata', [
            'status' => 'scheduled',
        ]))
        ->assertOk()
        ->assertJsonPath('jobs.total', 1)
        ->assertJsonPath('jobs.data.0.id', $scheduled->id);
});

test('assigned technician can save and clear job notes while non-assigned cannot', function () {
    $admin = technicianJobsUser('admin', 'tech-jobs-admin-notes@example.com');
    $technician = technicianJobsUser('technician', 'tech-jobs-tech-notes@example.com', 'Maria');
    $otherTechnician = technicianJobsUser('technician', 'tech-jobs-tech-notes2@example.com', 'Mark');
    $customer = technicianJobsCustomer();
    $type = technicianJobsType();

    $job = technicianJobsRecord($customer, $type, $admin, 'SJ-TEST-5001', [
        'title' => 'Notes test job',
        'status' => 'scheduled',
    ]);
    technicianJobsAssignment($job, $technician, $admin);

    $this->actingAs($technician)
        ->putJson(route('technician.jobs.notes', $job->id), [
            'notes' => 'Checked wiring. Replaced power supply.',
        ])
        ->assertOk()
        ->assertJsonPath('message', 'Job notes saved successfully')
        ->assertJsonPath('job.notes', 'Checked wiring. Replaced power supply.');

    $this->assertDatabaseHas('service_jobs', [
        'id' => $job->id,
        'notes' => 'Checked wiring. Replaced power supply.',
    ]);

    $this->actingAs($technician)
        ->getJson(route('technician.jobs.show', $job->id))
        ->assertOk()
        ->assertJsonPath('job.notes', 'Checked wiring. Replaced power supply.');

    $this->actingAs($technician)
        ->putJson(route('technician.jobs.notes', $job->id), [
            'notes' => null,
        ])
        ->assertOk()
        ->assertJsonPath('job.notes', null);

    expect(ServiceJob::find($job->id)->notes)->toBeNull();

    $this->actingAs($technician)
        ->putJson(route('technician.jobs.notes', $job->id), [
            'notes' => ['invalid'],
        ])
        ->assertStatus(422)
        ->assertJsonValidationErrors('notes');

    $job->update(['status' => 'completed']);

    $this->actingAs($technician)
        ->putJson(route('technician.jobs.notes', $job->id), [
            'notes' => 'Completed summary note.',
        ])
        ->assertOk()
        ->assertJsonPath('job.notes', 'Completed summary note.');

    $this->actingAs($otherTechnician)
        ->putJson(route('technician.jobs.notes', $job->id), [
            'notes' => 'Should not be allowed.',
        ])
        ->assertNotFound();
});

test('admin and cashier cannot access technician job routes', function () {
    $admin = technicianJobsUser('admin', 'tech-jobs-admin4@example.com');
    $cashier = technicianJobsUser('cashier', 'tech-jobs-cashier@example.com');
    $technician = technicianJobsUser('technician', 'tech-jobs-tech7@example.com');

    $this->actingAs($admin)
        ->getJson(route('technician.jobs.getdata'))
        ->assertForbidden();

    $this->actingAs($cashier)
        ->getJson(route('technician.jobs.getdata'))
        ->assertForbidden();

    $this->actingAs($admin)
        ->get(route('technician.jobs'))
        ->assertForbidden();

    $this->actingAs($admin)
        ->getJson(route('technician.all-jobs.getdata'))
        ->assertForbidden();

    $this->actingAs($cashier)
        ->get(route('technician.all-jobs'))
        ->assertForbidden();

    $this->actingAs($technician)
        ->getJson(route('technician.jobs.getdata'))
        ->assertOk()
        ->assertJsonPath('jobs.total', 0);

    $this->actingAs($technician)
        ->getJson(route('technician.all-jobs.getdata'))
        ->assertOk()
        ->assertJsonPath('jobs.total', 0);
});

test('assigned technician can open a job detail page while others get read-only access', function () {
    $admin = technicianJobsUser('admin', 'tech-jobs-admin-page@example.com');
    $technician = technicianJobsUser('technician', 'tech-jobs-tech-page@example.com', 'Maria');
    $otherTechnician = technicianJobsUser('technician', 'tech-jobs-tech-page2@example.com', 'Mark');
    $customer = technicianJobsCustomer();
    $type = technicianJobsType();

    $job = technicianJobsRecord($customer, $type, $admin, 'SJ-TEST-6001', [
        'title' => 'Page detail job',
        'status' => 'scheduled',
    ]);
    technicianJobsAssignment($job, $technician, $admin, 'Bring ladder.');

    $this->actingAs($technician)
        ->get(route('technician.jobs.detail', $job->id))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Technician/Jobs/Show')
            ->where('job.id', $job->id)
            ->where('job.job_number', 'SJ-TEST-6001')
            ->where('job.latest_assignment.notes', 'Bring ladder.')
            ->where('can_update', true)
            ->has('job.items', 0));

    $this->actingAs($otherTechnician)
        ->get(route('technician.jobs.detail', $job->id))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Technician/Jobs/Show')
            ->where('job.id', $job->id)
            ->where('can_update', false));

    $this->actingAs($admin)
        ->get(route('technician.jobs.detail', $job->id))
        ->assertForbidden();
});

test('unassigned jobs can be edited and taken by any technician', function () {
    $admin = technicianJobsUser('admin', 'tech-jobs-admin-unassigned@example.com');
    $technician = technicianJobsUser('technician', 'tech-jobs-tech-unassigned@example.com', 'Maria');
    $otherTechnician = technicianJobsUser('technician', 'tech-jobs-tech-unassigned2@example.com', 'Mark');
    $customer = technicianJobsCustomer();
    $type = technicianJobsType();

    $job = technicianJobsRecord($customer, $type, $admin, 'SJ-TEST-7001', [
        'title' => 'Unassigned open job',
        'status' => 'pending',
    ]);

    $this->actingAs($technician)
        ->get(route('technician.jobs.detail', $job->id))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Technician/Jobs/Show')
            ->where('job.id', $job->id)
            ->where('can_update', true)
            ->where('is_unassigned', true)
            ->where('can_take', true));

    $this->actingAs($technician)
        ->getJson(route('technician.jobs.show', $job->id))
        ->assertOk()
        ->assertJsonPath('can_update', true)
        ->assertJsonPath('is_unassigned', true)
        ->assertJsonPath('can_take', true);

    $this->actingAs($technician)
        ->putJson(route('technician.jobs.notes', $job->id), [
            'notes' => 'Initial diagnosis.',
        ])
        ->assertOk()
        ->assertJsonPath('job.notes', 'Initial diagnosis.');

    $this->actingAs($otherTechnician)
        ->putJson(route('technician.jobs.status', $job->id), [
            'status' => 'in_progress',
        ])
        ->assertOk()
        ->assertJsonPath('job.status', 'in_progress');

    $this->actingAs($technician)
        ->postJson(route('technician.jobs.take', $job->id))
        ->assertOk()
        ->assertJsonPath('message', 'Job taken successfully')
        ->assertJsonPath('job.id', $job->id);

    $this->assertDatabaseHas('service_job_assignments', [
        'service_job_id' => $job->id,
        'technician_id' => $technician->id,
        'assigned_by' => $technician->id,
        'released_at' => null,
    ]);

    $this->actingAs($technician)
        ->getJson(route('technician.jobs.show', $job->id))
        ->assertOk()
        ->assertJsonPath('can_update', true)
        ->assertJsonPath('is_unassigned', false)
        ->assertJsonPath('can_take', false);

    $this->actingAs($otherTechnician)
        ->getJson(route('technician.jobs.show', $job->id))
        ->assertOk()
        ->assertJsonPath('can_update', false)
        ->assertJsonPath('is_unassigned', false)
        ->assertJsonPath('can_take', false);

    $this->actingAs($otherTechnician)
        ->putJson(route('technician.jobs.status', $job->id), [
            'status' => 'completed',
        ])
        ->assertNotFound();

    $this->actingAs($otherTechnician)
        ->postJson(route('technician.jobs.take', $job->id))
        ->assertStatus(409);

    $this->actingAs($technician)
        ->postJson(route('technician.jobs.take', $job->id))
        ->assertOk()
        ->assertJsonPath('message', 'You are already assigned to this job.');

    $this->actingAs($technician)
        ->getJson(route('technician.jobs.getdata'))
        ->assertOk()
        ->assertJsonPath('jobs.total', 1)
        ->assertJsonPath('jobs.data.0.id', $job->id);

    $pendingJob = technicianJobsRecord($customer, $type, $admin, 'SJ-TEST-7002', [
        'title' => 'Pending unassigned job',
        'status' => 'pending',
    ]);

    $this->actingAs($otherTechnician)
        ->postJson(route('technician.jobs.take', $pendingJob->id))
        ->assertOk()
        ->assertJsonPath('job.status', 'scheduled')
        ->assertJsonPath('job.id', $pendingJob->id);

    $closedJob = technicianJobsRecord($customer, $type, $admin, 'SJ-TEST-7003', [
        'title' => 'Closed unassigned job',
        'status' => 'completed',
    ]);

    $this->actingAs($technician)
        ->getJson(route('technician.jobs.show', $closedJob->id))
        ->assertOk()
        ->assertJsonPath('can_update', true)
        ->assertJsonPath('is_unassigned', true)
        ->assertJsonPath('can_take', false);

    $this->actingAs($technician)
        ->postJson(route('technician.jobs.take', $closedJob->id))
        ->assertStatus(400);
});
