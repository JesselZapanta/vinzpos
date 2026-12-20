<?php

use App\Models\Category;
use App\Models\Customer;
use App\Models\Product;
use App\Models\Role;
use App\Models\ServiceJob;
use App\Models\ServiceJobItem;
use App\Models\ServiceType;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;

uses(RefreshDatabase::class);

function billingRole(string $slug, string $name): Role
{
    return Role::firstOrCreate(['slug' => $slug], ['name' => $name]);
}

function billingUser(string $roleSlug, string $email, string $firstName = 'Test'): User
{
    $role = billingRole($roleSlug, ucfirst($roleSlug));

    return User::create([
        'first_name' => $firstName,
        'last_name' => 'User',
        'role_id' => $role->id,
        'email' => $email,
        'password' => Hash::make('password'),
        'status' => true,
    ]);
}

function billingJob(User $admin, string $number = 'SJ-BILL-0001', string $status = 'completed'): ServiceJob
{
    $customer = Customer::create([
        'first_name' => 'Billing',
        'last_name' => 'Customer',
    ]);
    $type = ServiceType::create([
        'name' => 'Billing Service '.$number,
        'status' => true,
    ]);

    return ServiceJob::create([
        'job_number' => $number,
        'customer_id' => $customer->id,
        'service_type_id' => $type->id,
        'title' => 'Billing test job',
        'priority' => 'normal',
        'status' => $status,
        'created_by' => $admin->id,
    ]);
}

function billingJobItem(ServiceJob $job, User $technician, int $quantity = 2): ServiceJobItem
{
    $category = Category::firstOrCreate(
        ['name' => 'Billing Category'],
        ['description' => null, 'status' => true],
    );
    $product = Product::create([
        'sku' => fake()->unique()->bothify('BILL-###-???'),
        'barcode' => '77'.fake()->unique()->numerify('#########'),
        'name' => 'Billing Product '.fake()->unique()->numerify('###'),
        'category_id' => $category->id,
        'unit' => 'pc',
        'cost_price' => 100,
        'selling_price' => 150,
        'reorder_level' => 1,
        'status' => true,
    ]);

    return ServiceJobItem::create([
        'service_job_id' => $job->id,
        'product_id' => $product->id,
        'quantity' => $quantity,
        'created_by' => $technician->id,
    ]);
}

