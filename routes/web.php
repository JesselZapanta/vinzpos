<?php

use App\Http\Controllers\Admin\BrandController;
use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\UserController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});

Route::middleware(['auth'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/users', [UserController::class, 'index'])->name('users');
    Route::get('/users/getdata', [UserController::class, 'getdata'])->name('users');
    Route::post('/users', [UserController::class, 'store'])->name('users.create');
    Route::put('/users/{id}', [UserController::class, 'update'])->name('users.update');
    Route::delete('/users/{id}', [UserController::class, 'delete'])->name('users.delete');

    Route::get('/categories', [CategoryController::class, 'index'])->name('categories');
    Route::get('/categories/getdata', [CategoryController::class, 'getdata'])->name('categories');
    Route::post('/categories', [CategoryController::class, 'store'])->name('categories.create');
    Route::put('/categories/{id}', [CategoryController::class, 'update'])->name('categories.update');
    Route::delete('/categories/{id}', [CategoryController::class, 'delete'])->name('categories.delete');

    Route::get('/brands', [BrandController::class, 'index'])->name('brands');
    Route::get('/brands/getdata', [BrandController::class, 'getdata'])->name('brands');
    Route::post('/brands', [BrandController::class, 'store'])->name('brands.create');
    Route::put('/brands/{id}', [BrandController::class, 'update'])->name('brands.update');
    Route::delete('/brands/{id}', [BrandController::class, 'delete'])->name('brands.delete');
});

require __DIR__.'/settings.php';
