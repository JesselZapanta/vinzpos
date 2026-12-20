<?php

use App\Actions\StockLedger;
use App\Models\Category;
use App\Models\Customer;
use App\Models\Payment;
use App\Models\Product;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\SaleReturn;
use App\Models\ServiceInvoice;
use App\Models\ServiceInvoiceItem;
use App\Models\ServiceJob;
use App\Models\ServiceJobAssignment;
use App\Models\ServiceType;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use PhpOffice\PhpSpreadsheet\IOFactory;

uses(RefreshDatabase::class);

function reportsUser(string $email, int $roleId): User
{
    return User::create([
        'first_name' => 'Report',
        'last_name' => 'User',
        'role_id' => $roleId,
        'email' => $email,
        'password' => Hash::make('password'),
        'status' => true,
    ]);
}

function reportsSale(User $cashier, string $invoice, int $quantity = 2, string $status = 'completed'): Sale
{
    $category = Category::create([
        'name' => fake()->unique()->word(),
        'status' => true,
    ]);

    $product = Product::create([
        'sku' => fake()->unique()->numerify('RPT-#####'),
        'barcode' => fake()->unique()->numerify('95#########'),
        'name' => 'Report Product',
        'category_id' => $category->id,
        'unit' => 'pc',
        'cost_price' => 100,
        'selling_price' => 500,
        'reorder_level' => 1,
        'status' => true,
    ]);

    $customer = Customer::create([
        'first_name' => 'Rosa',
        'last_name' => 'Lopez',
        'tin' => '444-555-666',
    ]);

    $ledger = app(StockLedger::class);
    $ledger->receive($product, 2, 100, 500, 'purchase_order', $product->id, $cashier, 'Opening stock');

    $sale = Sale::create([
        'invoice_number' => $invoice,
        'cashier_id' => $cashier->id,
        'customer_id' => $customer->id,
        'status' => $status,
        'subtotal' => 500 * $quantity,
        'discount_total' => 0,
        'tax_total' => 0,
        'total' => 500 * $quantity,
        'sold_at' => now(),
    ]);

    $saleItem = SaleItem::create([
        'sale_id' => $sale->id,
        'product_id' => $product->id,
        'product_name' => $product->name,
        'sku' => $product->sku,
        'quantity' => $quantity,
        'unit_price' => 500,
        'discount_amount' => 0,
        'line_total' => 500 * $quantity,
    ]);

    $ledger->consume($product, $quantity, $saleItem, $cashier, "Sold via {$invoice}");

    Payment::create([
        'sale_id' => $sale->id,
        'method' => 'cash',
        'amount' => 500 * $quantity,
    ]);

    return $sale;
}

function reportsReturn(Sale $sale, User $user, int $quantity = 1): void
{
    $return = SaleReturn::create([
        'return_number' => fake()->unique()->numerify('RET-RPT-#####'),
        'sale_id' => $sale->id,
        'user_id' => $user->id,
        'reason' => 'Report test',
        'total_refund' => 500 * $quantity,
        'returned_at' => now(),
    ]);

    $return->items()->create([
        'sale_item_id' => $sale->items()->first()->id,
        'quantity' => $quantity,
        'line_refund' => 500 * $quantity,
    ]);

    app(StockLedger::class)->restore(
        $sale->items()->first(),
        $quantity,
        $user,
        'return',
        $return->id,
        "Returned via {$return->return_number}",
    );
}

function reportsServiceJob(
    User $admin,
    Customer $customer,
    string $number,
    string $status = 'scheduled',
    ?User $technician = null,
): ServiceJob {
    $type = ServiceType::firstOrCreate(
        ['name' => 'Report Service'],
        ['status' => true],
    );

    $job = ServiceJob::create([
        'job_number' => $number,
        'customer_id' => $customer->id,
        'service_type_id' => $type->id,
        'title' => 'Service job '.$number,
        'priority' => 'normal',
        'status' => $status,
        'scheduled_at' => now()->addDay(),
        'created_by' => $admin->id,
    ]);

    if ($technician) {
        ServiceJobAssignment::create([
            'service_job_id' => $job->id,
            'technician_id' => $technician->id,
            'assigned_by' => $admin->id,
            'assigned_at' => now(),
            'released_at' => null,
            'notes' => null,
        ]);
    }

    return $job;
}

