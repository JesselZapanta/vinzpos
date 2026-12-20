<?php

namespace App\Http\Controllers\Technician;

use App\Http\Controllers\Controller;
use App\Models\ServiceJob;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Response;

class AllJobsController extends Controller
{
    public function index(): Response
    {
        return inertia('Technician/AllJobs/Index');
    }

    public function getdata(Request $request): JsonResponse
    {
        $search = trim((string) $request->input('search', ''));
        $status = (string) $request->input('status', '');

        $jobs = ServiceJob::query()
            ->with([
                'customer:id,first_name,last_name,tin,contact',
                'serviceType:id,name',
                'activeAssignments.technician:id,first_name,last_name',
            ])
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
            ->orderBy('id', 'desc')
            ->paginate(10);

        $stats = [
            'total' => ServiceJob::count(),
            'scheduled' => ServiceJob::where('status', 'scheduled')->count(),
            'in_progress' => ServiceJob::where('status', 'in_progress')->count(),
            'completed' => ServiceJob::where('status', 'completed')->count(),
        ];

        return response()->json([
            'jobs' => $jobs,
            'stats' => $stats,
        ]);
    }
}
