<?php

namespace App\Http\Controllers\Admin;

use App\Actions\GenerateDocumentNumber;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StorePurchaseOrderRequest;
use App\Http\Requests\Admin\UpdatePurchaseOrderRequest;
use App\Models\Product;
use App\Models\PurchaseOrder;
use App\Models\StockMovement;
use App\Models\Supplier;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class PurchaseOrderController extends Controller
{
    public function __construct(public GenerateDocumentNumber $sequences) {}

    public function index()
    {
        return inertia('Admin/PurchaseOrder/Index');
    }

    public function getdata(Request $request): JsonResponse
    {
        $search = trim($request->input('search'));

        $suppliers = Supplier::where('status', true)->orderBy('name')->get(['id', 'name']);
        $products = Product::where('status', true)->orderBy('name')->get(['id', 'name', 'sku', 'cost_price']);

        $orders = PurchaseOrder::query()
            ->with(['supplier:id,name', 'user:id,first_name,last_name', 'items'])
            ->when($search, function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query->where('po_number', 'like', "%{$search}%")
                        ->orWhereHas('supplier', function ($query) use ($search) {
                            $query->where('name', 'like', "%{$search}%");
                        });
                });
            })
            ->orderBy('id', 'desc')
            ->paginate(10);

        return response()->json([
            'orders' => $orders,
            'suppliers' => $suppliers,
            'products' => $products,
        ]);
    }

    public function show(string $id): JsonResponse
    {
        $order = PurchaseOrder::with(['supplier:id,name', 'user:id,first_name,last_name', 'items.product:id,name,sku'])
            ->findOrFail($id);

        return response()->json(['order' => $order]);
    }

    public function store(StorePurchaseOrderRequest $request): JsonResponse
    {
        $data = $request->validated();

        $order = DB::transaction(function () use ($data) {
            $order = PurchaseOrder::create([
                'po_number' => $this->poNumber(),
                'supplier_id' => $data['supplier_id'],
                'user_id' => Auth::id(),
                'notes' => $data['notes'] ?? null,
            ]);

            foreach ($data['items'] as $item) {
                $order->items()->create($item);
            }

            return $order;
        });

        return response()->json([
            'message' => 'Purchase order created successfully',
            'order' => $order->refresh()->load(['supplier:id,name', 'items.product:id,name,sku']),
        ], 201);
    }

    public function update(string $id, UpdatePurchaseOrderRequest $request): JsonResponse
    {
        $order = PurchaseOrder::findOrFail($id);

        if ($order->status !== 'draft') {
            return response()->json([
                'message' => 'Only draft purchase orders can be edited.',
            ], 400);
        }

        $data = $request->validated();

        DB::transaction(function () use ($order, $data) {
            $order->update([
                'supplier_id' => $data['supplier_id'],
                'notes' => $data['notes'] ?? null,
            ]);

            $productIds = collect($data['items'])->pluck('product_id')->unique()->values()->all();

            foreach ($data['items'] as $item) {
                $order->items()->updateOrCreate(
                    ['product_id' => $item['product_id']],
                    ['quantity' => $item['quantity'], 'unit_cost' => $item['unit_cost']],
                );
            }

            $order->items()->whereNotIn('product_id', $productIds)->delete();
        });

        return response()->json([
            'message' => 'Purchase order updated successfully',
            'order' => $order->load(['supplier:id,name', 'items.product:id,name,sku']),
        ]);
    }

    public function delete(string $id): JsonResponse
    {
        $order = PurchaseOrder::findOrFail($id);

        if ($order->status !== 'draft') {
            return response()->json([
                'message' => 'Only draft purchase orders can be deleted.',
            ], 400);
        }

        $order->delete();

        return response()->json([
            'message' => 'Purchase order deleted successfully',
        ]);
    }

    public function order(string $id): JsonResponse
    {
        $order = PurchaseOrder::findOrFail($id);

        if ($order->status !== 'draft') {
            return response()->json([
                'message' => 'Only draft purchase orders can be marked as ordered.',
            ], 400);
        }

        $order->update([
            'status' => 'ordered',
            'ordered_at' => now(),
        ]);

        return response()->json([
            'message' => 'Purchase order marked as ordered',
            'order' => $order,
        ]);
    }

    public function receive(string $id): JsonResponse
    {
        $order = PurchaseOrder::findOrFail($id);

        if ($order->status === 'received') {
            return response()->json([
                'message' => 'This purchase order has already been received.',
            ], 400);
        }

        if ($order->status === 'cancelled') {
            return response()->json([
                'message' => 'A cancelled purchase order cannot be received.',
            ], 400);
        }

        DB::transaction(function () use ($order) {
            foreach ($order->items as $item) {
                StockMovement::create([
                    'product_id' => $item->product_id,
                    'user_id' => Auth::id(),
                    'type' => 'purchase_receipt',
                    'quantity' => $item->quantity,
                    'unit_cost' => $item->unit_cost,
                    'reference_type' => 'purchase_order',
                    'reference_id' => $order->id,
                    'notes' => 'Received via '.$order->po_number,
                ]);

                Product::where('id', $item->product_id)->update([
                    'cost_price' => $item->unit_cost,
                ]);
            }

            $order->update([
                'status' => 'received',
                'ordered_at' => $order->ordered_at ?? now(),
                'received_at' => now(),
            ]);
        });

        return response()->json([
            'message' => 'Purchase order received. Stock has been updated.',
            'order' => $order,
        ]);
    }

    public function cancel(string $id): JsonResponse
    {
        $order = PurchaseOrder::findOrFail($id);

        if ($order->status === 'received') {
            return response()->json([
                'message' => 'A received purchase order cannot be cancelled.',
            ], 400);
        }

        $order->update(['status' => 'cancelled']);

        return response()->json([
            'message' => 'Purchase order cancelled',
            'order' => $order,
        ]);
    }

    private function poNumber(): string
    {
        return 'PO-'.now()->format('Y').'-'.str_pad((string) $this->sequences->nextNumber('PO'), 4, '0', STR_PAD_LEFT);
    }
}