function reportsServiceInvoice(
    ServiceJob $job,
    User $cashier,
    string $number,
    float $amount,
    string $status = 'issued',
): ServiceInvoice {
    $invoice = ServiceInvoice::create([
        'invoice_number' => $number,
        'service_job_id' => $job->id,
        'cashier_id' => $cashier->id,
        'status' => $status,
        'billed_at' => now(),
        'voided_at' => $status === 'void' ? now() : null,
        'voided_by' => $status === 'void' ? $cashier->id : null,
        'notes' => null,
    ]);

    ServiceInvoiceItem::create([
        'service_invoice_id' => $invoice->id,
        'service_job_item_id' => null,
        'description' => 'Labor fee',
        'quantity' => 1,
        'unit_price' => $amount,
        'discount_amount' => 0,
    ]);

    return $invoice;
}

test('admin and cashier can open reports and dashboards', function () {
    $this->actingAs(reportsUser('admin-reports@example.com', 1))
        ->get(route('admin.reports'))
        ->assertOk();

    $this->get(route('admin.dashboard'))->assertOk();

    $this->actingAs(reportsUser('cashier-reports@example.com', 2))
        ->get(route('cashier.reports'))
        ->assertOk();

    $this->get(route('cashier.dashboard'))->assertOk();
});

test('admin dashboard includes a daily sales trend', function () {
    $admin = reportsUser('admin-trend@example.com', 1);
    $cashier = reportsUser('cashier-trend@example.com', 2);
    reportsSale($cashier, 'INV-TREND-0001', 2);

    $this->actingAs($admin)
        ->get(route('admin.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/dashboard')
            ->has('trend', 180)
            ->where('trend.179.date', now()->toDateString())
            ->where('trend.179.transactions', 1)
            ->where('trend.179.gross', 1000),
        );
});

test('cashier dashboard includes a trend scoped to their sales', function () {
    $cashier = reportsUser('cashier-dash@example.com', 2);
    $other = reportsUser('cashier-dash-other@example.com', 2);

    $sale = reportsSale($cashier, 'INV-CASH-DASH-0001', 2);
    reportsSale($other, 'INV-CASH-DASH-0002', 1);
    reportsReturn($sale, $cashier);

    $this->actingAs($cashier)
        ->get(route('cashier.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Cashier/dashboard')
            ->has('trend', 180)
            ->where('trend.179.date', now()->toDateString())
            ->where('trend.179.gross', 1000)
            ->where('trend.179.refunds', 500)
            ->where('trend.179.net', 500)
            ->where('trend.179.transactions', 1)
            ->where('trend.179.returns_count', 1),
        );
});

test('roles cannot access each others reports', function () {
    $this->actingAs(reportsUser('cashier-denied@example.com', 2));

    $this->get(route('admin.reports'))->assertForbidden();
    $this->getJson(route('admin.reports.data', ['type' => 'summary']))->assertForbidden();

    $this->actingAs(reportsUser('admin-denied@example.com', 1));

    $this->get(route('cashier.reports'))->assertForbidden();
    $this->getJson(route('cashier.reports.data', ['type' => 'summary']))->assertForbidden();
    $this->get(route('cashier.reports.pdf', ['type' => 'summary']))->assertForbidden();
    $this->get(route('cashier.reports.excel', ['type' => 'summary']))->assertForbidden();
});

