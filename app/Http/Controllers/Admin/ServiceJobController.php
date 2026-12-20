<?php

namespace App\Http\Controllers\Admin;

use App\Actions\AssignServiceJob;
use App\Actions\GenerateDocumentNumber;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\AssignServiceJobRequest;
use App\Http\Requests\Admin\StoreServiceJobRequest;
use App\Http\Requests\Admin\UpdateServiceJobRequest;
use App\Models\Customer;
use App\Models\ServiceJob;
use App\Models\ServiceType;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Response;

class ServiceJobController extends Controller
{
    public function __construct(
        public GenerateDocumentNumber $sequences,
        public AssignServiceJob $assignServiceJob,
    ) {}

    public function index(): Response
    {
        return inertia('Admin/ServiceJob/Index');
    }

    public function getdata(Request $request): JsonResponse
    {
        $search = trim((string) $request->input('search', ''));
        $status = (string) $request->input('status', '');
        $technician = (string) $request->input('technician', '');

        $jobs = ServiceJob::query()
            ->with([
                'customer:id,first_name,last_name,tin,contact',
                'serviceType:id,name',
                'creator:id,first_name,last_name',
                'activeAssignments.technician:id,first_name,last_name',
            ])
            ->withCount('assignments')
            ->when($search, function ($query) use ($search): void {
                $query->where(function ($query) use ($search): void {
                    $query->where('job_number', 'like', "%{$search}%")
                        ->orWhere('title', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%")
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
                in_array($status, ServiceJob::STATUSES, true),
                fn ($query) => $query->where('status', $status),
            )
            ->when(
                $technician === 'unassigned',
                fn ($query) => $query->whereDoesntHave('activeAssignments'),
            )
            ->when(
                ctype_digit($technician) && (int) $technician > 0,
                fn ($query) => $query->whereHas(
                    'activeAssignments',
                    fn ($query) => $query->where('technician_id', (int) $technician),
                ),
            )
            ->orderBy('id', 'desc')
            ->paginate(10);

        $stats = [
            'total' => ServiceJob::count(),
            'pending' => ServiceJob::where('status', 'pending')->count(),
            'scheduled' => ServiceJob::where('status', 'scheduled')->count(),
            'in_progress' => ServiceJob::where('status', 'in_progress')->count(),
            'completed' => ServiceJob::where('status', 'completed')->count(),
            'cancelled' => ServiceJob::where('status', 'cancelled')->count(),
            'unassigned' => ServiceJob::whereDoesntHave('activeAssignments')->count(),
        ];

        $serviceTypes = ServiceType::query()
            ->where('status', true)
            ->orderBy('name')
            ->get(['id', 'name']);

        $technicians = User::query()
            ->where('status', true)
            ->whereHas('role', fn ($query) => $query->where('slug', 'technician'))
            ->orderBy('first_name')
            ->orderBy('last_name')
            ->get(['id', 'first_name', 'last_name']);

        return response()->json([
            'jobs' => $jobs,
            'service_types' => $serviceTypes,
            'technicians' => $technicians,
            'stats' => $stats,
        ]);
    }

    public function show(string $id): JsonResponse
    {
        return response()->json([
            'job' => $this->jobQuery()->findOrFail($id),
        ]);
    }

    public function store(StoreServiceJobRequest $request): JsonResponse
    {
        $data = $request->validated();

        /** @var User $user */
        $user = Auth::user();

        $job = DB::transaction(function () use ($data, $user): ServiceJob {
            $customer = Customer::create($this->normalizeCustomer($data['customer']));

            $job = ServiceJob::create([
                'job_number' => $this->jobNumber(),
                'customer_id' => $customer->id,
                'service_type_id' => $data['service_type_id'],
                'title' => $data['title'],
                'description' => $data['description'] ?? null,
                'priority' => $data['priority'],
                'status' => 'pending',
                'scheduled_at' => $data['scheduled_at'] ?? null,
                'created_by' => $user->id,
            ]);

            $technicianIds = $this->normalizeTechnicianIds($data['technician_ids'] ?? []);

            foreach ($technicianIds as $technicianId) {
                $technician = $this->findTechnician($technicianId, 'technician_ids');

                $this->assignServiceJob->handle(
                    $job,
                    $technician,
                    $user,
                    $data['assignment_notes'] ?? null,
                );
            }

            return $job->refresh();
        });

        return response()->json([
            'message' => 'Service job created successfully',
            'job' => $this->jobQuery()->findOrFail($job->id),
        ], 201);
    }

    public function update(string $id, UpdateServiceJobRequest $request): JsonResponse
    {
        $job = ServiceJob::findOrFail($id);
        $data = $request->validated();

        DB::transaction(function () use ($job, $data): void {
            $job->update([
                'customer_id' => $this->resolveUpdatedCustomerId($job, $data['customer']),
                'service_type_id' => $data['service_type_id'],
                'title' => $data['title'],
                'description' => $data['description'] ?? null,
                'priority' => $data['priority'],
                'status' => $data['status'],
                'scheduled_at' => $data['scheduled_at'] ?? null,
            ]);
        });

        return response()->json([
            'message' => 'Service job updated successfully',
            'job' => $this->jobQuery()->findOrFail($job->id),
        ]);
    }

    public function delete(string $id): JsonResponse
    {
        $job = ServiceJob::findOrFail($id);

        if (! in_array($job->status, ['pending', 'cancelled'], true)) {
            return response()->json([
                'message' => 'Only pending or cancelled service jobs can be deleted.',
            ], 400);
        }

        $job->delete();

        return response()->json([
            'message' => 'Service job deleted successfully',
        ]);
    }

    public function assign(string $id, AssignServiceJobRequest $request): JsonResponse
    {
        $job = ServiceJob::with('activeAssignments')->findOrFail($id);

        if (in_array($job->status, ['completed', 'cancelled'], true)) {
            return response()->json([
                'message' => 'Completed or cancelled service jobs cannot be reassigned.',
            ], 400);
        }

        $data = $request->validated();
        $technicianIds = $this->normalizeTechnicianIds($data['technician_ids']);
        $technicians = array_map(
            fn (int $technicianId): User => $this->findTechnician($technicianId, 'technician_ids'),
            $technicianIds,
        );

        $currentIds = $job->activeAssignments
            ->pluck('technician_id')
            ->map(fn ($id) => (int) $id)
            ->sort()
            ->values()
            ->all();
        $selectedIds = collect($technicians)
            ->pluck('id')
            ->map(fn ($id) => (int) $id)
            ->sort()
            ->values()
            ->all();

        if ($currentIds === $selectedIds) {
            return response()->json([
                'message' => 'The selected technicians are already assigned to this job.',
            ], 400);
        }

        /** @var User $user */
        $user = Auth::user();
        $reassigning = count($currentIds) > 0;

        $this->assignServiceJob->replace(
            $job,
            $technicians,
            $user,
            $data['notes'] ?? null,
        );

        $count = count($technicians);
        $message = match (true) {
            $reassigning && $count === 1 => 'Technician reassigned successfully',
            $reassigning => 'Technicians reassigned successfully',
            $count === 1 => 'Technician assigned successfully',
            default => 'Technicians assigned successfully',
        };

        return response()->json([
            'message' => $message,
            'job' => $this->jobQuery()->findOrFail($job->id),
        ]);
    }

    public function cancel(string $id): JsonResponse
    {
        $job = ServiceJob::findOrFail($id);

        if ($job->status === 'cancelled') {
            return response()->json([
                'message' => 'This service job is already cancelled.',
            ], 400);
        }

        if ($job->status === 'completed') {
            return response()->json([
                'message' => 'A completed service job cannot be cancelled.',
            ], 400);
        }

        $job->update(['status' => 'cancelled']);

        return response()->json([
            'message' => 'Service job cancelled',
            'job' => $this->jobQuery()->findOrFail($job->id),
        ]);
    }

    /**
     * @return Builder<ServiceJob>
     */
    private function jobQuery(): Builder
    {
        return ServiceJob::query()->with([
            'customer:id,first_name,last_name,tin,contact',
            'serviceType:id,name',
            'creator:id,first_name,last_name',
            'activeAssignments.technician:id,first_name,last_name',
            'assignments.technician:id,first_name,last_name',
            'assignments.assignedByUser:id,first_name,last_name',
            'items.product:id,name,sku,unit,selling_price',
            'items.creator:id,first_name,last_name',
        ]);
    }

    /**
     * @param  array{first_name: string, last_name: string, tin?: string|null, contact?: string|null}  $customer
     * @return array{first_name: string, last_name: string, tin: string|null, contact: string|null}
     */
    private function normalizeCustomer(array $customer): array
    {
        return [
            'first_name' => trim((string) $customer['first_name']),
            'last_name' => trim((string) $customer['last_name']),
            'tin' => filled($customer['tin'] ?? null)
                ? trim((string) $customer['tin'])
                : null,
            'contact' => filled($customer['contact'] ?? null)
                ? trim((string) $customer['contact'])
                : null,
        ];
    }

    /**
     * @param  array{first_name: string, last_name: string, tin?: string|null, contact?: string|null}  $customer
     */
    private function resolveUpdatedCustomerId(ServiceJob $job, array $customer): int
    {
        $normalized = $this->normalizeCustomer($customer);
        $current = $job->customer;

        if (
            $current
            && $current->first_name === $normalized['first_name']
            && $current->last_name === $normalized['last_name']
            && $current->tin === $normalized['tin']
            && $current->contact === $normalized['contact']
        ) {
            return $current->id;
        }

        return Customer::create($normalized)->id;
    }

    /**
     * @param  iterable<int|string>  $technicianIds
     * @return list<int>
     */
    private function normalizeTechnicianIds(iterable $technicianIds): array
    {
        $normalized = [];

        foreach ($technicianIds as $technicianId) {
            $normalized[] = (int) $technicianId;
        }

        return array_values(array_unique($normalized));
    }

    private function findTechnician(int $technicianId, string $errorKey = 'technician_id'): User
    {
        $technician = User::query()
            ->whereKey($technicianId)
            ->where('status', true)
            ->whereHas('role', fn ($query) => $query->where('slug', 'technician'))
            ->first();

        if (! $technician) {
            throw ValidationException::withMessages([
                $errorKey => 'Choose an active technician account.',
            ]);
        }

        return $technician;
    }

    private function jobNumber(): string
    {
        return 'SJ-'.now()->format('Y').'-'.str_pad((string) $this->sequences->nextNumber('SJ'), 4, '0', STR_PAD_LEFT);
    }
}