test('cashier can bill used job items and labor fees with derived totals and no stock movement', function () {
    $admin = billingUser('admin', 'billing-admin@example.com');
    $cashier = billingUser('cashier', 'billing-cashier@example.com');
    $technician = billingUser('technician', 'billing-tech@example.com');
    $job = billingJob($admin);
    $jobItem = billingJobItem($job, $technician, 2);

    $response = $this->actingAs($cashier)
        ->postJson(route('cashier.service-billing.store'), [
            'service_job_id' => $job->id,
            'notes' => 'Billed after installation.',
            'items' => [
                [
                    'service_job_item_id' => $jobItem->id,
                    'quantity' => 2,
                    'unit_price' => 150,
                    'discount_amount' => 10,
                ],
            ],
            'fees' => [
                [
                    'description' => 'Installation labor',
                    'quantity' => 1,
                    'unit_price' => 300,
                    'discount_amount' => 0,
                ],
            ],
        ]);

    $response
        ->assertCreated()
        ->assertJsonPath('message', 'Service invoice created successfully')
        ->assertJsonPath('invoice.invoice_number', 'SJB-'.now()->format('Y').'-0001')
        ->assertJsonPath('invoice.status', 'issued')
        ->assertJsonPath('invoice.cashier_id', $cashier->id)
        ->assertJsonPath('invoice.service_job.id', $job->id)
        ->assertJsonCount(2, 'invoice.items')
        ->assertJsonPath('invoice.items.0.job_item.product.id', $jobItem->product_id)
        ->assertJsonPath('invoice.items.1.description', 'Installation labor');

    expect((float) $response->json('invoice.total'))->toBe(590.0);
    expect((float) $response->json('invoice.items.0.line_total'))->toBe(290.0);
    expect((float) $response->json('invoice.items.1.line_total'))->toBe(300.0);
    $response->assertJsonMissingPath('invoice.payments');
    $response->assertJsonMissingPath('invoice.paid_total');
    $response->assertJsonMissingPath('invoice.balance');

    $invoiceId = $response->json('invoice.id');

    $this->assertDatabaseHas('service_invoices', [
        'id' => $invoiceId,
        'service_job_id' => $job->id,
        'cashier_id' => $cashier->id,
        'status' => 'issued',
    ]);
    $this->assertDatabaseCount('service_invoice_items', 2);
    $this->assertDatabaseCount('stock_movements', 0);
    $this->assertDatabaseHas('service_job_items', [
        'id' => $jobItem->id,
        'quantity' => 2,
    ]);

    $this->actingAs($cashier)
        ->getJson(route('cashier.service-billing.show', $invoiceId))
        ->assertOk()
        ->assertJsonPath('invoice.id', $invoiceId)
        ->assertJsonPath('invoice.invoice_number', 'SJB-'.now()->format('Y').'-0001')
        ->assertJsonMissingPath('invoice.payments');

    $this->actingAs($cashier)
        ->getJson(route('cashier.service-billing.getdata', ['tab' => 'jobs']))
        ->assertOk()
        ->assertJsonPath('jobs.total', 1)
        ->assertJsonPath('jobs.data.0.id', $job->id)
        ->assertJsonPath('jobs.data.0.invoices.0.id', $invoiceId)
        ->assertJsonPath('stats.jobs', 1)
        ->assertJsonPath('stats.billed', 1)
        ->assertJsonPath('stats.issued', 1)
        ->assertJsonPath('stats.voided', 0);

    $this->actingAs($cashier)
        ->getJson(route('cashier.service-billing.getdata', ['tab' => 'invoices']))
        ->assertOk()
        ->assertJsonPath('invoices.total', 1)
        ->assertJsonPath('invoices.data.0.id', $invoiceId);
});

test('cashier can void an issued invoice and re-bill the job', function () {
    $admin = billingUser('admin', 'billing-admin3@example.com');
    $cashier = billingUser('cashier', 'billing-cashier3@example.com');
    $job = billingJob($admin, 'SJ-BILL-0003');

    $first = $this->actingAs($cashier)
        ->postJson(route('cashier.service-billing.store'), [
            'service_job_id' => $job->id,
            'fees' => [
                [
                    'description' => 'First bill',
                    'quantity' => 1,
                    'unit_price' => 100,
                ],
            ],
        ])
        ->assertCreated();

    $firstId = $first->json('invoice.id');

    $this->actingAs($cashier)
        ->postJson(route('cashier.service-billing.void', $firstId))
        ->assertOk()
        ->assertJsonPath('message', 'Service invoice voided')
        ->assertJsonPath('invoice.status', 'void')
        ->assertJsonPath('invoice.voided_by', $cashier->id);

    $this->assertDatabaseHas('service_invoices', [
        'id' => $firstId,
        'status' => 'void',
        'voided_by' => $cashier->id,
    ]);

    $this->actingAs($cashier)
        ->postJson(route('cashier.service-billing.void', $firstId))
        ->assertStatus(422)
        ->assertJsonValidationErrors('invoice');

    $second = $this->actingAs($cashier)
        ->postJson(route('cashier.service-billing.store'), [
            'service_job_id' => $job->id,
            'fees' => [
                [
                    'description' => 'Second bill',
                    'quantity' => 1,
                    'unit_price' => 50,
                ],
            ],
        ])
        ->assertCreated()
        ->assertJsonPath('invoice.invoice_number', 'SJB-'.now()->format('Y').'-0002')
        ->assertJsonMissingPath('invoice.payments');

    expect($second->json('invoice.id'))->not->toBe($firstId);
    $this->assertDatabaseCount('service_invoices', 2);
    $this->assertDatabaseHas('service_invoices', [
        'id' => $firstId,
        'status' => 'void',
    ]);
    $this->assertDatabaseHas('service_invoices', [
        'id' => $second->json('invoice.id'),
        'status' => 'issued',
    ]);

    $this->actingAs($cashier)
        ->getJson(route('cashier.service-billing.getdata', [
            'tab' => 'invoices',
            'status' => 'void',
        ]))
        ->assertOk()
        ->assertJsonPath('invoices.total', 1)
        ->assertJsonPath('invoices.data.0.id', $firstId)
        ->assertJsonPath('stats.issued', 1)
        ->assertJsonPath('stats.voided', 1);
});