test('sales summary excludes voided sales and subtracts refunds', function () {
    $cashier = reportsUser('cashier-summary@example.com', 2);
    $other = reportsUser('cashier-other@example.com', 2);
    $sale = reportsSale($cashier, 'INV-RPT-0001', 2);
    reportsSale($cashier, 'INV-RPT-0002', 1, 'voided');
    reportsSale($other, 'INV-RPT-0003', 1);
    reportsReturn($sale, $cashier);

    $today = now()->toDateString();
    $admin = reportsUser('admin-summary@example.com', 1);

    $this->actingAs($admin)
        ->getJson(route('admin.reports.data', [
            'type' => 'summary',
            'date_from' => $today,
            'date_to' => $today,
        ]))
        ->assertOk()
        ->assertJsonPath('totals.gross', 1500)
        ->assertJsonPath('totals.refunds', 500)
        ->assertJsonPath('totals.net', 1000)
        ->assertJsonPath('totals.transactions', 2)
        ->assertJsonPath('totals.average', 750);

    $this->actingAs($cashier)
        ->getJson(route('cashier.reports.data', [
            'type' => 'summary',
            'date_from' => $today,
            'date_to' => $today,
        ]))
        ->assertOk()
        ->assertJsonPath('totals.gross', 1000)
        ->assertJsonPath('totals.refunds', 500)
        ->assertJsonPath('totals.net', 500)
        ->assertJsonPath('totals.transactions', 1);
});

test('sales by product aggregates units refunds and net for the cashier', function () {
    $cashier = reportsUser('cashier-product@example.com', 2);
    $other = reportsUser('cashier-product-other@example.com', 2);
    $sale = reportsSale($cashier, 'INV-RPT-0010', 2);
    reportsSale($other, 'INV-RPT-0011', 1);
    reportsReturn($sale, $cashier);

    $this->actingAs($cashier)
        ->getJson(route('cashier.reports.data', ['type' => 'products']))
        ->assertOk()
        ->assertJsonCount(1, 'rows')
        ->assertJsonPath('rows.0.units_sold', 2)
        ->assertJsonPath('rows.0.returned_qty', 1)
        ->assertJsonPath('rows.0.net_units', 1)
        ->assertJsonPath('rows.0.gross', 1000)
        ->assertJsonPath('rows.0.refunds', 500)
        ->assertJsonPath('rows.0.net', 500)
        ->assertJsonPath('totals.products', 1)
        ->assertJsonPath('totals.units_sold', 2)
        ->assertJsonPath('totals.returned_qty', 1)
        ->assertJsonPath('totals.net_units', 1)
        ->assertJsonPath('totals.gross', 1000)
        ->assertJsonPath('totals.refunds', 500)
        ->assertJsonPath('totals.net', 500);
});

test('admin reports provide cashiers inventory low stock movements and returns', function () {
    $cashier = reportsUser('cashier-admin-reports@example.com', 2);
    $sale = reportsSale($cashier, 'INV-RPT-0020', 2);
    reportsReturn($sale, $cashier);

    $this->actingAs(reportsUser('admin-all@example.com', 1));

    $this->getJson(route('admin.reports.data', ['type' => 'cashiers']))
        ->assertOk()
        ->assertJsonCount(1, 'rows')
        ->assertJsonPath('rows.0.transactions', 1)
        ->assertJsonPath('totals.cashiers', 1)
        ->assertJsonPath('totals.transactions', 1)
        ->assertJsonPath('totals.gross', 1000);

    $this->getJson(route('admin.reports.data', ['type' => 'inventory']))
        ->assertOk()
        ->assertJsonPath('totals.products', 1)
        ->assertJsonPath('totals.units', 1)
        ->assertJsonPath('totals.cost_value', 100)
        ->assertJsonPath('totals.selling_value', 500);

    $this->getJson(route('admin.reports.data', ['type' => 'low_stock']))
        ->assertOk()
        ->assertJsonCount(1, 'rows')
        ->assertJsonPath('rows.0.on_hand', 1)
        ->assertJsonPath('totals.items', 1)
        ->assertJsonPath('totals.units', 1);

    $this->getJson(route('admin.reports.data', ['type' => 'movements']))
        ->assertOk()
        ->assertJsonPath('rows.0.type', 'return')
        ->assertJsonPath('totals.count', 3)
        ->assertJsonPath('totals.in', 3)
        ->assertJsonPath('totals.out', 2)
        ->assertJsonPath('totals.net', 1);

    $this->getJson(route('admin.reports.data', ['type' => 'returns']))
        ->assertOk()
        ->assertJsonCount(1, 'rows')
        ->assertJsonPath('rows.0.returns_count', 1)
        ->assertJsonPath('rows.0.refunds', 500)
        ->assertJsonPath('totals.days', 1)
        ->assertJsonPath('totals.returns_count', 1)
        ->assertJsonPath('totals.refunds', 500)
        ->assertJsonPath('totals.average_refund', 500);
});

