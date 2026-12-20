<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreServiceTypeRequest;
use App\Http\Requests\Admin\UpdateServiceTypeRequest;
use App\Models\ServiceJob;
use App\Models\ServiceType;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Response;

class ServiceTypeController extends Controller
{
    public function index(): Response
    {
        return inertia('Admin/Service/Index');
    }

    public function getdata(Request $request): JsonResponse
    {
        $search = trim((string) $request->input('search', ''));
        $status = $request->input('status');

        $services = ServiceType::query()
            ->withCount('serviceJobs')
            ->when($search, function ($query) use ($search): void {
                $query->where('name', 'like', "%{$search}%");
            })
            ->when(
                $status !== null && $status !== '',
                fn ($query) => $query->where(
                    'status',
                    filter_var($status, FILTER_VALIDATE_BOOLEAN),
                ),
            )
            ->orderBy('name')
            ->paginate(10);

        $stats = [
            'total' => ServiceType::count(),
            'active' => ServiceType::where('status', true)->count(),
            'inactive' => ServiceType::where('status', false)->count(),
            'jobs' => ServiceJob::count(),
        ];

        return response()->json([
            'services' => $services,
            'stats' => $stats,
        ]);
    }

    public function store(StoreServiceTypeRequest $request): JsonResponse
    {
        $service = ServiceType::create($request->validated());

        return response()->json([
            'message' => 'Service created successfully',
            'service' => $service,
        ], 201);
    }

    public function update(string $id, UpdateServiceTypeRequest $request): JsonResponse
    {
        $service = ServiceType::findOrFail($id);
        $service->update($request->validated());

        return response()->json([
            'message' => 'Service updated successfully',
            'service' => $service,
        ]);
    }

    public function delete(string $id): JsonResponse
    {
        $service = ServiceType::findOrFail($id);

        if ($service->serviceJobs()->exists()) {
            return response()->json([
                'message' => 'Cannot delete service. There are service jobs using this service type.',
            ], 400);
        }

        $service->delete();

        return response()->json([
            'message' => 'Service deleted successfully',
        ]);
    }
}
