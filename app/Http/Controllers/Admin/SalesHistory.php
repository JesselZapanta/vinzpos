<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Sale;
use App\Models\StoreSetting;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Response;

class SalesHistory extends Controller
{
    public function index(): Response
    {
        return inertia('Admin/SalesHistory/Index');
    }

    public function getdata(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::in(['completed', 'voided'])],
            'date_from' => ['nullable', 'date'],
            'date_to' => ['nullable', 'date'],
            'cashier_id' => ['nullable', 'integer', 'exists:users,id'],
        ]);

        $search = trim((string) ($filters['search'] ?? ''));

        $base = Sale::query()
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query->where('invoice_number', 'like', "%{$search}%")
                        ->orWhereHas('customer', function ($query) use ($search) {
                            $query->where('first_name', 'like', "%{$search}%")
                                ->orWhere('last_name', 'like', "%{$search}%")
                                ->orWhere('tin', 'like', "%{$search}%");
                        })
                        ->orWhereHas('cashier', function ($query) use ($search) {
                            $query->where('first_name', 'like', "%{$search}%")
                                ->orWhere('last_name', 'like', "%{$search}%");
                        });
                });
            })
            ->when($filters['status'] ?? null, function ($query, string $status) {
                $query->where('status', $status);
            })
            ->when($filters['date_from'] ?? null, function ($query, string $dateFrom) {
                $query->whereDate('sold_at', '>=', $dateFrom);
            })
            ->when($filters['date_to'] ?? null, function ($query, string $dateTo) {
                $query->whereDate('sold_at', '<=', $dateTo);
            })
            ->when($filters['cashier_id'] ?? null, function ($query, int $cashierId) {
                $query->where('cashier_id', $cashierId);
            });

        $stats = [
            'total' => (clone $base)->count(),
            'completed' => (clone $base)->where('status', 'completed')->count(),
            'voided' => (clone $base)->where('status', 'voided')->count(),
            'revenue' => (float) (clone $base)->where('status', 'completed')->sum('total'),
        ];

        $sales = (clone $base)
            ->with([
                'cashier:id,first_name,last_name',
                'customer:id,first_name,last_name,tin',
            ])
            ->withCount('items')
            ->orderByDesc('sold_at')
            ->orderByDesc('id')
            ->paginate(10);

        $cashiers = User::query()
            ->whereHas('role', function ($query) {
                $query->where('slug', 'cashier');
            })
            ->orderBy('first_name')
            ->get(['id', 'first_name', 'last_name']);

        return response()->json([
            'sales' => $sales,
            'cashiers' => $cashiers,
            'stats' => $stats,
        ]);
    }

    public function show(string $id): JsonResponse
    {
        $sale = Sale::query()
            ->with([
                'items',
                'customer',
                'cashier:id,first_name,last_name',
                'payments',
            ])
            ->findOrFail($id);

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

        return response()->json([
            'sale' => $sale,
            'store' => $store,
        ]);
    }
}
