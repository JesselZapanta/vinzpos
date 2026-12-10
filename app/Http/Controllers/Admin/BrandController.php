<?php

namespace App\Http\Controllers\Admin;

use App\Actions\StoreWebpImage;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreBrandRequest;
use App\Http\Requests\Admin\UpdateBrandRequest;
use App\Models\Brand;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Inertia\Response;

class BrandController extends Controller
{
    public function __construct(public StoreWebpImage $images) {}

    public function index(): Response
    {
        return inertia('Admin/Brand/Index');
    }

    public function getdata(Request $request): JsonResponse
    {
        $search = trim((string) $request->input('search', ''));
        $status = $request->input('status');

        $brands = Brand::query()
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
            'total' => Brand::count(),
            'active' => Brand::where('status', true)->count(),
            'inactive' => Brand::where('status', false)->count(),
            'products' => (int) DB::table('products')->whereNotNull('brand_id')->count(),
        ];

        return response()->json([
            'brands' => $brands,
            'stats' => $stats,
        ]);
    }

    public function store(StoreBrandRequest $request): JsonResponse
    {
        $data = $request->validated();
        $photo = $request->file('photo');

        if ($photo instanceof UploadedFile) {
            $data['photo'] = $this->images->handle($photo, 'brands');
        } else {
            unset($data['photo']);
        }

        $brand = Brand::create($data);

        return response()->json([
            'message' => 'Brand created successfully',
            'brand' => $brand,
        ], 201);
    }

    public function update(string $id, UpdateBrandRequest $request): JsonResponse
    {
        $brand = Brand::findOrFail($id);
        $data = $request->validated();
        $removePhoto = (bool) ($data['remove_photo'] ?? false);
        unset($data['remove_photo']);

        $photo = $request->file('photo');
        $oldPhoto = $brand->getAttribute('photo');

        if ($photo instanceof UploadedFile) {
            $this->images->delete(is_string($oldPhoto) ? $oldPhoto : null);
            $data['photo'] = $this->images->handle($photo, 'brands');
        } elseif ($removePhoto) {
            $this->images->delete(is_string($oldPhoto) ? $oldPhoto : null);
            $data['photo'] = null;
        } else {
            unset($data['photo']);
        }

        $brand->update($data);

        return response()->json([
            'message' => 'Brand updated successfully',
            'brand' => $brand,
        ]);
    }

    public function delete(string $id): JsonResponse
    {
        $brand = Brand::findOrFail($id);

        if (DB::table('products')->where('brand_id', $brand->id)->exists()) {
            return response()->json([
                'message' => 'Cannot delete brand. There are products associated with this brand.',
            ], 400);
        }

        $photo = $brand->getAttribute('photo');
        $brand->delete();

        $this->images->delete(is_string($photo) ? $photo : null);

        return response()->json([
            'message' => 'Brand deleted successfully',
        ]);
    }
}
