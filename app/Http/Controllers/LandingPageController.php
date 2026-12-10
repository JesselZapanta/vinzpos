<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use Inertia\Response;

class LandingPageController extends Controller
{
    public function index(): Response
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

        return inertia('welcome', [
            'categories' => $categories,
            'featuredProducts' => $featuredProducts,
        ]);
    }
}