test('cashier report exports return scoped excel and pdf files', function () {
    $cashier = reportsUser('cashier-report-files@example.com', 2);
    reportsSale($cashier, 'INV-RPT-0060', 2);

    $this->actingAs($cashier);

    $excel = $this->get(route('cashier.reports.excel', ['type' => 'products']))
        ->assertOk();

    expect($excel->headers->get('content-type'))
        ->toContain('spreadsheetml.sheet');

    $path = $excel->baseResponse->getFile()->getPathname();

    expect(file_get_contents($path))->toStartWith('PK');

    File::delete($path);

    $pdf = $this->get(route('cashier.reports.pdf', ['type' => 'summary']))
        ->assertOk();

    expect($pdf->headers->get('content-type'))->toContain('application/pdf')
        ->and($pdf->headers->get('content-disposition'))->toContain('.pdf')
        ->and($pdf->getContent())->toStartWith('%PDF');

    $this->getJson(route('cashier.reports.data', ['type' => 'inventory']))
        ->assertUnprocessable()
        ->assertJsonValidationErrors('type');

    $this->getJson(route('cashier.reports.pdf', ['type' => 'inventory']))
        ->assertUnprocessable();
});

test('reports excel export is themed with totals', function () {
    $cashier = reportsUser('cashier-excel@example.com', 2);
    reportsSale($cashier, 'INV-RPT-0040', 2);

    $this->actingAs(reportsUser('admin-excel@example.com', 1));

    $response = $this->get(route('admin.reports.excel', ['type' => 'products']))
        ->assertOk();

    expect($response->headers->get('content-type'))
        ->toContain('spreadsheetml.sheet');

    $path = $response->baseResponse->getFile()->getPathname();

    expect(file_get_contents($path))->toStartWith('PK');

    $spreadsheet = IOFactory::load($path);
    $sheet = $spreadsheet->getActiveSheet();

    expect($sheet->getCell('A1')->getValue())->toBe(config('app.name'))
        ->and($sheet->getStyle('A1')->getFill()->getStartColor()->getARGB())->toBe('FF0B1220')
        ->and($sheet->getCell('A8')->getValue())->toBe('Product')
        ->and($sheet->getStyle('A8')->getFill()->getStartColor()->getARGB())->toBe('FF0B4EA2')
        ->and($sheet->getCell('A10')->getValue())->toBe('TOTAL')
        ->and($sheet->getStyle('A10')->getFill()->getStartColor()->getARGB())->toBe('FFFFF4C2');

    $spreadsheet->disconnectWorksheets();
    File::delete($path);
});

