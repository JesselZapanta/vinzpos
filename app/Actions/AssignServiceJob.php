<?php

namespace App\Actions;

use App\Models\ServiceJob;
use App\Models\ServiceJobAssignment;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class AssignServiceJob
{
    public function handle(
        ServiceJob $job,
        User $technician,
        User $assignedBy,
        ?string $notes = null,
    ): ServiceJobAssignment {
        return DB::transaction(function () use ($job, $technician, $assignedBy, $notes): ServiceJobAssignment {
            $assignment = $job->assignments()->create([
                'technician_id' => $technician->id,
                'assigned_by' => $assignedBy->id,
                'assigned_at' => now(),
                'notes' => $notes,
            ]);

            if ($job->status === 'pending') {
                $job->update(['status' => 'scheduled']);
            }

            return $assignment;
        });
    }

    /**
     * Atomically assign an unassigned job to the technician taking it.
     */
    public function take(ServiceJob $job, User $technician): ?ServiceJobAssignment
    {
        return DB::transaction(function () use ($job, $technician): ?ServiceJobAssignment {
            $lockedJob = ServiceJob::query()
                ->whereKey($job->getKey())
                ->lockForUpdate()
                ->firstOrFail();

            if (in_array($lockedJob->status, ['completed', 'cancelled'], true)) {
                return null;
            }

            if ($lockedJob->activeAssignments()->exists()) {
                return null;
            }

            $assignment = $lockedJob->assignments()->create([
                'technician_id' => $technician->id,
                'assigned_by' => $technician->id,
                'assigned_at' => now(),
                'notes' => null,
            ]);

            if ($lockedJob->status === 'pending') {
                $lockedJob->update(['status' => 'scheduled']);
            }

            return $assignment;
        });
    }

    /**
     * Release current active assignments and assign the selected technicians.
     *
     * @param  list<User>  $technicians
     */
    public function replace(
        ServiceJob $job,
        array $technicians,
        User $assignedBy,
        ?string $notes = null,
    ): void {
        DB::transaction(function () use ($job, $technicians, $assignedBy, $notes): void {
            ServiceJobAssignment::query()
                ->where('service_job_id', $job->id)
                ->whereNull('released_at')
                ->update(['released_at' => now()]);

            foreach ($technicians as $technician) {
                $job->assignments()->create([
                    'technician_id' => $technician->id,
                    'assigned_by' => $assignedBy->id,
                    'assigned_at' => now(),
                    'notes' => $notes,
                ]);
            }

            if ($job->status === 'pending' && $technicians !== []) {
                $job->update(['status' => 'scheduled']);
            }
        });
    }
}
