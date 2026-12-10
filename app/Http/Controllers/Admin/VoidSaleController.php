<?php

namespace App\Http\Controllers\Admin;

use App\Actions\StockLedger;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreVoidSaleRequest;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Response;

class VoidSaleController extends Controller
{
    public function __construct(public StockLedger $stockLedger) {}

    public function index(): Response
    {
        return inertia('Admin/VoidSales/Index');
    }

    public function getdata(Request $request): JsonResponse
    {
        $search = trim($request->input('search'));

        $sales = Sale::query()
            ->where('status', 'voided')
            ->with([
                'cashier:id,first_name,last_name',
                'customer:id,first_name,last_name,tin',
            ])
            ->withCount('items')
            ->withCount('returns')
            ->when($search, function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query->where('invoice_number', 'like', "%{$search}%")
                        ->orWhereHas('customer', function ($query) use ($search) {
                            $query->where('first_name', 'like', "%{$search}%")
                                ->orWhere('last_name', 'like', "%{$search}%")
                                ->orWhere('tin', 'like', "%{$search}%");
                        })
                        ->orWhereHas('items', function ($query) use ($search) {
                            $query->where('product_name', 'like', "%{$search}%")
                                ->orWhere('sku', 'like', "%{$search}%");
                        });
                });
            })
            ->orderBy('id', 'desc')
            ->paginate(10);

        $stats = [
            'total' => Sale::where('status', 'voided')->count(),
            'amount' => (float) Sale::where('status', 'voided')->sum('total'),
            'items' => (int) SaleItem::query()
                ->whereHas('sale', fn ($query) => $query->where('status', 'voided'))
                ->sum('quantity'),
            'reversible' => Sale::where('status', 'voided')
                ->whereDoesntHave('returns')
                ->count(),
        ];

        return response()->json([
            'sales' => $sales,
            'stats' => $stats,
        ]);
    }

    public function search(Request $request): JsonResponse
    {
        $search = trim($request->input('search'));

        $sales = Sale::query()
            ->with([
                'cashier:id,first_name,last_name',
                'customer:id,first_name,last_name,tin',
            ])
            ->withCount('items')
            ->where('status', 'completed')
            ->when($search, function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query->where('invoice_number', 'like', "%{$search}%")
                        ->orWhereHas('customer', function ($query) use ($search) {
                            $query->where('first_name', 'like', "%{$search}%")
                                ->orWhere('last_name', 'like', "%{$search}%")
                                ->orWhere('tin', 'like', "%{$search}%");
                        })
                        ->orWhereHas('items', function ($query) use ($search) {
                            $query->where('product_name', 'like', "%{$search}%")
                                ->orWhere('sku', 'like', "%{$search}%");
                        });
                });
            })
            ->orderBy('id', 'desc')
            ->limit(10)
            ->get();

        return response()->json(['sales' => $sales]);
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
            ->withCount('returns')
            ->findOrFail($id);

        return response()->json(['sale' => $sale]);
    }

    public function store(StoreVoidSaleRequest $request): JsonResponse
    {
        $sale = Sale::query()->findOrFail((int) $request->input('sale_id'));

        /** @var User $user */
        $user = $request->user();
        $voided = $this->voidSale($sale, $user);

        return response()->json([
            'message' => 'Sale voided successfully',
            'sale' => $voided,
        ], 201);
    }

    public function reverse(string $id, Request $request): JsonResponse
    {
        $sale = Sale::query()->findOrFail($id);

        /** @var User $user */
        $user = $request->user();
        $reversed = $this->reverseVoid($sale, $user);

        return response()->json([
            'message' => 'Void reversed successfully',
            'sale' => $reversed,
        ]);
    }

    /**
     * Void a completed sale and reverse its stock without deleting records.
     */
    private function voidSale(Sale $sale, User $user): Sale
    {
        return DB::transaction(function () use ($sale, $user): Sale {
            $locked = Sale::query()
                ->whereKey($sale->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($locked->status !== 'completed') {
                throw ValidationException::withMessages([
                    'sale' => 'Only completed sales can be voided.',
                ]);
            }

            if ($locked->returns()->exists()) {
                throw ValidationException::withMessages([
                    'sale' => 'A sale with returns cannot be voided.',
                ]);
            }

            $locked->update(['status' => 'voided']);

            foreach ($this->saleItems($locked) as $item) {
                $this->stockLedger->restore(
                    $item,
                    $item->quantity,
                    $user,
                    'void_reversal',
                    $locked->id,
                    "Voided via {$locked->invoice_number}",
                );
            }

            return $locked->load(['customer', 'cashier', 'items']);
        });
    }

    /**
     * Reverse a void and deduct the stock that was restored by it.
     */
    private function reverseVoid(Sale $sale, User $user): Sale
    {
        return DB::transaction(function () use ($sale, $user): Sale {
            $locked = Sale::query()
                ->whereKey($sale->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($locked->status !== 'voided') {
                throw ValidationException::withMessages([
                    'sale' => 'Only voided sales can be reversed.',
                ]);
            }

            if ($locked->returns()->exists()) {
                throw ValidationException::withMessages([
                    'sale' => 'A sale with returns cannot be reversed.',
                ]);
            }

            $locked->update(['status' => 'completed']);

            foreach ($this->saleItems($locked) as $item) {
                $this->stockLedger->reconsume(
                    $item,
                    $user,
                    $locked->id,
                    "Void reversed via {$locked->invoice_number}",
                );
            }

            return $locked->load(['customer', 'cashier', 'items']);
        });
    }

    /**
     * @return Collection<int, SaleItem>
     */
    private function saleItems(Sale $sale)
    {
        return SaleItem::query()
            ->where('sale_id', $sale->id)
            ->with('product:id,cost_price')
            ->orderBy('id')
            ->get();
    }
}
