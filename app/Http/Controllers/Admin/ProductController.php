<?php

namespace App\Http\Controllers\Admin;

use App\Actions\GenerateProductCodes;
use App\Actions\StockLedger;
use App\Actions\StoreWebpImage;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreProductRequest;
use App\Http\Requests\Admin\UpdateProductRequest;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use App\Models\StockMovement;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Inertia\Response;

class ProductController extends Controller
{
    public function __construct(
        public GenerateProductCodes $codes,
        public StockLedger $stockLedger,
        public StoreWebpImage $images,
    ) {}

    public function index(): Response
    {
        return inertia('Admin/Product/Index');
    }

    public function batches(string $id): JsonResponse
    {
        $product = Product::query()->findOrFail($id);

        return response()->json([
            'batches' => $this->stockLedger->openBatchesForProduct((int) $product->id),
        ]);
    }

    public function getdata(Request $request): JsonResponse
    {
        $search = trim((string) $request->input('search', ''));
        $status = $request->input('status');
        $categoryId = (int) $request->input('category_id');
        $brandId = (int) $request->input('brand_id');

        $categories = Category::where('status', true)->orderBy('name')->get(['id', 'name']);
        $brands = Brand::where('status', true)->orderBy('name')->get(['id', 'name']);

        $products = Product::query()
            ->with(['category:id,name', 'brand:id,name'])
            ->addSelect([
                'on_hand' => StockMovement::select(DB::raw('COALESCE(SUM(stock_movements.quantity), 0)'))
                    ->join('stock_batches', 'stock_batches.id', '=', 'stock_movements.batch_id')
                    ->whereColumn('stock_batches.product_id', 'products.id'),
                'has_references' => DB::raw(
                    '(EXISTS(SELECT 1 FROM sale_items WHERE sale_items.product_id = products.id)'
                    .' OR EXISTS(SELECT 1 FROM purchase_order_items WHERE purchase_order_items.product_id = products.id)'
                    .' OR EXISTS(SELECT 1 FROM stock_batches WHERE stock_batches.product_id = products.id)) as has_references',
                ),
            ])
            ->withCasts([
                'on_hand' => 'integer',
                'has_references' => 'boolean',
            ])
            ->when($search, function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query->where('name', 'like', "%{$search}%")
                        ->orWhere('sku', 'like', "%{$search}%")
                        ->orWhere('barcode', 'like', "%{$search}%");
                });
            })
            ->when(
                $status !== null && $status !== '',
                fn ($query) => $query->where(
                    'status',
                    filter_var($status, FILTER_VALIDATE_BOOLEAN),
                ),
            )
            ->when($categoryId > 0, fn ($query) => $query->where('category_id', $categoryId))
            ->when($brandId > 0, fn ($query) => $query->where('brand_id', $brandId))
            ->orderBy('id', 'desc')
            ->paginate(10);

        $lowStock = Product::query()
            ->where('status', true)
            ->where('reorder_level', '>', 0)
            ->whereRaw(
                '(SELECT COALESCE(SUM(stock_movements.quantity), 0) FROM stock_movements INNER JOIN stock_batches ON stock_batches.id = stock_movements.batch_id WHERE stock_batches.product_id = products.id) <= products.reorder_level',
            )
            ->count();

        $stats = [
            'total' => Product::count(),
            'active' => Product::where('status', true)->count(),
            'inactive' => Product::where('status', false)->count(),
            'low_stock' => $lowStock,
        ];

        return response()->json([
            'products' => $products,
            'categories' => $categories,
            'brands' => $brands,
            'stats' => $stats,
        ]);
    }

    public function store(StoreProductRequest $request): JsonResponse
    {
        $data = $request->validated();
        $photo = $request->file('photo');

        if ($photo instanceof UploadedFile) {
            $data['photo'] = $this->images->handle($photo, 'products');
        } else {
            unset($data['photo']);
        }

        $product = Product::create([
            'sku' => $this->codes->sku(),
            'barcode' => $this->codes->barcode(),
            ...$data,
        ]);

        return response()->json([
            'message' => 'Product created successfully',
            'product' => $product,
        ], 201);
    }

    public function update(string $id, UpdateProductRequest $request): JsonResponse
    {
        $product = Product::findOrFail($id);
        $data = $request->validated();
        $repriceBatches = (bool) ($data['reprice_batches'] ?? false);
        $batchPrices = $data['batch_prices'] ?? [];
        $removePhoto = (bool) ($data['remove_photo'] ?? false);
        unset($data['reprice_batches'], $data['batch_prices'], $data['remove_photo']);

        $photo = $request->file('photo');
        $oldPhoto = $product->getAttribute('photo');

        if ($photo instanceof UploadedFile) {
            $this->images->delete(is_string($oldPhoto) ? $oldPhoto : null);
            $data['photo'] = $this->images->handle($photo, 'products');
        } elseif ($removePhoto) {
            $this->images->delete(is_string($oldPhoto) ? $oldPhoto : null);
            $data['photo'] = null;
        } else {
            unset($data['photo']);
        }

        $product->update($data);

        if ($repriceBatches) {
            $this->stockLedger->repriceOpenBatches(
                (int) $product->id,
                (float) $product->selling_price,
            );
        } else {
            foreach ($batchPrices as $batchPrice) {
                $this->stockLedger->repriceBatch(
                    (int) $product->id,
                    (int) $batchPrice['batch_id'],
                    (float) $batchPrice['unit_price'],
                );
            }
        }

        return response()->json([
            'message' => 'Product updated successfully',
            'product' => $product,
        ]);
    }

    public function delete(string $id): JsonResponse
    {
        $product = Product::findOrFail($id);

        $tables = ['sale_items', 'purchase_order_items', 'stock_batches'];

        foreach ($tables as $table) {

            if (DB::table($table)->where('product_id', $product->id)->exists()) {
                return response()->json([
                    'message' => 'Cannot delete product. It is used in sales, purchase orders, or stock movements.',
                ], 400);
            }
        }

        $photo = $product->getAttribute('photo');
        $product->delete();

        $this->images->delete(is_string($photo) ? $photo : null);

        return response()->json([
            'message' => 'Product deleted successfully',
        ]);
    }
}
