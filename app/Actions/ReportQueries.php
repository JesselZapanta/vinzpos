<?php

namespace App\Actions;

use Carbon\Carbon;
use Illuminate\Database\Query\Builder as QueryBuilder;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportQueries
{
    /**
     * @return array<string, float|int>
     */
    public function summary(string $from, string $to, ?int $cashierId): array
    {
        $sales = DB::table('sales')
            ->selectRaw('COALESCE(SUM(subtotal), 0) subtotal, COALESCE(SUM(discount_total), 0) discounts, COALESCE(SUM(tax_total), 0) tax, COALESCE(SUM(total), 0) gross, COUNT(*) transactions')
            ->where('status', 'completed')
            ->when($from !== '', fn ($query) => $query->whereDate('sold_at', '>=', $from))
            ->when($to !== '', fn ($query) => $query->whereDate('sold_at', '<=', $to))
            ->when($cashierId !== null, fn ($query) => $query->where('cashier_id', $cashierId))
            ->first();

        $returns = DB::table('return_items')
            ->join('returns', 'returns.id', '=', 'return_items.return_id')
            ->join('sales', 'sales.id', '=', 'returns.sale_id')
            ->selectRaw('COALESCE(SUM(return_items.line_refund), 0) refunds, COUNT(DISTINCT returns.id) returns_count')
            ->when($from !== '', fn ($query) => $query->whereDate('returns.returned_at', '>=', $from))
            ->when($to !== '', fn ($query) => $query->whereDate('returns.returned_at', '<=', $to))
            ->when($cashierId !== null, fn ($query) => $query->where('sales.cashier_id', $cashierId))
            ->first();

        $gross = (float) ($sales->gross);
        $refunds = (float) ($returns->refunds);

        return [
            'subtotal' => round((float) ($sales->subtotal), 2),
            'discounts' => round((float) ($sales->discounts), 2),
            'tax' => round((float) ($sales->tax), 2),
            'gross' => round($gross, 2),
            'refunds' => round($refunds, 2),
            'net' => round($gross - $refunds, 2),
            'transactions' => (int) ($sales->transactions),
            'returns_count' => (int) ($returns->returns_count),
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function dailySalesTrend(int $days = 180, ?int $cashierId = null): array
    {
        $end = now()->startOfDay();
        $start = $end->copy()->subDays($days - 1);

        $sales = DB::table('sales')
            ->selectRaw('DATE(sold_at) date, COALESCE(SUM(discount_total), 0) discounts, COALESCE(SUM(tax_total), 0) tax, COALESCE(SUM(total), 0) gross, COUNT(*) transactions')
            ->where('status', 'completed')
            ->whereDate('sold_at', '>=', $start->toDateString())
            ->whereDate('sold_at', '<=', $end->toDateString())
            ->when($cashierId !== null, fn ($query) => $query->where('sales.cashier_id', $cashierId))
            ->groupByRaw('DATE(sold_at)')
            ->get()
            ->keyBy('date');

        $returns = DB::table('return_items')
            ->join('returns', 'returns.id', '=', 'return_items.return_id')
            ->join('sales', 'sales.id', '=', 'returns.sale_id')
            ->selectRaw('DATE(returns.returned_at) date, COALESCE(SUM(return_items.line_refund), 0) refunds, COUNT(DISTINCT returns.id) returns_count')
            ->whereDate('returns.returned_at', '>=', $start->toDateString())
            ->whereDate('returns.returned_at', '<=', $end->toDateString())
            ->when($cashierId !== null, fn ($query) => $query->where('sales.cashier_id', $cashierId))
            ->groupByRaw('DATE(returns.returned_at)')
            ->get()
            ->keyBy('date');

        $trend = [];

        for ($cursor = $start->copy(); $cursor->lte($end); $cursor = $cursor->addDay()) {
            $date = $cursor->toDateString();
            $sale = $sales->get($date);
            $return = $returns->get($date);
            $gross = (float) ($sale->gross ?? 0);
            $refunds = (float) ($return->refunds ?? 0);

            $trend[] = [
                'date' => $date,
                'gross' => round($gross, 2),
                'discounts' => round((float) ($sale->discounts ?? 0), 2),
                'tax' => round((float) ($sale->tax ?? 0), 2),
                'refunds' => round($refunds, 2),
                'net' => round($gross - $refunds, 2),
                'transactions' => (int) ($sale->transactions ?? 0),
                'returns_count' => (int) ($return->returns_count ?? 0),
            ];
        }

        return $trend;
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function salesByProduct(string $from, string $to, ?int $cashierId): array
    {
        $refunds = DB::table('return_items')
            ->join('returns', 'returns.id', '=', 'return_items.return_id')
            ->selectRaw('return_items.sale_item_id, SUM(return_items.quantity) returned_qty, SUM(return_items.line_refund) refund')
            ->groupBy('return_items.sale_item_id');

        $costs = DB::table('stock_movements')
            ->join('stock_batches', 'stock_batches.id', '=', 'stock_movements.batch_id')
            ->where('stock_movements.type', 'sale')
            ->whereNotNull('stock_movements.sale_item_id')
            ->selectRaw('stock_movements.sale_item_id, SUM(ABS(stock_movements.quantity) * stock_batches.unit_cost) cost')
            ->groupBy('stock_movements.sale_item_id');

        return DB::table('sale_items')
            ->join('sales', 'sales.id', '=', 'sale_items.sale_id')
            ->leftJoinSub($refunds, 'ri', 'ri.sale_item_id', '=', 'sale_items.id')
            ->leftJoinSub($costs, 'c', 'c.sale_item_id', '=', 'sale_items.id')
            ->where('sales.status', 'completed')
            ->when($from !== '', fn ($query) => $query->whereDate('sales.sold_at', '>=', $from))
            ->when($to !== '', fn ($query) => $query->whereDate('sales.sold_at', '<=', $to))
            ->when($cashierId !== null, fn ($query) => $query->where('sales.cashier_id', $cashierId))
            ->selectRaw('sale_items.product_name, sale_items.sku, SUM(sale_items.quantity) units_sold, COALESCE(SUM(ri.returned_qty), 0) returned_qty, SUM(sale_items.line_total) gross, COALESCE(SUM(ri.refund), 0) refunds, COALESCE(SUM(c.cost), 0) cost')
            ->groupBy('sale_items.product_id', 'sale_items.product_name', 'sale_items.sku')
            ->orderByDesc('gross')
            ->get()
            ->map(function ($row) {
                $unitsSold = (int) $row->units_sold;
                $returnedQty = (int) $row->returned_qty;
                $gross = (float) $row->gross;
                $refunds = (float) $row->refunds;
                $cost = (float) $row->cost;
                $net = round($gross - $refunds, 2);

                return [
                    'product' => (string) $row->product_name,
                    'sku' => (string) $row->sku,
                    'units_sold' => $unitsSold,
                    'returned_qty' => $returnedQty,
                    'net_units' => $unitsSold - $returnedQty,
                    'gross' => round($gross, 2),
                    'refunds' => round($refunds, 2),
                    'net' => $net,
                    'cost' => round($cost, 2),
                    'margin' => round($net - $cost, 2),
                ];
            })
            ->all();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function salesByCashier(string $from, string $to): array
    {
        return DB::table('sales')
            ->join('users', 'users.id', '=', 'sales.cashier_id')
            ->where('sales.status', 'completed')
            ->when($from !== '', fn ($query) => $query->whereDate('sales.sold_at', '>=', $from))
            ->when($to !== '', fn ($query) => $query->whereDate('sales.sold_at', '<=', $to))
            ->selectRaw('users.first_name, users.last_name, COUNT(*) transactions, SUM(sales.total) gross')
            ->groupBy('sales.cashier_id', 'users.first_name', 'users.last_name')
            ->orderByDesc('gross')
            ->get()
            ->map(fn ($row) => [
                'cashier' => trim("{$row->first_name} {$row->last_name}"),
                'transactions' => (int) $row->transactions,
                'gross' => round((float) $row->gross, 2),
            ])
            ->all();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function returns(string $from, string $to, ?int $cashierId): array
    {
        return DB::table('returns')
            ->join('sales', 'sales.id', '=', 'returns.sale_id')
            ->selectRaw('DATE(returns.returned_at) return_date, COUNT(*) returns_count, SUM(returns.total_refund) refunds')
            ->when($from !== '', fn ($query) => $query->whereDate('returns.returned_at', '>=', $from))
            ->when($to !== '', fn ($query) => $query->whereDate('returns.returned_at', '<=', $to))
            ->when($cashierId !== null, fn ($query) => $query->where('sales.cashier_id', $cashierId))
            ->groupByRaw('DATE(returns.returned_at)')
            ->orderByDesc('return_date')
            ->get()
            ->map(fn ($row) => [
                'date' => (string) $row->return_date,
                'returns_count' => (int) $row->returns_count,
                'refunds' => round((float) $row->refunds, 2),
            ])
            ->all();
    }

    /**
     * @return array<string, float|int>
     */
    public function inventory(): array
    {
        $row = DB::table('stock_movements as m')
            ->join('stock_batches as batch', 'batch.id', '=', 'm.batch_id')
            ->join('products as p', 'p.id', '=', 'batch.product_id')
            ->selectRaw('COUNT(DISTINCT p.id) products, COALESCE(SUM(m.quantity), 0) units, COALESCE(SUM(m.quantity * batch.unit_cost), 0) cost_value, COALESCE(SUM(m.quantity * p.selling_price), 0) selling_value')
            ->first();

        return [
            'products' => (int) ($row->products),
            'units' => (int) ($row->units),
            'cost_value' => round((float) ($row->cost_value), 2),
            'selling_value' => round((float) ($row->selling_value), 2),
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function lowStock(): array
    {
        return DB::table('products')
            ->select('products.id', 'products.name', 'products.sku', 'products.reorder_level')
            ->selectSub(
                DB::table('stock_movements')
                    ->join('stock_batches', 'stock_batches.id', '=', 'stock_movements.batch_id')
                    ->selectRaw('COALESCE(SUM(stock_movements.quantity), 0)')
                    ->whereColumn('stock_batches.product_id', 'products.id'),
                'on_hand',
            )
            ->whereRaw('(SELECT COALESCE(SUM(stock_movements.quantity), 0) FROM stock_movements INNER JOIN stock_batches ON stock_batches.id = stock_movements.batch_id WHERE stock_batches.product_id = products.id) <= products.reorder_level')
            ->orderBy('products.name')
            ->get()
            ->map(fn ($row) => [
                'id' => (int) $row->id,
                'product' => (string) $row->name,
                'sku' => (string) $row->sku,
                'on_hand' => (int) $row->on_hand,
                'reorder_level' => (int) $row->reorder_level,
            ])
            ->all();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function stockMovements(string $from, string $to, ?int $productId, ?string $type): array
    {
        return DB::table('stock_movements')
            ->join('stock_batches as batch', 'batch.id', '=', 'stock_movements.batch_id')
            ->leftJoin('products', 'products.id', '=', 'batch.product_id')
            ->leftJoin('users', 'users.id', '=', 'stock_movements.user_id')
            ->select(
                'stock_movements.id',
                'stock_movements.occurred_at',
                'stock_movements.type',
                'stock_movements.quantity',
                'stock_movements.notes',
                'stock_movements.batch_id',
                'stock_movements.sale_item_id',
                'batch.unit_cost as lot_cost',
                'batch.unit_price as lot_price',
                'products.name as product_name',
                'products.sku',
                'users.first_name',
                'users.last_name',
            )
            ->when($from !== '', fn ($query) => $query->whereDate('stock_movements.occurred_at', '>=', $from))
            ->when($to !== '', fn ($query) => $query->whereDate('stock_movements.occurred_at', '<=', $to))
            ->when($productId !== null, fn ($query) => $query->where('batch.product_id', $productId))
            ->when($type !== null && $type !== '', fn ($query) => $query->where('stock_movements.type', $type))
            ->orderByDesc('stock_movements.occurred_at')
            ->orderByDesc('stock_movements.id')
            ->limit(200)
            ->get()
            ->map(fn ($row) => [
                'id' => (int) $row->id,
                'date' => (string) $row->occurred_at,
                'product' => (string) ($row->product_name ?? 'N/A'),
                'sku' => (string) ($row->sku ?? ''),
                'type' => (string) $row->type,
                'quantity' => (int) $row->quantity,
                'batch' => $row->batch_id === null ? '' : (string) $row->batch_id,
                'lot_cost' => $row->lot_cost === null ? '' : (float) $row->lot_cost,
                'lot_price' => $row->lot_price === null ? '' : (float) $row->lot_price,
                'user' => trim("{$row->first_name} {$row->last_name}") ?: 'N/A',
                'notes' => (string) ($row->notes ?? ''),
            ])
            ->all();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function recentSales(?int $cashierId, int $limit = 10): array
    {
        return DB::table('sales')
            ->leftJoin('customers', 'customers.id', '=', 'sales.customer_id')
            ->select(
                'sales.id',
                'sales.invoice_number',
                'sales.total',
                'sales.status',
                'sales.sold_at',
                'customers.first_name',
                'customers.last_name',
            )
            ->when($cashierId !== null, fn ($query) => $query->where('sales.cashier_id', $cashierId))
            ->orderByDesc('sales.sold_at')
            ->orderByDesc('sales.id')
            ->limit($limit)
            ->get()
            ->map(fn ($row) => [
                'id' => (int) $row->id,
                'invoice_number' => (string) $row->invoice_number,
                'customer' => trim("{$row->first_name} {$row->last_name}") ?: 'Walk-in',
                'total' => round((float) $row->total, 2),
                'status' => (string) $row->status,
                'sold_at' => (string) $row->sold_at,
            ])
            ->all();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function recentMovements(int $limit = 10): array
    {
        return DB::table('stock_movements')
            ->join('stock_batches as batch', 'batch.id', '=', 'stock_movements.batch_id')
            ->leftJoin('products', 'products.id', '=', 'batch.product_id')
            ->select(
                'stock_movements.id',
                'stock_movements.type',
                'stock_movements.quantity',
                'stock_movements.occurred_at',
                'products.name as product_name',
            )
            ->orderByDesc('stock_movements.occurred_at')
            ->orderByDesc('stock_movements.id')
            ->limit($limit)
            ->get()
            ->map(fn ($row) => [
                'id' => (int) $row->id,
                'product' => (string) ($row->product_name ?? 'N/A'),
                'type' => (string) $row->type,
                'quantity' => (int) $row->quantity,
                'occurred_at' => (string) $row->occurred_at,
            ])
            ->all();
    }

    /**
     * @return array{total: int, open: int, unassigned: int, in_progress: int, completed_this_month: int}
     */
    public function serviceJobOverview(): array
    {
        $now = now();

        return [
            'total' => DB::table('service_jobs')->count(),
            'open' => DB::table('service_jobs')
                ->whereIn('status', ['pending', 'scheduled', 'in_progress', 'waiting_for_parts'])
                ->count(),
            'unassigned' => DB::table('service_jobs')
                ->whereNotExists(function (QueryBuilder $query): void {
                    $query->selectRaw('1')
                        ->from('service_job_assignments')
                        ->whereColumn('service_job_assignments.service_job_id', 'service_jobs.id')
                        ->whereNull('service_job_assignments.released_at');
                })
                ->count(),
            'in_progress' => DB::table('service_jobs')->where('status', 'in_progress')->count(),
            'completed_this_month' => DB::table('service_jobs')
                ->where('status', 'completed')
                ->whereBetween('updated_at', [
                    $now->copy()->startOfMonth(),
                    $now->copy()->endOfMonth(),
                ])
                ->count(),
        ];
    }

    /**
     * @return array{issued: int, voided: int, issued_total: float, void_total: float}
     */
    public function serviceBillingSummary(?int $cashierId = null): array
    {
        $summarize = function (string $status) use ($cashierId): array {
            $row = DB::table('service_invoices')
                ->leftJoin('service_invoice_items', 'service_invoice_items.service_invoice_id', '=', 'service_invoices.id')
                ->where('service_invoices.status', $status)
                ->when($cashierId !== null, fn ($query) => $query->where('service_invoices.cashier_id', $cashierId))
                ->selectRaw('COUNT(DISTINCT service_invoices.id) invoices, COALESCE(SUM((service_invoice_items.quantity * service_invoice_items.unit_price) - service_invoice_items.discount_amount), 0) total')
                ->first();

            return [
                'invoices' => (int) ($row->invoices ?? 0),
                'total' => round((float) ($row->total ?? 0), 2),
            ];
        };

        $issued = $summarize('issued');
        $voided = $summarize('void');

        return [
            'issued' => $issued['invoices'],
            'voided' => $voided['invoices'],
            'issued_total' => $issued['total'],
            'void_total' => $voided['total'],
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function recentServiceJobs(int $limit = 5): array
    {
        $jobs = DB::table('service_jobs')
            ->join('customers', 'customers.id', '=', 'service_jobs.customer_id')
            ->leftJoin('service_types', 'service_types.id', '=', 'service_jobs.service_type_id')
            ->select(
                'service_jobs.id',
                'service_jobs.job_number',
                'service_jobs.title',
                'service_jobs.priority',
                'service_jobs.status',
                'service_jobs.scheduled_at',
                'service_jobs.created_at',
                'customers.first_name',
                'customers.last_name',
                'service_types.name as service_type',
            )
            ->orderByDesc('service_jobs.created_at')
            ->orderByDesc('service_jobs.id')
            ->limit($limit)
            ->get();

        $assignments = $this->activeTechniciansByJob($jobs->pluck('id')->all());

        return $jobs->map(function ($row) use ($assignments): array {
            $technicians = implode(', ', $assignments[(int) $row->id] ?? []);

            return [
                'id' => (int) $row->id,
                'job_number' => (string) $row->job_number,
                'title' => (string) $row->title,
                'customer' => trim("{$row->first_name} {$row->last_name}") ?: 'Unknown customer',
                'service_type' => (string) ($row->service_type ?? 'Service'),
                'priority' => (string) $row->priority,
                'status' => (string) $row->status,
                'technicians' => $technicians,
                'scheduled_at' => $row->scheduled_at ? Carbon::parse((string) $row->scheduled_at)->toIso8601String() : null,
                'created_at' => Carbon::parse((string) $row->created_at)->toIso8601String(),
            ];
        })->all();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function recentServiceInvoices(?int $cashierId = null, int $limit = 5): array
    {
        $totals = $this->serviceInvoiceTotalsSubquery();

        return DB::table('service_invoices')
            ->join('service_jobs', 'service_jobs.id', '=', 'service_invoices.service_job_id')
            ->join('customers', 'customers.id', '=', 'service_jobs.customer_id')
            ->leftJoinSub($totals, 'invoice_totals', 'invoice_totals.service_invoice_id', '=', 'service_invoices.id')
            ->select(
                'service_invoices.id',
                'service_invoices.invoice_number',
                'service_invoices.status',
                'service_invoices.billed_at',
                'service_jobs.job_number',
                'service_jobs.title as job_title',
                'customers.first_name',
                'customers.last_name',
            )
            ->selectRaw('COALESCE(invoice_totals.total, 0) as total')
            ->when($cashierId !== null, fn ($query) => $query->where('service_invoices.cashier_id', $cashierId))
            ->orderByDesc('service_invoices.billed_at')
            ->orderByDesc('service_invoices.id')
            ->limit($limit)
            ->get()
            ->map(fn ($row): array => [
                'id' => (int) $row->id,
                'invoice_number' => (string) $row->invoice_number,
                'job_number' => (string) $row->job_number,
                'job_title' => (string) $row->job_title,
                'customer' => trim("{$row->first_name} {$row->last_name}") ?: 'Unknown customer',
                'total' => round((float) $row->total, 2),
                'status' => (string) $row->status,
                'billed_at' => Carbon::parse((string) $row->billed_at)->toIso8601String(),
            ])
            ->all();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function serviceJobsReport(string $from, string $to): array
    {
        $jobs = DB::table('service_jobs')
            ->join('customers', 'customers.id', '=', 'service_jobs.customer_id')
            ->leftJoin('service_types', 'service_types.id', '=', 'service_jobs.service_type_id')
            ->select(
                'service_jobs.id',
                'service_jobs.job_number',
                'service_jobs.title',
                'service_jobs.priority',
                'service_jobs.status',
                'service_jobs.scheduled_at',
                'service_jobs.created_at',
                'customers.first_name',
                'customers.last_name',
                'service_types.name as service_type',
            )
            ->when($from !== '', fn ($query) => $query->whereDate('service_jobs.created_at', '>=', $from))
            ->when($to !== '', fn ($query) => $query->whereDate('service_jobs.created_at', '<=', $to))
            ->orderByDesc('service_jobs.created_at')
            ->orderByDesc('service_jobs.id')
            ->get();

        $assignments = $this->activeTechniciansByJob($jobs->pluck('id')->all());

        return $jobs->map(function ($row) use ($assignments): array {
            $technicians = implode(', ', $assignments[(int) $row->id] ?? []);

            return [
                'job_number' => (string) $row->job_number,
                'title' => (string) $row->title,
                'customer' => trim("{$row->first_name} {$row->last_name}") ?: 'Unknown customer',
                'service_type' => (string) ($row->service_type ?? ''),
                'priority' => (string) $row->priority,
                'status' => (string) $row->status,
                'technicians' => $technicians !== '' ? $technicians : 'Unassigned',
                'scheduled_at' => $row->scheduled_at ? Carbon::parse((string) $row->scheduled_at)->toIso8601String() : '',
                'created_at' => Carbon::parse((string) $row->created_at)->toIso8601String(),
            ];
        })->all();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function serviceInvoicesReport(string $from, string $to, ?int $cashierId = null): array
    {
        $totals = $this->serviceInvoiceTotalsSubquery();

        return DB::table('service_invoices')
            ->join('service_jobs', 'service_jobs.id', '=', 'service_invoices.service_job_id')
            ->join('customers', 'customers.id', '=', 'service_jobs.customer_id')
            ->join('users', 'users.id', '=', 'service_invoices.cashier_id')
            ->leftJoinSub($totals, 'invoice_totals', 'invoice_totals.service_invoice_id', '=', 'service_invoices.id')
            ->select(
                'service_invoices.invoice_number',
                'service_invoices.status',
                'service_invoices.billed_at',
                'service_jobs.job_number',
                'customers.first_name',
                'customers.last_name',
                'users.first_name as cashier_first_name',
                'users.last_name as cashier_last_name',
            )
            ->selectRaw('COALESCE(invoice_totals.total, 0) as total')
            ->when($from !== '', fn ($query) => $query->whereDate('service_invoices.billed_at', '>=', $from))
            ->when($to !== '', fn ($query) => $query->whereDate('service_invoices.billed_at', '<=', $to))
            ->when($cashierId !== null, fn ($query) => $query->where('service_invoices.cashier_id', $cashierId))
            ->orderByDesc('service_invoices.billed_at')
            ->orderByDesc('service_invoices.id')
            ->get()
            ->map(fn ($row): array => [
                'invoice_number' => (string) $row->invoice_number,
                'job_number' => (string) $row->job_number,
                'customer' => trim("{$row->first_name} {$row->last_name}") ?: 'Unknown customer',
                'cashier' => trim("{$row->cashier_first_name} {$row->cashier_last_name}") ?: 'Cashier',
                'status' => ucfirst((string) $row->status),
                'billed_at' => Carbon::parse((string) $row->billed_at)->toIso8601String(),
                'total' => round((float) $row->total, 2),
            ])
            ->all();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function technicianJobsReport(string $from, string $to, int $technicianId): array
    {
        return DB::table('service_jobs')
            ->join('customers', 'customers.id', '=', 'service_jobs.customer_id')
            ->leftJoin('service_types', 'service_types.id', '=', 'service_jobs.service_type_id')
            ->whereExists(function (QueryBuilder $query) use ($technicianId): void {
                $query->selectRaw('1')
                    ->from('service_job_assignments')
                    ->whereColumn('service_job_assignments.service_job_id', 'service_jobs.id')
                    ->where('service_job_assignments.technician_id', $technicianId)
                    ->whereNull('service_job_assignments.released_at');
            })
            ->when($from !== '', fn ($query) => $query->whereDate('service_jobs.created_at', '>=', $from))
            ->when($to !== '', fn ($query) => $query->whereDate('service_jobs.created_at', '<=', $to))
            ->orderByDesc('service_jobs.created_at')
            ->orderByDesc('service_jobs.id')
            ->get([
                'service_jobs.job_number',
                'service_jobs.title',
                'service_jobs.priority',
                'service_jobs.status',
                'service_jobs.scheduled_at',
                'service_jobs.created_at',
                'customers.first_name',
                'customers.last_name',
                'service_types.name as service_type',
            ])
            ->map(fn ($row): array => [
                'job_number' => (string) $row->job_number,
                'title' => (string) $row->title,
                'customer' => trim("{$row->first_name} {$row->last_name}") ?: 'Unknown customer',
                'service_type' => (string) ($row->service_type ?? ''),
                'priority' => (string) $row->priority,
                'status' => (string) $row->status,
                'scheduled_at' => $row->scheduled_at ? Carbon::parse((string) $row->scheduled_at)->toIso8601String() : '',
                'created_at' => Carbon::parse((string) $row->created_at)->toIso8601String(),
            ])
            ->all();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function technicianUsedItemsReport(string $from, string $to, int $technicianId): array
    {
        return DB::table('service_job_items')
            ->join('service_jobs', 'service_jobs.id', '=', 'service_job_items.service_job_id')
            ->join('customers', 'customers.id', '=', 'service_jobs.customer_id')
            ->join('products', 'products.id', '=', 'service_job_items.product_id')
            ->where('service_job_items.quantity', '>', 0)
            ->whereExists(function (QueryBuilder $query) use ($technicianId): void {
                $query->selectRaw('1')
                    ->from('service_job_assignments')
                    ->whereColumn('service_job_assignments.service_job_id', 'service_jobs.id')
                    ->where('service_job_assignments.technician_id', $technicianId)
                    ->whereNull('service_job_assignments.released_at');
            })
            ->when($from !== '', fn ($query) => $query->whereDate('service_jobs.created_at', '>=', $from))
            ->when($to !== '', fn ($query) => $query->whereDate('service_jobs.created_at', '<=', $to))
            ->orderByDesc('service_jobs.created_at')
            ->orderByDesc('service_jobs.id')
            ->orderBy('products.name')
            ->get([
                'service_jobs.job_number',
                'service_jobs.created_at',
                'customers.first_name',
                'customers.last_name',
                'products.name as product',
                'products.sku',
                'products.unit',
                'service_job_items.quantity',
            ])
            ->map(fn ($row): array => [
                'job_number' => (string) $row->job_number,
                'customer' => trim("{$row->first_name} {$row->last_name}") ?: 'Unknown customer',
                'product' => (string) $row->product,
                'sku' => (string) $row->sku,
                'quantity' => (int) $row->quantity,
                'unit' => (string) $row->unit,
                'created_at' => Carbon::parse((string) $row->created_at)->toIso8601String(),
            ])
            ->all();
    }

    /**
     * @param  array<int, int>  $jobIds
     * @return array<int, list<string>>
     */
    private function activeTechniciansByJob(array $jobIds): array
    {
        if ($jobIds === []) {
            return [];
        }

        return DB::table('service_job_assignments')
            ->join('users', 'users.id', '=', 'service_job_assignments.technician_id')
            ->whereIn('service_job_assignments.service_job_id', $jobIds)
            ->whereNull('service_job_assignments.released_at')
            ->orderBy('users.first_name')
            ->orderBy('users.last_name')
            ->get([
                'service_job_assignments.service_job_id',
                'users.first_name',
                'users.last_name',
            ])
            ->groupBy('service_job_id')
            ->map(fn ($rows): array => $rows
                ->map(fn ($row): string => trim("{$row->first_name} {$row->last_name}"))
                ->filter()
                ->values()
                ->all())
            ->all();
    }

    private function serviceInvoiceTotalsSubquery(): QueryBuilder
    {
        return DB::table('service_invoice_items')
            ->selectRaw('service_invoice_id, SUM((quantity * unit_price) - discount_amount) as total')
            ->groupBy('service_invoice_id');
    }

    /**
     * @param  array<int, array{key: string, label: string}>  $columns
     * @param  array<int, array<string, mixed>>  $rows
     * @param  list<string>  $meta
     */
    public function csv(array $columns, array $rows, string $filename, array $meta = [], string $footer = ''): StreamedResponse
    {
        $keys = array_column($columns, 'key');
        $labels = array_column($columns, 'label');

        return response()->streamDownload(function () use ($keys, $labels, $rows, $meta, $footer) {
            $handle = fopen('php://output', 'w');

            if ($handle === false) {
                return;
            }

            fwrite($handle, "\xEF\xBB\xBF");

            foreach ($meta as $line) {
                fputcsv($handle, [$line]);
            }

            if ($meta !== []) {
                fputcsv($handle, []);
            }

            fputcsv($handle, $labels);

            foreach ($rows as $row) {
                fputcsv($handle, array_map(
                    fn (string $key) => (string) ($row[$key] ?? ''),
                    $keys,
                ));
            }

            if ($footer !== '') {
                fputcsv($handle, []);
                fputcsv($handle, [$footer]);
            }

            fclose($handle);
        }, $filename, ['Content-Type' => 'text/csv']);
    }
}