test('reports export pdf with a designed layout and reject invalid report types', function () {
    $cashier = reportsUser('cashier-export@example.com', 2);
    $sale = reportsSale($cashier, 'INV-RPT-0030', 1);
    reportsReturn($sale, $cashier);

    $admin = reportsUser('admin-export@example.com', 1);
    $this->actingAs($admin);

    $pdf = $this->get(route('admin.reports.pdf', ['type' => 'summary']))
        ->assertOk();

    $pdfContent = $pdf->getContent();

    expect($pdf->headers->get('content-type'))->toContain('application/pdf')
        ->and($pdf->headers->get('content-disposition'))->toContain('.pdf')
        ->and($pdfContent)->toStartWith('%PDF')
        ->and(strlen((string) $pdfContent))->toBeGreaterThan(1000);

    $this->getJson(route('admin.reports.data', ['type' => 'unknown']))
        ->assertUnprocessable()
        ->assertJsonValidationErrors('type');

    $this->getJson(route('admin.reports.pdf', ['type' => 'unknown']))
        ->assertUnprocessable();
});

test('admin dashboard and reports include service jobs and service invoices', function () {
    $admin = reportsUser('admin-services@example.com', 1);
    $cashier = reportsUser('cashier-services@example.com', 2);
    $technician = reportsUser('tech-services@example.com', 3);
    $customer = Customer::create([
        'first_name' => 'Service',
        'last_name' => 'Customer',
    ]);

    $scheduledJob = reportsServiceJob($admin, $customer, 'SJ-RPT-0001', 'scheduled', $technician);
    reportsServiceJob($admin, $customer, 'SJ-RPT-0002', 'pending');
    $completedJob = reportsServiceJob($admin, $customer, 'SJ-RPT-0003', 'completed', $technician);
    reportsServiceInvoice($scheduledJob, $cashier, 'SJB-RPT-0001', 500);
    reportsServiceInvoice($completedJob, $cashier, 'SJB-RPT-0002', 200, 'void');

    $today = now()->toDateString();

    $this->actingAs($admin)
        ->get(route('admin.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/dashboard')
            ->where('serviceJobs.total', 3)
            ->where('serviceJobs.open', 2)
            ->where('serviceJobs.unassigned', 1)
            ->where('serviceJobs.in_progress', 0)
            ->where('serviceJobs.completed_this_month', 1)
            ->where('serviceBilling.issued', 1)
            ->where('serviceBilling.issued_total', 500)
            ->where('serviceBilling.voided', 1)
            ->where('serviceBilling.void_total', 200)
            ->has('recentServiceJobs', 3)
            ->has('recentServiceInvoices', 2),
        );

    $jobsReport = $this->actingAs($admin)
        ->getJson(route('admin.reports.data', [
            'type' => 'service_jobs',
            'date_from' => $today,
            'date_to' => $today,
        ]))
        ->assertOk()
        ->assertJsonCount(3, 'rows')
        ->assertJsonPath('totals.jobs', 3)
        ->assertJsonPath('totals.open', 2)
        ->assertJsonPath('totals.completed', 1)
        ->assertJsonPath('totals.unassigned', 1);

    expect(collect($jobsReport->json('rows'))->firstWhere('job_number', 'SJ-RPT-0002')['technicians'])
        ->toBe('Unassigned')
        ->and(collect($jobsReport->json('rows'))->firstWhere('job_number', 'SJ-RPT-0001')['technicians'])
        ->toBe('Report User');

    $this->actingAs($admin)
        ->getJson(route('admin.reports.data', [
            'type' => 'service_invoices',
            'date_from' => $today,
            'date_to' => $today,
        ]))
        ->assertOk()
        ->assertJsonCount(2, 'rows')
        ->assertJsonPath('totals.invoices', 2)
        ->assertJsonPath('totals.issued', 1)
        ->assertJsonPath('totals.voided', 1)
        ->assertJsonPath('totals.issued_total', 500)
        ->assertJsonPath('totals.void_total', 200)
        ->assertJsonPath('totals.total', 700);

    $excel = $this->actingAs($admin)
        ->get(route('admin.reports.excel', [
            'type' => 'service_invoices',
            'date_from' => $today,
            'date_to' => $today,
        ]))
        ->assertOk();

    expect($excel->headers->get('content-type'))->toContain('spreadsheetml.sheet');

    $path = $excel->baseResponse->getFile()->getPathname();
    expect(file_get_contents($path))->toStartWith('PK');
    File::delete($path);

    $pdf = $this->actingAs($admin)
        ->get(route('admin.reports.pdf', [
            'type' => 'service_jobs',
            'date_from' => $today,
            'date_to' => $today,
        ]))
        ->assertOk();

    expect($pdf->headers->get('content-type'))->toContain('application/pdf')
        ->and($pdf->getContent())->toStartWith('%PDF');
});

