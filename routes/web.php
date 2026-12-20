<?php

use App\Http\Controllers\Admin\BrandController;
use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\ProductController;
use App\Http\Controllers\Admin\PurchaseOrderController;
use App\Http\Controllers\Admin\ReportController as AdminReportController;
use App\Http\Controllers\Admin\ReturnController as AdminReturnController;
use App\Http\Controllers\Admin\SalesHistory as AdminSalesHistory;
use App\Http\Controllers\Admin\ServiceJobController;
use App\Http\Controllers\Admin\ServiceTypeController;
use App\Http\Controllers\Admin\SupplierController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Admin\VoidSaleController as AdminVoidSaleController;
use App\Http\Controllers\Cashier\DashboardController as CashierDashboardController;
use App\Http\Controllers\Cashier\PosController as CashierPosController;
use App\Http\Controllers\Cashier\ReportController as CashierReportController;
use App\Http\Controllers\Cashier\ReturnController as CashierReturnController;
use App\Http\Controllers\Cashier\SalesHistory as CashierSalesHistory;
use App\Http\Controllers\Cashier\ServiceBillingController as CashierServiceBillingController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\LandingPageController;
use App\Http\Controllers\Technician\AllJobsController as TechnicianAllJobsController;
use App\Http\Controllers\Technician\DashboardController as TechnicianDashboardController;
use App\Http\Controllers\Technician\JobItemsController as TechnicianJobItemsController;
use App\Http\Controllers\Technician\JobsController as TechnicianJobsController;
use App\Http\Controllers\Technician\ReportController as TechnicianReportController;
use Illuminate\Support\Facades\Route;

Route::get('/', [LandingPageController::class, 'index'])->name('home');

Route::middleware(['auth'])->group(function () {
    // Route::inertia('dashboard', 'dashboard')->name('dashboard');
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

});

