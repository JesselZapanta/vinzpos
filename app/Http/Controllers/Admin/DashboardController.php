<?php

namespace App\Http\Controllers\Admin;

use App\Actions\ReportQueries;
use App\Http\Controllers\Controller;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(public ReportQueries $queries) {}

    public function index(): Response
    {
        $today = now()->toDateString();

        return inertia('Admin/dashboard', [
            'summary' => $this->queries->summary($today, $today, null),
            'trend' => $this->queries->dailySalesTrend(180),
            'lowStock' => $this->queries->lowStock(),
            'recentSales' => $this->queries->recentSales(null),
            'recentMovements' => $this->queries->recentMovements(),
            'serviceJobs' => $this->queries->serviceJobOverview(),
            'serviceBilling' => $this->queries->serviceBillingSummary(),
            'recentServiceJobs' => $this->queries->recentServiceJobs(),
            'recentServiceInvoices' => $this->queries->recentServiceInvoices(),
        ]);
    }
}
