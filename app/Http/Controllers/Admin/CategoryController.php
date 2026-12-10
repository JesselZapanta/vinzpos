<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreCategoryRequest;
use App\Http\Requests\Admin\UpdateCategoryRequest;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CategoryController extends Controller
{
    public function index()
    {
        return inertia('Admin/Category/Index');
    }

    public function getdata(Request $request)
    {
        $search = trim((string) $request->input('search', ''));
        $status = $request->input('status');

        $categories = Category::query()
            ->withCount('products')
            ->when($search, function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query->where('name', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%");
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
            'total' => Category::count(),
            'active' => Category::where('status', true)->count(),
            'inactive' => Category::where('status', false)->count(),
            'products' => (int) DB::table('products')->count(),
        ];

        return response()->json([
            'categories' => $categories,
            'stats' => $stats,
        ]);
    }

    public function store(StoreCategoryRequest $request)
    {

        $category = Category::create($request->validated());

        return response()->json([
            'message' => 'Category created successfully',
            'category' => $category,
        ], 201);
    }

    public function update(string $id, UpdateCategoryRequest $request)
    {
        $category = Category::findOrFail($id);

        $data = $request->validated();

        $category->update($data);

        return response()->json([
            'message' => 'Category updated successfully',
            'category' => $category,
        ]);
    }

    public function delete(string $id)
    {
        $category = Category::findOrFail($id);

        if (DB::table('products')->where('category_id', $category->id)->exists()) {
            return response()->json([
                'message' => 'Cannot delete category. There are products associated with this category.',
            ], 400);
        }

        $category->delete();

        return response()->json([
            'message' => 'Category deleted successfully',
        ]);
    }
}