Route::middleware(['auth', 'role:admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/dashboard', [AdminDashboardController::class, 'index'])->name('dashboard');

    Route::get('/users', [UserController::class, 'index'])->name('users');
    Route::get('/users/getdata', [UserController::class, 'getdata'])->name('users.getdata');
    Route::post('/users', [UserController::class, 'store'])->name('users.create');
    Route::put('/users/{id}', [UserController::class, 'update'])->name('users.update');
    Route::delete('/users/{id}', [UserController::class, 'delete'])->name('users.delete');

    Route::get('/categories', [CategoryController::class, 'index'])->name('categories');
    Route::get('/categories/getdata', [CategoryController::class, 'getdata'])->name('categories.getdata');
    Route::post('/categories', [CategoryController::class, 'store'])->name('categories.create');
    Route::put('/categories/{id}', [CategoryController::class, 'update'])->name('categories.update');
    Route::delete('/categories/{id}', [CategoryController::class, 'delete'])->name('categories.delete');

    Route::get('/brands', [BrandController::class, 'index'])->name('brands');
    Route::get('/brands/getdata', [BrandController::class, 'getdata'])->name('brands.getdata');
    Route::post('/brands', [BrandController::class, 'store'])->name('brands.create');
    Route::put('/brands/{id}', [BrandController::class, 'update'])->name('brands.update');
    Route::delete('/brands/{id}', [BrandController::class, 'delete'])->name('brands.delete');

    Route::get('/products', [ProductController::class, 'index'])->name('products');
    Route::get('/products/getdata', [ProductController::class, 'getdata'])->name('products.getdata');
    Route::get('/products/{id}/batches', [ProductController::class, 'batches'])->name('products.batches');
    Route::post('/products', [ProductController::class, 'store'])->name('products.create');
    Route::put('/products/{id}', [ProductController::class, 'update'])->name('products.update');
    Route::delete('/products/{id}', [ProductController::class, 'delete'])->name('products.delete');

    Route::get('/suppliers', [SupplierController::class, 'index'])->name('suppliers');
    Route::get('/suppliers/getdata', [SupplierController::class, 'getdata'])->name('suppliers.getdata');
    Route::post('/suppliers', [SupplierController::class, 'store'])->name('suppliers.create');
    Route::put('/suppliers/{id}', [SupplierController::class, 'update'])->name('suppliers.update');
    Route::delete('/suppliers/{id}', [SupplierController::class, 'delete'])->name('suppliers.delete');

    Route::get('/purchase-orders', [PurchaseOrderController::class, 'index'])->name('purchase-orders');
    Route::get('/purchase-orders/getdata', [PurchaseOrderController::class, 'getdata'])->name('purchase-orders.getdata');
    Route::get('/purchase-orders/{id}/show', [PurchaseOrderController::class, 'show'])->name('purchase-orders.show');
    Route::post('/purchase-orders', [PurchaseOrderController::class, 'store'])->name('purchase-orders.create');
    Route::put('/purchase-orders/{id}', [PurchaseOrderController::class, 'update'])->name('purchase-orders.update');
    Route::delete('/purchase-orders/{id}', [PurchaseOrderController::class, 'delete'])->name('purchase-orders.delete');
    Route::post('/purchase-orders/{id}/order', [PurchaseOrderController::class, 'order'])->name('purchase-orders.order');
    Route::post('/purchase-orders/{id}/receive', [PurchaseOrderController::class, 'receive'])->name('purchase-orders.receive');
    Route::post('/purchase-orders/{id}/cancel', [PurchaseOrderController::class, 'cancel'])->name('purchase-orders.cancel');

    Route::get('/services', [ServiceTypeController::class, 'index'])->name('services');
    Route::get('/services/getdata', [ServiceTypeController::class, 'getdata'])->name('services.getdata');
    Route::post('/services', [ServiceTypeController::class, 'store'])->name('services.create');
    Route::put('/services/{id}', [ServiceTypeController::class, 'update'])->name('services.update');
    Route::delete('/services/{id}', [ServiceTypeController::class, 'delete'])->name('services.delete');

    Route::get('/service-jobs', [ServiceJobController::class, 'index'])->name('service-jobs');
    Route::get('/service-jobs/getdata', [ServiceJobController::class, 'getdata'])->name('service-jobs.getdata');
    Route::get('/service-jobs/{id}/show', [ServiceJobController::class, 'show'])->name('service-jobs.show');
    Route::post('/service-jobs', [ServiceJobController::class, 'store'])->name('service-jobs.create');
    Route::put('/service-jobs/{id}', [ServiceJobController::class, 'update'])->name('service-jobs.update');
    Route::delete('/service-jobs/{id}', [ServiceJobController::class, 'delete'])->name('service-jobs.delete');
    Route::post('/service-jobs/{id}/assign', [ServiceJobController::class, 'assign'])->name('service-jobs.assign');
    Route::post('/service-jobs/{id}/cancel', [ServiceJobController::class, 'cancel'])->name('service-jobs.cancel');

    Route::get('/sales-history', [AdminSalesHistory::class, 'index'])->name('sales-history');
    Route::get('/sales-history/getdata', [AdminSalesHistory::class, 'getdata'])->name('sales-history.getdata');
    Route::get('/sales-history/{id}/show', [AdminSalesHistory::class, 'show'])->name('sales-history.show');

    Route::get('/returns', [AdminReturnController::class, 'index'])->name('returns');
    Route::get('/returns/getdata', [AdminReturnController::class, 'getdata'])->name('returns.getdata');
    Route::get('/returns/sales', [AdminReturnController::class, 'sales'])->name('returns.sales');
    Route::get('/returns/sales/{id}', [AdminReturnController::class, 'sale'])->name('returns.sale');
    Route::get('/returns/{id}/show', [AdminReturnController::class, 'show'])->name('returns.show');
    Route::post('/returns', [AdminReturnController::class, 'store'])->name('returns.store');

    Route::get('/void-sales', [AdminVoidSaleController::class, 'index'])->name('void-sales');
    Route::get('/void-sales/getdata', [AdminVoidSaleController::class, 'getdata'])->name('void-sales.getdata');
    Route::get('/void-sales/search', [AdminVoidSaleController::class, 'search'])->name('void-sales.search');
    Route::get('/void-sales/{id}/show', [AdminVoidSaleController::class, 'show'])->name('void-sales.show');
    Route::post('/void-sales', [AdminVoidSaleController::class, 'store'])->name('void-sales.store');
    Route::post('/void-sales/{id}/reverse', [AdminVoidSaleController::class, 'reverse'])->name('void-sales.reverse');

    Route::get('/reports', [AdminReportController::class, 'index'])->name('reports');
    Route::get('/reports/data', [AdminReportController::class, 'data'])->name('reports.data');
    Route::get('/reports/pdf', [AdminReportController::class, 'pdf'])->name('reports.pdf');
    Route::get('/reports/excel', [AdminReportController::class, 'excel'])->name('reports.excel');
});

