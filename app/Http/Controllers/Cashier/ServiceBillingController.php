<?php

namespace App\Http\Controllers\Cashier;

use App\Actions\GenerateDocumentNumber;
use App\Http\Controllers\Controller;
use App\Http\Requests\Cashier\StoreServiceInvoiceRequest;
use App\Models\ServiceInvoice;
use App\Models\ServiceInvoiceItem;
use App\Models\ServiceJob;
use App\Models\ServiceJobItem;
use App\Models\StoreSetting;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Response;

class ServiceBillingController extends Controller
{
    public function __construct(public GenerateDocumentNumber $sequences) {}

    public function index(): Response
    {
        $store = StoreSetting::query()->first([
            'store_name',
            'address_line1',
            'address_line2',
            'city',
            'province',
            'postal_code',
            'country',
            'phone',
            'email',
            'tin',
            'currency',
            'tax_rate',
            'prices_include_tax',
            'receipt_footer',
        ]);

        return inertia('Cashier/ServiceBilling/Index', [
            'store' => $store,
        ]);
    }

    public function getdata(Request $request): JsonResponse
    {
        $tab = $request->input('tab', 'jobs') === 'invoices' ? 'invoices' : 'jobs';
        $search = trim((string) $request->input('search', ''));

        $stats = [
            'jobs' => ServiceJob::count(),
            'billed' => ServiceJob::query()
                ->whereHas('invoices', fn ($query) => $query->where('status', 'issued'))
                ->count(),
            'issued' => ServiceInvoice::where('status', 'issued')->count(),
            'voided' => ServiceInvoice::where('status', 'void')->count(),
        ];

        if ($tab === 'jobs') {
            $filter = (string) $request->input('filter', 'all');

            $jobs = ServiceJob::query()
                ->with([
                    'customer:id,first_name,last_name,tin,contact',
                    'serviceType:id,name',
                    'invoices' => fn ($query) => $query
                        ->where('status', 'issued')
                        ->select('id', 'service_job_id', 'invoice_number', 'status', 'billed_at'),
                ])
                ->withCount('items')
                ->when($search, function ($query) use ($search): void {
                    $query->where(function ($query) use ($search): void {
                        $query->where('job_number', 'like', "%{$search}%")
                            ->orWhere('title', 'like', "%{$search}%")
                            ->orWhereHas('customer', function ($query) use ($search): void {
                                $query->where('first_name', 'like', "%{$search}%")
                                    ->orWhere('last_name', 'like', "%{$search}%")
                                    ->orWhere('tin', 'like', "%{$search}%");
                            })
                            ->orWhereHas('serviceType', function ($query) use ($search): void {
                                $query->where('name', 'like', "%{$search}%");
                            });
                    });
                })
                ->when(
                    $filter === 'billed',
                    fn ($query) => $query->whereHas(
                        'invoices',
                        fn ($query) => $query->where('status', 'issued'),
                    ),
                )
                ->when(
                    $filter === 'unbilled',
                    fn ($query) => $query->whereDoesntHave(
                        'invoices',
                        fn ($query) => $query->where('status', 'issued'),
                    ),
                )
                ->orderBy('id', 'desc')
                ->paginate(10);

            return response()->json([
                'tab' => 'jobs',
                'jobs' => $jobs,
                'stats' => $stats,
            ]);
        }

        $status = (string) $request->input('status', 'all');

        $invoices = ServiceInvoice::query()
            ->with($this->invoiceRelations())
            ->when($search, function ($query) use ($search): void {
                $query->where(function ($query) use ($search): void {
                    $query->where('invoice_number', 'like', "%{$search}%")
                        ->orWhereHas('serviceJob', function ($query) use ($search): void {
                            $query->where('job_number', 'like', "%{$search}%")
                                ->orWhereHas('customer', function ($query) use ($search): void {
                                    $query->where('first_name', 'like', "%{$search}%")
                                        ->orWhere('last_name', 'like', "%{$search}%");
                                });
                        });
                });
            })
            ->when(
                in_array($status, ['issued', 'void'], true),
                fn ($query) => $query->where('status', $status),
            )
            ->orderBy('id', 'desc')
            ->paginate(10);

        $invoices->through(fn (ServiceInvoice $invoice): ServiceInvoice => $this->hydrateInvoice($invoice));

        return response()->json([
            'tab' => 'invoices',
            'invoices' => $invoices,
            'stats' => $stats,
        ]);
    }

    public function showJob(string $id): JsonResponse
    {
        $job = ServiceJob::query()
            ->with([
                'customer:id,first_name,last_name,tin,contact',
                'serviceType:id,name',
                'items.product:id,name,sku,unit,selling_price',
                'invoices' => fn ($query) => $query
                    ->where('status', 'issued')
                    ->with($this->invoiceRelations())
                    ->orderByDesc('id'),
            ])
            ->findOrFail($id);

        if ($job->invoices->isNotEmpty()) {
            $job->setRelation(
                'invoices',
                $job->invoices->map(fn (ServiceInvoice $invoice): ServiceInvoice => $this->hydrateInvoice($invoice)),
            );
        }

        return response()->json(['job' => $job]);
    }

