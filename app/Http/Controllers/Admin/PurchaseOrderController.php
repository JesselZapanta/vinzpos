<?php

namespace App\Http\Controllers\Admin;

use App\Actions\GenerateDocumentNumber;
use App\Actions\StockLedger;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StorePurchaseOrderRequest;
use App\Http\Requests\Admin\UpdatePurchaseOrderRequest;
use App\Models\Product;
use App\Models\PurchaseOrder;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Response;

class PurchaseOrderController extends Controller
{
    public function __construct(
        public GenerateDocumentNumber $sequences,
        public StockLedger $stockLedger,
    ) {}

    public function index(): Response
    {
        return inertia('Admin/PurchaseOrder/Index');
    }

    public function getdata(Request $request): JsonResponse
    {
        $search = trim((string) $request->input('search', ''));
        $status = (string) $request->input('status', '');
        $statuses = ['draft', 'ordered', 'received', 'cancelled'];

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
            ->when(
                in_array($status, $statuses, true),
                fn ($query) => $query->where('status', $status),
            )
            ->orderBy('id', 'desc')
            ->paginate(10);

        $stats = [
            'total' => PurchaseOrder::count(),
            'draft' => PurchaseOrder::where('status', 'draft')->count(),
            'ordered' => PurchaseOrder::where('status', 'ordered')->count(),
            'received' => PurchaseOrder::where('status', 'received')->count(),
            'cancelled' => PurchaseOrder::where('status', 'cancelled')->count(),
        ];

        return response()->json([
            'orders' => $orders,
            'suppliers' => $suppliers,
            'products' => $products,
            'stats' => $stats,
        ]);
    }

    public function show(string $id): JsonResponse
    {
        $order = PurchaseOrder::with(['supplier:id,name', 'user:id,first_name,last_name', 'items.product:id,name,sku,selling_price'])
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

            $rawItems = is_array($data['items'] ?? null) ? $data['items'] : [];
            $items = array_values(array_filter($rawItems, 'is_array'));

            $productIds = collect($items)->pluck('product_id')->unique()->values()->all();

            foreach ($items as $item) {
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

    public function receive(string $id, Request $request): JsonResponse
    {
        $order = PurchaseOrder::with('items.product:id,name')->findOrFail($id);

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

        $data = $request->validate([
            'items' => ['required', 'array', 'min:1'],
            'items.*.purchase_order_item_id' => ['required', 'integer'],
            'items.*.selling_price' => ['required', 'numeric', 'min:0'],
        ]);

        $prices = [];

        foreach ($data['items'] as $priceRow) {
            if (! is_array($priceRow)) {
                continue;
            }

            $prices[(int) $priceRow['purchase_order_item_id']] = (float) $priceRow['selling_price'];
        }

        foreach ($order->items as $item) {
            if (! array_key_exists($item->id, $prices)) {
                throw ValidationException::withMessages([
                    'items' => 'A selling price is required for '.($item->product->name).'.',
                ]);
            }
        }

        /** @var User $user */
        $user = Auth::user();

        DB::transaction(function () use ($order, $user, $prices) {
            foreach ($order->items as $item) {
                $product = Product::query()->whereKey((int) $item->product_id)->firstOrFail();
                $sellingPrice = $prices[$item->id];

                $this->stockLedger->receive(
                    $product,
                    $item->quantity,
                    (float) $item->unit_cost,
                    $sellingPrice,
                    'purchase_order',
                    $order->id,
                    $user,
                    'Received via '.$order->po_number,
                );

                Product::where('id', $item->product_id)->update([
                    'cost_price' => $item->unit_cost,
                    'selling_price' => $sellingPrice,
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