test('cashier dashboard and service invoice report are scoped to the signed-in cashier', function () {
    $admin = reportsUser('admin-scope@example.com', 1);
    $cashier = reportsUser('cashier-scope@example.com', 2);
    $other = reportsUser('cashier-scope-other@example.com', 2);
    $customer = Customer::create([
        'first_name' => 'Scope',
        'last_name' => 'Customer',
    ]);

    $firstJob = reportsServiceJob($admin, $customer, 'SJ-RPT-0100', 'completed');
    $secondJob = reportsServiceJob($admin, $customer, 'SJ-RPT-0101', 'completed');
    reportsServiceInvoice($firstJob, $cashier, 'SJB-RPT-0100', 750);
    reportsServiceInvoice($secondJob, $other, 'SJB-RPT-0101', 1250);
    reportsServiceInvoice($secondJob, $cashier, 'SJB-RPT-0102', 300, 'void');

    $today = now()->toDateString();

    $this->actingAs($cashier)
        ->get(route('cashier.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Cashier/dashboard')
            ->where('serviceBilling.issued', 1)
            ->where('serviceBilling.issued_total', 750)
            ->where('serviceBilling.voided', 1)
            ->where('serviceBilling.void_total', 300)
            ->has('recentServiceInvoices', 2)
            ->where('recentServiceInvoices.0.invoice_number', 'SJB-RPT-0102')
            ->where('recentServiceInvoices.1.invoice_number', 'SJB-RPT-0100'),
        );

    $report = $this->actingAs($cashier)
        ->getJson(route('cashier.reports.data', [
            'type' => 'service_invoices',
            'date_from' => $today,
            'date_to' => $today,
        ]))
        ->assertOk()
        ->assertJsonCount(2, 'rows')
        ->assertJsonPath('totals.invoices', 2)
        ->assertJsonPath('totals.issued', 1)
        ->assertJsonPath('totals.voided', 1)
        ->assertJsonPath('totals.issued_total', 750)
        ->assertJsonPath('totals.void_total', 300);

    expect(collect($report->json('rows'))->pluck('invoice_number')->all())
        ->toContain('SJB-RPT-0100')
        ->toContain('SJB-RPT-0102')
        ->not->toContain('SJB-RPT-0101');

    $this->actingAs($cashier)
        ->getJson(route('cashier.reports.data', ['type' => 'service_jobs']))
        ->assertUnprocessable()
        ->assertJsonValidationErrors('type');

    $excel = $this->actingAs($cashier)
        ->get(route('cashier.reports.excel', [
            'type' => 'service_invoices',
            'date_from' => $today,
            'date_to' => $today,
        ]))
        ->assertOk();

    expect($excel->headers->get('content-type'))->toContain('spreadsheetml.sheet');
    $path = $excel->baseResponse->getFile()->getPathname();
    expect(file_get_contents($path))->toStartWith('PK');
    File::delete($path);

    $pdf = $this->actingAs($cashier)
        ->get(route('cashier.reports.pdf', [
            'type' => 'service_invoices',
            'date_from' => $today,
            'date_to' => $today,
        ]))
        ->assertOk();

    expect($pdf->headers->get('content-type'))->toContain('application/pdf')
        ->and($pdf->getContent())->toStartWith('%PDF');
});
