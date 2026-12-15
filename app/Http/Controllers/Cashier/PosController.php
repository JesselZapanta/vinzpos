<?php

namespace App\Http\Controllers\Cashier;

use App\Actions\CreateSale;
use App\Actions\StockLedger;
use App\Http\Controllers\Controller;
use App\Http\Requests\Cashier\StoreSaleRequest;
use App\Models\Product;
use App\Models\StoreSetting;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Response;

class PosController extends Controller
{
    public function __construct(public StockLedger $stockLedger) {}

    public function index(Request $request): Response
    {
        $search = trim($request->string('search')->toString());

        $products = Product::query()
            ->where('status', true)
            ->addSelect([
                'on_hand' => DB::table('stock_movements')
                    ->join('stock_batches', 'stock_batches.id', '=', 'stock_movements.batch_id')
                    ->selectRaw('COALESCE(SUM(stock_movements.quantity), 0)')
                    ->whereColumn('stock_batches.product_id', 'products.id'),
            ])
            ->withCasts(['on_hand' => 'integer'])
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query->where('name', 'like', "%{$search}%")
                        ->orWhere('sku', 'like', "%{$search}%")
                        ->orWhere('barcode', 'like', "%{$search}%");
                });
            })
            ->orderBy('name')
            ->paginate(12)
            ->withQueryString();

        $products->getCollection()->transform(function (Product $product) {
            $product->setAttribute('price_tiers', $this->stockLedger->priceTiers((int) $product->id));

            return $product;
        });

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

        return inertia('Cashier/Pos/Index', [
            'products' => $products,
            'search' => $search,
            'store' => $store,
        ]);
    }

    public function store(StoreSaleRequest $request, CreateSale $createSale): JsonResponse
    {
        $cashier = $request->user();
        assert($cashier instanceof User);

        $sale = $createSale->handle($request->safe()->only([
            'items',
            'customer',
            'discount_total',
            'payment_method',
            'reference_number',
        ]), $cashier);

        return response()->json([
            'message' => 'Sale completed.',
            'sale' => $sale,
        ], 201);
    }
}
