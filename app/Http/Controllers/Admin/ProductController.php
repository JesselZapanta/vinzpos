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
        $search = trim($request->input('search'));

        $categories = Category::where('status', true)->orderBy('name')->get(['id', 'name']);
        $brands = Brand::where('status', true)->orderBy('name')->get(['id', 'name']);

        $products = Product::query()
            ->addSelect([
                'on_hand' => StockMovement::select(DB::raw('COALESCE(SUM(quantity), 0)'))
                    ->whereColumn('stock_movements.product_id', 'products.id'),
            ])
            ->withCasts(['on_hand' => 'integer'])
            ->when($search, function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query->where('name', 'like', "%{$search}%")
                        ->orWhere('sku', 'like', "%{$search}%");
                });
            })
            ->orderBy('id', 'desc')
            ->paginate(10);

        return response()->json([
            'products' => $products,
            'categories' => $categories,
            'brands' => $brands,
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

        $tables = ['sale_items', 'purchase_order_items', 'stock_movements'];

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
