<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreBrandRequest;
use App\Http\Requests\Admin\UpdateBrandRequest;
use App\Models\Brand;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class BrandController extends Controller
{
    public function index()
    {
        return inertia('Admin/Brand/Index');
    }

    public function getdata(Request $request)
    {
        $search = trim($request->input('search'));


        $brands = Brand::query()
            ->when($search, function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query->where('name', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%");
                });
            })
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        return response()->json([
            'brands' => $brands,
        ]);
    }

    public function store(StoreBrandRequest $request)
    {

        $brand = Brand::create($request->validated());

        return response()->json([
            'message' => 'Brand created successfully',
            'brand' => $brand,
        ], 201);
    }

    public function update(string $id, UpdateBrandRequest $request)
    {
        $brand = Brand::findOrFail($id);

        $data = $request->validated();

        $brand->update($data);

        return response()->json([
            'message' => 'Brand updated successfully',
            'brand' => $brand,
        ]);
    }

    public function delete(string $id)
    {
        $brand = Brand::findOrFail($id);

        if(DB::table('products')->where('brand_id', $brand->id)->exists()) {
            return response()->json([
                'message' => 'Cannot delete brand. There are products associated with this brand.',
            ], 400);
        }

        $brand->delete();

        return response()->json([
            'message' => 'Brand deleted successfully',
        ]);
    }
}
