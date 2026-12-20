<?php

namespace App\Http\Controllers\Technician;

use App\Http\Controllers\Controller;
use App\Models\ServiceJob;
use Illuminate\Support\Facades\Auth;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $technicianId = (int) Auth::id();
        $now = now();

        $stats = [
            'assigned' => ServiceJob::query()
                ->assignedTo($technicianId)
                ->whereIn('status', ServiceJob::OPEN_STATUSES)
                ->count(),
            'scheduled_today' => ServiceJob::query()
                ->assignedTo($technicianId)
                ->whereBetween('scheduled_at', [
                    $now->copy()->startOfDay(),
                    $now->copy()->endOfDay(),
                ])
                ->whereIn('status', ServiceJob::OPEN_STATUSES)
                ->count(),
            'in_progress' => ServiceJob::query()
                ->assignedTo($technicianId)
                ->where('status', 'in_progress')
                ->count(),
            'completed_this_month' => ServiceJob::query()
                ->assignedTo($technicianId)
                ->where('status', 'completed')
                ->whereBetween('updated_at', [
                    $now->copy()->startOfMonth(),
                    $now->copy()->endOfMonth(),
                ])
                ->count(),
        ];

        $relations = [
            'customer:id,first_name,last_name,tin,contact',
            'serviceType:id,name',
            'latestAssignment.technician:id,first_name,last_name',
        ];

        $jobs = ServiceJob::query()
            ->assignedTo($technicianId)
            ->with($relations)
            ->whereIn('status', ServiceJob::OPEN_STATUSES)
            ->orderByRaw('scheduled_at IS NULL')
            ->orderBy('scheduled_at')
            ->orderBy('id', 'desc')
            ->limit(5)
            ->get();

        $todaySchedule = ServiceJob::query()
            ->assignedTo($technicianId)
            ->with($relations)
            ->whereBetween('scheduled_at', [
                $now->copy()->startOfDay(),
                $now->copy()->endOfDay(),
            ])
            ->where('status', '!=', 'cancelled')
            ->orderBy('scheduled_at')
            ->get();

        return inertia('Technician/dashboard', [
            'stats' => $stats,
            'jobs' => $jobs,
            'todaySchedule' => $todaySchedule,
        ]);
    }
}
