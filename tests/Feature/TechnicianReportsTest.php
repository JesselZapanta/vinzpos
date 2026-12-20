<?php

use App\Models\Category;
use App\Models\Customer;
use App\Models\Product;
use App\Models\Role;
use App\Models\ServiceJob;
use App\Models\ServiceJobAssignment;
use App\Models\ServiceJobItem;
use App\Models\ServiceType;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

function techReportUser(string $roleSlug, string $email, string $firstName = 'Test'): User
{
    $role = Role::firstOrCreate(['slug' => $roleSlug], ['name' => ucfirst($roleSlug)]);

    return User::create([
        'first_name' => $firstName,
        'last_name' => 'User',
        'role_id' => $role->id,
        'email' => $email,
        'password' => Hash::make('password'),
        'status' => true,
    ]);
}

function techReportCustomer(): Customer
{
    return Customer::create([
        'first_name' => 'Report',
        'last_name' => 'Customer',
    ]);
}

function techReportType(): ServiceType
{
    return ServiceType::firstOrCreate(
        ['name' => 'Technician Report Service'],
        ['status' => true],
    );
}

function techReportProduct(string $sku, string $name): Product
{
    $category = Category::firstOrCreate(
        ['name' => 'Technician Report Category'],
        ['description' => null, 'status' => true],
    );

    return Product::create([
        'sku' => $sku,
        'barcode' => '66'.fake()->unique()->numerify('#########'),
        'name' => $name,
        'category_id' => $category->id,
        'unit' => 'pc',
        'cost_price' => 100,
        'selling_price' => 150,
        'reorder_level' => 1,
        'status' => true,
    ]);
}

function techReportJob(
    User $admin,
    Customer $customer,
    ServiceType $type,
    string $number,
    string $status = 'scheduled',
): ServiceJob {
    return ServiceJob::create([
        'job_number' => $number,
        'customer_id' => $customer->id,
        'service_type_id' => $type->id,
        'title' => 'Technician report job '.$number,
        'priority' => 'normal',
        'status' => $status,
        'scheduled_at' => now()->addDay(),
        'created_by' => $admin->id,
    ]);
}

function techReportAssign(
    ServiceJob $job,
    User $technician,
    User $admin,
    bool $released = false,
): ServiceJobAssignment {
    return ServiceJobAssignment::create([
        'service_job_id' => $job->id,
        'technician_id' => $technician->id,
        'assigned_by' => $admin->id,
        'assigned_at' => now(),
        'released_at' => $released ? now() : null,
        'notes' => null,
    ]);
}

function techReportItem(ServiceJob $job, Product $product, User $user, int $quantity): ServiceJobItem
{
    return ServiceJobItem::create([
        'service_job_id' => $job->id,
        'product_id' => $product->id,
        'quantity' => $quantity,
        'created_by' => $user->id,
    ]);
}

