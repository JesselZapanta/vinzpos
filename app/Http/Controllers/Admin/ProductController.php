<?php

namespace App\Http\Controllers\Admin;

use App\Actions\GenerateProductCodes;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreProductRequest;
use App\Http\Requests\Admin\UpdateProductRequest;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ProductController extends Controller
{
    public function __construct(public GenerateProductCodes $codes) {}

    public function index()
    {
        return inertia('Admin/Product/Index');
    }

    public function getdata(Request $request)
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

    public function store(StoreProductRequest $request)
    {
        $product = Product::create([
            'sku' => $this->codes->sku(),
            'barcode' => $this->codes->barcode(),
            ...$request->validated(),
        ]);

        return response()->json([
            'message' => 'Product created successfully',
            'product' => $product,
        ], 201);
    }

    public function update(string $id, UpdateProductRequest $request)
    {
        $product = Product::findOrFail($id);

        $product->update($request->validated());

        return response()->json([
            'message' => 'Product updated successfully',
            'product' => $product,
        ]);
    }

    public function delete(string $id)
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

        $product->delete();

        return response()->json([
            'message' => 'Product deleted successfully',
        ]);
    }
}
