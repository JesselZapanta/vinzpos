<?php

namespace App\Http\Controllers\Technician;

use App\Actions\AssignServiceJob;
use App\Http\Controllers\Controller;
use App\Http\Requests\Technician\UpdateJobNotesRequest;
use App\Http\Requests\Technician\UpdateJobStatusRequest;
use App\Models\ServiceJob;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Response;

class JobsController extends Controller
{
    public function __construct(public AssignServiceJob $assignServiceJob) {}

    public function index(): Response
    {
        return inertia('Technician/Jobs/Index');
    }

    public function getdata(Request $request): JsonResponse
    {
        $technicianId = (int) Auth::id();
        $search = trim((string) $request->input('search', ''));
        $status = (string) $request->input('status', '');

        $jobs = $this->assignedJobs($technicianId)
            ->when($search, function ($query) use ($search): void {
                $query->where(function ($query) use ($search): void {
                    $query->where('job_number', 'like', "%{$search}%")
                        ->orWhere('title', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%")
                        ->orWhereHas('customer', function ($query) use ($search): void {
                            $query->where('first_name', 'like', "%{$search}%")
                                ->orWhere('last_name', 'like', "%{$search}%");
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
            ->orderBy('id', 'desc')
            ->paginate(10);

        return response()->json([
            'jobs' => $jobs,
            'stats' => $this->stats($technicianId),
        ]);
    }

    public function detail(string $id): Response
    {
        return inertia('Technician/Jobs/Show', $this->jobForTechnician($id, (int) Auth::id()));
    }

    public function show(string $id): JsonResponse
    {
        return response()->json($this->jobForTechnician($id, (int) Auth::id()));
    }

    public function take(string $id): JsonResponse
    {
        $job = ServiceJob::query()->findOrFail($id);

        if (in_array($job->status, ['completed', 'cancelled'], true)) {
            return response()->json([
                'message' => 'Completed or cancelled service jobs cannot be taken.',
            ], 400);
        }

        /** @var User $user */
        $user = Auth::user();

        if ($job->isCurrentlyAssignedTo((int) $user->id)) {
            return response()->json([
                'message' => 'You are already assigned to this job.',
            ]);
        }

        $assignment = $this->assignServiceJob->take($job, $user);

        if (! $assignment) {
            return response()->json([
                'message' => 'This job has already been taken by another technician.',
            ], 409);
        }

        return response()->json([
            'message' => 'Job taken successfully',
            'job' => $this->editableJobs((int) $user->id)->findOrFail($job->id),
        ]);
    }

    public function updateStatus(string $id, UpdateJobStatusRequest $request): JsonResponse
    {
        $technicianId = (int) Auth::id();
        $job = $this->editableJobs($technicianId)->findOrFail($id);

        if (in_array($job->status, ['completed', 'cancelled'], true)) {
            return response()->json([
                'message' => 'Completed or cancelled service jobs cannot be updated.',
            ], 400);
        }

        $job->update([
            'status' => $request->validated('status'),
        ]);

        return response()->json([
            'message' => 'Job status updated successfully',
            'job' => $this->editableJobs($technicianId)->findOrFail($job->id),
        ]);
    }

    public function updateNotes(string $id, UpdateJobNotesRequest $request): JsonResponse
    {
        $technicianId = (int) Auth::id();
        $job = $this->editableJobs($technicianId)->findOrFail($id);
        $notes = $request->validated('notes');

        $job->update([
            'notes' => is_string($notes) && trim($notes) !== ''
                ? trim($notes)
                : null,
        ]);

        return response()->json([
            'message' => 'Job notes saved successfully',
            'job' => $this->editableJobs($technicianId)->findOrFail($job->id),
        ]);
    }

    /**
     * @return array{job: ServiceJob, can_update: bool, is_unassigned: bool, can_take: bool}
     */
    private function jobForTechnician(string $id, int $technicianId): array
    {
        $job = ServiceJob::query()
            ->with([
                'customer:id,first_name,last_name,tin,contact',
                'serviceType:id,name',
                'activeAssignments.technician:id,first_name,last_name',
                'latestAssignment.technician:id,first_name,last_name',
                'latestAssignment.assignedByUser:id,first_name,last_name',
                'assignments.technician:id,first_name,last_name',
                'assignments.assignedByUser:id,first_name,last_name',
                'items.product:id,name,sku,unit,selling_price',
            ])
            ->findOrFail($id);

        $isUnassigned = $job->activeAssignments->isEmpty();
        $isAssignedToTechnician = $job->activeAssignments->contains(
            fn ($assignment): bool => (int) $assignment->technician_id === $technicianId,
        );

        return [
            'job' => $job,
            'can_update' => $isAssignedToTechnician || $isUnassigned,
            'is_unassigned' => $isUnassigned,
            'can_take' => $isUnassigned && ! in_array($job->status, ['completed', 'cancelled'], true),
        ];
    }

    /**
     * @return Builder<ServiceJob>
     */
    private function editableJobs(int $technicianId): Builder
    {
        return ServiceJob::query()
            ->editableBy($technicianId)
            ->with([
                'customer:id,first_name,last_name,tin,contact',
                'serviceType:id,name',
                'activeAssignments.technician:id,first_name,last_name',
                'latestAssignment.technician:id,first_name,last_name',
                'latestAssignment.assignedByUser:id,first_name,last_name',
                'assignments.technician:id,first_name,last_name',
                'assignments.assignedByUser:id,first_name,last_name',
            ]);
    }

    /**
     * @return Builder<ServiceJob>
     */
    private function assignedJobs(int $technicianId): Builder
    {
        return ServiceJob::query()
            ->assignedTo($technicianId)
            ->with([
                'customer:id,first_name,last_name,tin,contact',
                'serviceType:id,name',
                'latestAssignment.technician:id,first_name,last_name',
                'latestAssignment.assignedByUser:id,first_name,last_name',
                'assignments.technician:id,first_name,last_name',
                'assignments.assignedByUser:id,first_name,last_name',
            ]);
    }

    /**
     * @return array{assigned: int, scheduled_today: int, in_progress: int, completed_this_month: int}
     */
    private function stats(int $technicianId): array
    {
        $now = now();
        $base = fn (): Builder => ServiceJob::query()->assignedTo($technicianId);

        return [
            'assigned' => $base()->whereIn('status', ServiceJob::OPEN_STATUSES)->count(),
            'scheduled_today' => $base()
                ->whereBetween('scheduled_at', [
                    $now->copy()->startOfDay(),
                    $now->copy()->endOfDay(),
                ])
                ->whereIn('status', ServiceJob::OPEN_STATUSES)
                ->count(),
            'in_progress' => $base()->where('status', 'in_progress')->count(),
            'completed_this_month' => $base()
                ->where('status', 'completed')
                ->whereBetween('updated_at', [
                    $now->copy()->startOfMonth(),
                    $now->copy()->endOfMonth(),
                ])
                ->count(),
        ];
    }
}
