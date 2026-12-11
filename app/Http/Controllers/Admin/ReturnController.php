<?php

namespace App\Http\Controllers\Admin;

use App\Actions\CreateReturn;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreReturnRequest;
use App\Models\ReturnItem;
use App\Models\Sale;
use App\Models\SaleReturn;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Response;

class ReturnController extends Controller
{
    public function __construct(public CreateReturn $createReturn) {}

    public function index(): Response
    {
        return inertia('Admin/Returns/Index');
    }

    public function getdata(Request $request): JsonResponse
    {
        $search = trim($request->input('search'));

        $returns = SaleReturn::query()
            ->with([
                'sale:id,invoice_number,customer_id',
                'sale.customer:id,first_name,last_name,tin',
                'user:id,first_name,last_name',
            ])
            ->withCount('items')
            ->when($search, function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query->where('return_number', 'like', "%{$search}%")
                        ->orWhereHas('sale', function ($query) use ($search) {
                            $query->where('invoice_number', 'like', "%{$search}%")
                                ->orWhereHas('customer', function ($query) use ($search) {
                                    $query->where('first_name', 'like', "%{$search}%")
                                        ->orWhere('last_name', 'like', "%{$search}%")
                                        ->orWhere('tin', 'like', "%{$search}%");
                                });
                        });
                });
            })
            ->orderBy('id', 'desc')
            ->paginate(10);

        $stats = [
            'total' => SaleReturn::count(),
            'refunded' => (float) SaleReturn::sum('total_refund'),
            'items' => (int) ReturnItem::sum('quantity'),
            'this_month' => SaleReturn::where('returned_at', '>=', now()->startOfMonth())->count(),
        ];

        return response()->json([
            'returns' => $returns,
            'stats' => $stats,
        ]);
    }

    public function sales(): JsonResponse
    {
        $sales = Sale::query()
            ->with('customer:id,first_name,last_name,tin')
            ->where('status', 'completed')
            ->orderBy('id', 'desc')
            ->get(['id', 'invoice_number', 'customer_id', 'total', 'sold_at']);

        return response()->json(['sales' => $sales]);
    }

    public function sale(string $id): JsonResponse
    {
        $sale = Sale::query()
            ->with([
                'customer:id,first_name,last_name,tin',
                'cashier:id,first_name,last_name',
                'items',
            ])
            ->where('status', 'completed')
            ->findOrFail($id);

        $returnedQuantities = ReturnItem::query()
            ->whereIn('sale_item_id', $sale->items->pluck('id'))
            ->get(['sale_item_id', 'quantity'])
            ->groupBy('sale_item_id')
            ->map(fn ($rows) => $rows->sum('quantity'));

        $data = $sale->toArray();
        $data['items'] = $sale->items->map(function ($item) use ($returnedQuantities) {
            $quantityReturned = (int) $returnedQuantities->get($item->id, 0);

            return [
                'id' => $item->id,
                'product_name' => $item->product_name,
                'sku' => $item->sku,
                'quantity' => $item->quantity,
                'unit_price' => $item->unit_price,
                'line_total' => $item->line_total,
                'returned_quantity' => $quantityReturned,
                'remaining_quantity' => max($item->quantity - $quantityReturned, 0),
            ];
        });

        return response()->json(['sale' => $data]);
    }

    public function show(string $id): JsonResponse
    {
        $return = SaleReturn::query()
            ->with([
                'sale:id,invoice_number,status,total,sold_at,customer_id,cashier_id',
                'sale.customer:id,first_name,last_name,tin',
                'sale.cashier:id,first_name,last_name',
                'user:id,first_name,last_name',
                'items.saleItem:id,product_name,sku,quantity,unit_price',
            ])
            ->findOrFail($id);

        return response()->json(['return' => $return]);
    }

    public function store(StoreReturnRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $return = $this->createReturn->handle($request->validated(), $user);

        return response()->json([
            'message' => 'Return created successfully',
            'return' => $return,
        ], 201);
    }
}