test('technician can view job and used items reports scoped to their assignments', function () {
    $admin = techReportUser('admin', 'tech-report-admin@example.com');
    $technician = techReportUser('technician', 'tech-report-tech@example.com', 'Maria');
    $otherTechnician = techReportUser('technician', 'tech-report-other@example.com', 'Mark');
    $customer = techReportCustomer();
    $type = techReportType();
    $productA = techReportProduct('TECH-RPT-A', 'Router');
    $productB = techReportProduct('TECH-RPT-B', 'Cable');

    $scheduledJob = techReportJob($admin, $customer, $type, 'SJ-TRPT-0001', 'scheduled');
    $completedJob = techReportJob($admin, $customer, $type, 'SJ-TRPT-0002', 'completed');
    $otherJob = techReportJob($admin, $customer, $type, 'SJ-TRPT-0003', 'scheduled');
    $releasedJob = techReportJob($admin, $customer, $type, 'SJ-TRPT-0004', 'scheduled');
    techReportJob($admin, $customer, $type, 'SJ-TRPT-0005', 'scheduled');

    techReportAssign($scheduledJob, $technician, $admin);
    techReportAssign($completedJob, $technician, $admin);
    techReportAssign($otherJob, $otherTechnician, $admin);
    techReportAssign($releasedJob, $technician, $admin, true);

    techReportItem($scheduledJob, $productA, $technician, 2);
    techReportItem($completedJob, $productB, $technician, 1);
    techReportItem($otherJob, $productA, $otherTechnician, 5);
    techReportItem($releasedJob, $productB, $technician, 3);

    $today = now()->toDateString();

    $this->actingAs($technician)
        ->get(route('technician.reports'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('Technician/Reports/Index'));

    $jobsReport = $this->actingAs($technician)
        ->getJson(route('technician.reports.data', [
            'type' => 'my_jobs',
            'date_from' => $today,
            'date_to' => $today,
        ]))
        ->assertOk()
        ->assertJsonCount(2, 'rows')
        ->assertJsonPath('totals.jobs', 2)
        ->assertJsonPath('totals.open', 1)
        ->assertJsonPath('totals.in_progress', 0)
        ->assertJsonPath('totals.completed', 1);

    $jobNumbers = collect($jobsReport->json('rows'))->pluck('job_number')->all();

    expect($jobNumbers)
        ->toContain('SJ-TRPT-0001')
        ->toContain('SJ-TRPT-0002')
        ->not->toContain('SJ-TRPT-0003')
        ->not->toContain('SJ-TRPT-0004')
        ->not->toContain('SJ-TRPT-0005');

    $itemsReport = $this->actingAs($technician)
        ->getJson(route('technician.reports.data', [
            'type' => 'used_items',
            'date_from' => $today,
            'date_to' => $today,
        ]))
        ->assertOk()
        ->assertJsonCount(2, 'rows')
        ->assertJsonPath('totals.items', 2)
        ->assertJsonPath('totals.units', 3)
        ->assertJsonPath('totals.jobs', 2)
        ->assertJsonPath('totals.products', 2)
        ->assertJsonPath('totals.quantity', 3);

    $itemJobNumbers = collect($itemsReport->json('rows'))->pluck('job_number')->all();

    expect($itemJobNumbers)
        ->toContain('SJ-TRPT-0001')
        ->toContain('SJ-TRPT-0002')
        ->not->toContain('SJ-TRPT-0003')
        ->not->toContain('SJ-TRPT-0004');

    $this->actingAs($technician)
        ->getJson(route('technician.reports.data', [
            'type' => 'my_jobs',
            'date_from' => now()->addDay()->toDateString(),
            'date_to' => now()->addDay()->toDateString(),
        ]))
        ->assertOk()
        ->assertJsonCount(0, 'rows')
        ->assertJsonPath('totals.jobs', 0);
});

test('technician reports export excel and pdf and are restricted to technicians', function () {
    $admin = techReportUser('admin', 'tech-report-admin2@example.com');
    $cashier = techReportUser('cashier', 'tech-report-cashier@example.com');
    $technician = techReportUser('technician', 'tech-report-tech2@example.com', 'Maria');
    $customer = techReportCustomer();
    $type = techReportType();
    $product = techReportProduct('TECH-RPT-C', 'Adapter');

    $job = techReportJob($admin, $customer, $type, 'SJ-TRPT-0010', 'in_progress');
    techReportAssign($job, $technician, $admin);
    techReportItem($job, $product, $technician, 4);

    $this->actingAs($technician)
        ->get(route('technician.reports'))
        ->assertOk();

    $excel = $this->actingAs($technician)
        ->get(route('technician.reports.excel', ['type' => 'my_jobs']))
        ->assertOk();

    expect($excel->headers->get('content-type'))->toContain('spreadsheetml.sheet');
    $path = $excel->baseResponse->getFile()->getPathname();
    expect(file_get_contents($path))->toStartWith('PK');
    File::delete($path);

    $pdf = $this->actingAs($technician)
        ->get(route('technician.reports.pdf', ['type' => 'used_items']))
        ->assertOk();

    expect($pdf->headers->get('content-type'))->toContain('application/pdf')
        ->and($pdf->getContent())->toStartWith('%PDF');

    $this->actingAs($technician)
        ->getJson(route('technician.reports.data', ['type' => 'summary']))
        ->assertUnprocessable()
        ->assertJsonValidationErrors('type');

    $this->actingAs($admin)
        ->get(route('technician.reports'))
        ->assertForbidden();

    $this->actingAs($admin)
        ->getJson(route('technician.reports.data', ['type' => 'my_jobs']))
        ->assertForbidden();

    $this->actingAs($cashier)
        ->get(route('technician.reports.excel', ['type' => 'used_items']))
        ->assertForbidden();

    $this->actingAs($cashier)
        ->get(route('technician.reports.pdf', ['type' => 'used_items']))
        ->assertForbidden();
});