    public function store(StoreServiceInvoiceRequest $request): JsonResponse
    {
        $data = $request->validated();

        /** @var User $user */
        $user = Auth::user();

        $invoice = DB::transaction(function () use ($data, $user): ServiceInvoice {
            $job = ServiceJob::query()
                ->with('items')
                ->lockForUpdate()
                ->findOrFail((int) $data['service_job_id']);

            if ($job->status === 'cancelled') {
                throw ValidationException::withMessages([
                    'service_job_id' => 'Cancelled service jobs cannot be billed.',
                ]);
            }

            $alreadyIssued = ServiceInvoice::query()
                ->where('service_job_id', $job->id)
                ->where('status', 'issued')
                ->lockForUpdate()
                ->exists();

            if ($alreadyIssued) {
                throw ValidationException::withMessages([
                    'service_job_id' => 'This service job already has an issued invoice.',
                ]);
            }

            $items = is_array($data['items'] ?? null) ? $data['items'] : [];
            $fees = is_array($data['fees'] ?? null) ? $data['fees'] : [];

            if ($items === [] && $fees === []) {
                throw ValidationException::withMessages([
                    'items' => 'Add at least one item or fee line.',
                ]);
            }

            $jobItems = ServiceJobItem::query()
                ->where('service_job_id', $job->id)
                ->where('quantity', '>', 0)
                ->get()
                ->keyBy('id');

            foreach ($items as $index => $row) {
                $jobItem = $jobItems->get((int) $row['service_job_item_id']);

                if (! $jobItem) {
                    throw ValidationException::withMessages([
                        "items.$index.service_job_item_id" => 'This item does not belong to the selected service job.',
                    ]);
                }

                if ((int) $row['quantity'] > (int) $jobItem->quantity) {
                    throw ValidationException::withMessages([
                        "items.$index.quantity" => 'Quantity exceeds the used quantity for this item.',
                    ]);
                }

                $lineSubtotal = (float) $row['quantity'] * (float) $row['unit_price'];

                if ((float) ($row['discount_amount'] ?? 0) > $lineSubtotal) {
                    throw ValidationException::withMessages([
                        "items.$index.discount_amount" => 'Discount cannot exceed the line subtotal.',
                    ]);
                }
            }

            foreach ($fees as $index => $row) {
                $lineSubtotal = (float) $row['quantity'] * (float) $row['unit_price'];

                if ((float) ($row['discount_amount'] ?? 0) > $lineSubtotal) {
                    throw ValidationException::withMessages([
                        "fees.$index.discount_amount" => 'Discount cannot exceed the line subtotal.',
                    ]);
                }
            }

            $invoice = ServiceInvoice::create([
                'invoice_number' => $this->invoiceNumber(),
                'service_job_id' => $job->id,
                'cashier_id' => $user->id,
                'status' => 'issued',
                'billed_at' => now(),
                'notes' => $data['notes'] ?? null,
            ]);

            foreach ($items as $row) {
                ServiceInvoiceItem::create([
                    'service_invoice_id' => $invoice->id,
                    'service_job_item_id' => (int) $row['service_job_item_id'],
                    'description' => null,
                    'quantity' => (int) $row['quantity'],
                    'unit_price' => (float) $row['unit_price'],
                    'discount_amount' => (float) ($row['discount_amount'] ?? 0),
                ]);
            }

            foreach ($fees as $row) {
                ServiceInvoiceItem::create([
                    'service_invoice_id' => $invoice->id,
                    'service_job_item_id' => null,
                    'description' => trim((string) $row['description']),
                    'quantity' => (int) $row['quantity'],
                    'unit_price' => (float) $row['unit_price'],
                    'discount_amount' => (float) ($row['discount_amount'] ?? 0),
                ]);
            }

            return $invoice;
        });

        return response()->json([
            'message' => 'Service invoice created successfully',
            'invoice' => $this->loadHydratedInvoice($invoice),
        ], 201);
    }

    public function showInvoice(string $id): JsonResponse
    {
        $invoice = ServiceInvoice::query()
            ->with($this->invoiceRelations())
            ->findOrFail($id);

        return response()->json([
            'invoice' => $this->hydrateInvoice($invoice),
        ]);
    }

    public function void(string $id): JsonResponse
    {
        $invoice = DB::transaction(function () use ($id): ServiceInvoice {
            $invoice = ServiceInvoice::query()
                ->lockForUpdate()
                ->findOrFail($id);

            if ($invoice->status === 'void') {
                throw ValidationException::withMessages([
                    'invoice' => 'This invoice is already void.',
                ]);
            }

            $invoice->update([
                'status' => 'void',
                'voided_at' => now(),
                'voided_by' => Auth::id(),
            ]);

            return $invoice;
        });

        return response()->json([
            'message' => 'Service invoice voided',
            'invoice' => $this->loadHydratedInvoice($invoice),
        ]);
    }

    /**
     * @return array<int|string, mixed>
     */
    private function invoiceRelations(): array
    {
        return [
            'serviceJob:id,job_number,title,customer_id,service_type_id,status',
            'serviceJob.customer:id,first_name,last_name,tin,contact',
            'serviceJob.serviceType:id,name',
            'cashier:id,first_name,last_name',
            'voidedByUser:id,first_name,last_name',
            'items:id,service_invoice_id,service_job_item_id,description,quantity,unit_price,discount_amount',
            'items.jobItem:id,service_job_id,product_id,quantity',
            'items.jobItem.product:id,name,sku,unit',
        ];
    }

    private function hydrateInvoice(ServiceInvoice $invoice): ServiceInvoice
    {
        $invoice->loadMissing($this->invoiceRelations());

        $invoice->setAttribute(
            'total',
            round(
                $invoice->items->sum(fn (ServiceInvoiceItem $item): float => $item->line_total),
                2,
            ),
        );

        return $invoice;
    }

    private function loadHydratedInvoice(ServiceInvoice $invoice): ServiceInvoice
    {
        $loaded = ServiceInvoice::query()
            ->with($this->invoiceRelations())
            ->findOrFail($invoice->id);

        return $this->hydrateInvoice($loaded);
    }

    private function invoiceNumber(): string
    {
        return 'SJB-'.now()->format('Y').'-'.str_pad(
            (string) $this->sequences->nextNumber('SJB'),
            4,
            '0',
            STR_PAD_LEFT,
        );
    }
}
