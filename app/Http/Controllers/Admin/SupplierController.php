<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreSupplierRequest;
use App\Http\Requests\Admin\UpdateSupplierRequest;
use App\Models\PurchaseOrder;
use App\Models\Supplier;
use Illuminate\Http\Request;

class SupplierController extends Controller
{
    public function index()
    {
        return inertia('Admin/Supplier/Index');
    }

    public function getdata(Request $request)
    {
        $search = trim((string) $request->input('search', ''));
        $status = $request->input('status');

        $suppliers = Supplier::query()
            ->withCount('purchaseOrders')
            ->when($search, function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query->where('name', 'like', "%{$search}%")
                        ->orWhere('contact_first_name', 'like', "%{$search}%")
                        ->orWhere('contact_last_name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%");
                });
            })
            ->when(
                $status !== null && $status !== '',
                fn ($query) => $query->where(
                    'status',
                    filter_var($status, FILTER_VALIDATE_BOOLEAN),
                ),
            )
            ->orderBy('id', 'desc')
            ->paginate(10);

        $stats = [
            'total' => Supplier::count(),
            'active' => Supplier::where('status', true)->count(),
            'inactive' => Supplier::where('status', false)->count(),
            'orders' => PurchaseOrder::count(),
        ];

        return response()->json([
            'suppliers' => $suppliers,
            'stats' => $stats,
        ]);
    }

    public function store(StoreSupplierRequest $request)
    {

        $supplier = Supplier::create($request->validated());

        return response()->json([
            'message' => 'Supplier created successfully',
            'supplier' => $supplier,
        ], 201);
    }

    public function update(string $id, UpdateSupplierRequest $request)
    {
        $supplier = Supplier::findOrFail($id);

        $data = $request->validated();

        $supplier->update($data);

        return response()->json([
            'message' => 'Supplier updated successfully',
            'supplier' => $supplier,
        ]);
    }

    public function delete(string $id)
    {
        $supplier = Supplier::findOrFail($id);

        if ($supplier->purchaseOrders()->exists()) {
            return response()->json([
                'message' => 'Cannot delete supplier. There are purchase orders associated with this supplier.',
            ], 400);
        }

        $supplier->delete();

        return response()->json([
            'message' => 'Supplier deleted successfully',
        ]);
    }
}
