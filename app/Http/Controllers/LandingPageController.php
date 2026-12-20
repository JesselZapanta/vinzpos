<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use App\Support\Seo;
use Illuminate\View\View;

class LandingPageController extends Controller
{
    public function index(): View
    {
        $categories = Category::query()
            ->where('status', true)
            ->withCount(['products' => fn ($query) => $query->where('status', true)])
            ->orderByDesc('products_count')
            ->orderBy('name')
            ->limit(8)
            ->get(['id', 'name']);

        $featuredProducts = Product::query()
            ->with('category:id,name')
            ->where('status', true)
            ->orderByRaw('photo IS NULL')
            ->orderByDesc('id')
            ->limit(4)
            ->get(['id', 'name', 'sku', 'selling_price', 'category_id', 'photo']);

        return view('landing', [
            'categories' => $categories,
            'featuredProducts' => $featuredProducts,
            'seo' => Seo::landing(),
        ]);
    }
}
