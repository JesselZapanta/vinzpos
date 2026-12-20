<?php

namespace App\Http\Controllers\Cashier;

use App\Actions\ReportQueries;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Auth;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(public ReportQueries $queries) {}

    public function index(): Response
    {
        $today = now()->toDateString();
        $cashierId = (int) Auth::id();

        return inertia('Cashier/dashboard', [
            'summary' => $this->queries->summary($today, $today, $cashierId),
            'trend' => $this->queries->dailySalesTrend(180, $cashierId),
            'lowStock' => $this->queries->lowStock(),
            'recentSales' => $this->queries->recentSales($cashierId),
            'recentMovements' => [],
            'serviceBilling' => $this->queries->serviceBillingSummary($cashierId),
            'recentServiceInvoices' => $this->queries->recentServiceInvoices($cashierId),
        ]);
    }
}