Route::middleware(['auth', 'role:cashier'])->prefix('cashier')->name('cashier.')->group(function () {
    Route::get('/dashboard', [CashierDashboardController::class, 'index'])->name('dashboard');
    Route::get('/pos', [CashierPosController::class, 'index'])->name('pos');
    Route::post('/pos', [CashierPosController::class, 'store'])->name('pos.store');
    Route::get('/sales-history', [CashierSalesHistory::class, 'index'])->name('sales-history');
    Route::get('/sales-history/getdata', [CashierSalesHistory::class, 'getdata'])->name('sales-history.getdata');
    Route::get('/sales-history/{id}/show', [CashierSalesHistory::class, 'show'])->name('sales-history.show');

    Route::get('/returns', [CashierReturnController::class, 'index'])->name('returns');
    Route::get('/returns/getdata', [CashierReturnController::class, 'getdata'])->name('returns.getdata');
    Route::get('/returns/sales', [CashierReturnController::class, 'sales'])->name('returns.sales');
    Route::get('/returns/sales/{id}', [CashierReturnController::class, 'sale'])->name('returns.sale');
    Route::get('/returns/{id}/show', [CashierReturnController::class, 'show'])->name('returns.show');
    Route::post('/returns', [CashierReturnController::class, 'store'])->name('returns.store');

    Route::get('/service-billing', [CashierServiceBillingController::class, 'index'])->name('service-billing');
    Route::get('/service-billing/getdata', [CashierServiceBillingController::class, 'getdata'])->name('service-billing.getdata');
    Route::get('/service-billing/jobs/{id}/show', [CashierServiceBillingController::class, 'showJob'])->name('service-billing.jobs.show');
    Route::post('/service-billing', [CashierServiceBillingController::class, 'store'])->name('service-billing.store');
    Route::get('/service-billing/{id}/show', [CashierServiceBillingController::class, 'showInvoice'])->name('service-billing.show');
    Route::post('/service-billing/{id}/void', [CashierServiceBillingController::class, 'void'])->name('service-billing.void');

    Route::get('/reports', [CashierReportController::class, 'index'])->name('reports');
    Route::get('/reports/data', [CashierReportController::class, 'data'])->name('reports.data');
    Route::get('/reports/pdf', [CashierReportController::class, 'pdf'])->name('reports.pdf');
    Route::get('/reports/excel', [CashierReportController::class, 'excel'])->name('reports.excel');
});

Route::middleware(['auth', 'role:technician'])->prefix('technician')->name('technician.')->group(function () {
    Route::get('/dashboard', [TechnicianDashboardController::class, 'index'])->name('dashboard');
    Route::get('/reports', [TechnicianReportController::class, 'index'])->name('reports');
    Route::get('/reports/data', [TechnicianReportController::class, 'data'])->name('reports.data');
    Route::get('/reports/pdf', [TechnicianReportController::class, 'pdf'])->name('reports.pdf');
    Route::get('/reports/excel', [TechnicianReportController::class, 'excel'])->name('reports.excel');
    Route::get('/jobs', [TechnicianJobsController::class, 'index'])->name('jobs');
    Route::get('/jobs/getdata', [TechnicianJobsController::class, 'getdata'])->name('jobs.getdata');
    Route::get('/jobs/{id}', [TechnicianJobsController::class, 'detail'])->whereNumber('id')->name('jobs.detail');
    Route::post('/jobs/{id}/take', [TechnicianJobsController::class, 'take'])->whereNumber('id')->name('jobs.take');
    Route::get('/jobs/{id}/show', [TechnicianJobsController::class, 'show'])->name('jobs.show');
    Route::put('/jobs/{id}/status', [TechnicianJobsController::class, 'updateStatus'])->name('jobs.status');
    Route::put('/jobs/{id}/notes', [TechnicianJobsController::class, 'updateNotes'])->name('jobs.notes');
    Route::get('/products/search', [TechnicianJobItemsController::class, 'searchProducts'])->name('products.search');
    Route::post('/jobs/{id}/items', [TechnicianJobItemsController::class, 'store'])->name('jobs.items.store');
    Route::put('/jobs/{id}/items/{itemId}', [TechnicianJobItemsController::class, 'update'])->name('jobs.items.update');
    Route::delete('/jobs/{id}/items/{itemId}', [TechnicianJobItemsController::class, 'destroy'])->name('jobs.items.destroy');
    Route::get('/all-jobs', [TechnicianAllJobsController::class, 'index'])->name('all-jobs');
    Route::get('/all-jobs/getdata', [TechnicianAllJobsController::class, 'getdata'])->name('all-jobs.getdata');
});

require __DIR__.'/settings.php';