test('billing validation and role guards protect invoices and job items', function () {
    $admin = billingUser('admin', 'billing-admin4@example.com');
    $cashier = billingUser('cashier', 'billing-cashier4@example.com');
    $technician = billingUser('technician', 'billing-tech4@example.com');
    $job = billingJob($admin, 'SJ-BILL-0004', 'scheduled');
    $jobItem = billingJobItem($job, $technician, 2);
    $otherJob = billingJob($admin, 'SJ-BILL-0005');
    $otherJobItem = billingJobItem($otherJob, $technician, 1);
    $cancelledJob = billingJob($admin, 'SJ-BILL-0006', 'cancelled');

    $this->actingAs($cashier)
        ->postJson(route('cashier.service-billing.store'), [
            'service_job_id' => $cancelledJob->id,
            'fees' => [
                [
                    'description' => 'Blocked fee',
                    'quantity' => 1,
                    'unit_price' => 100,
                ],
            ],
        ])
        ->assertStatus(422)
        ->assertJsonValidationErrors('service_job_id');

    $this->actingAs($cashier)
        ->postJson(route('cashier.service-billing.store'), [
            'service_job_id' => $job->id,
        ])
        ->assertStatus(422)
        ->assertJsonValidationErrors('items');

    $this->actingAs($cashier)
        ->postJson(route('cashier.service-billing.store'), [
            'service_job_id' => $job->id,
            'items' => [
                [
                    'service_job_item_id' => $otherJobItem->id,
                    'quantity' => 1,
                    'unit_price' => 150,
                ],
            ],
        ])
        ->assertStatus(422)
        ->assertJsonValidationErrors('items.0.service_job_item_id');

    $this->actingAs($cashier)
        ->postJson(route('cashier.service-billing.store'), [
            'service_job_id' => $job->id,
            'items' => [
                [
                    'service_job_item_id' => $jobItem->id,
                    'quantity' => 3,
                    'unit_price' => 150,
                ],
            ],
        ])
        ->assertStatus(422)
        ->assertJsonValidationErrors('items.0.quantity');

    $this->actingAs($cashier)
        ->postJson(route('cashier.service-billing.store'), [
            'service_job_id' => $job->id,
            'items' => [
                [
                    'service_job_item_id' => $jobItem->id,
                    'quantity' => 1,
                    'unit_price' => 100,
                    'discount_amount' => 200,
                ],
            ],
        ])
        ->assertStatus(422)
        ->assertJsonValidationErrors('items.0.discount_amount');

    $this->actingAs($cashier)
        ->postJson(route('cashier.service-billing.store'), [
            'service_job_id' => $job->id,
            'fees' => [
                [
                    'description' => 'Valid fee',
                    'quantity' => 1,
                    'unit_price' => 100,
                ],
            ],
        ])
        ->assertCreated();

    $this->actingAs($cashier)
        ->postJson(route('cashier.service-billing.store'), [
            'service_job_id' => $job->id,
            'fees' => [
                [
                    'description' => 'Duplicate bill',
                    'quantity' => 1,
                    'unit_price' => 100,
                ],
            ],
        ])
        ->assertStatus(422)
        ->assertJsonValidationErrors('service_job_id');

    $this->actingAs($admin)
        ->getJson(route('cashier.service-billing.getdata'))
        ->assertForbidden();

    $this->actingAs($technician)
        ->postJson(route('cashier.service-billing.store'), [
            'service_job_id' => $job->id,
        ])
        ->assertForbidden();
});
