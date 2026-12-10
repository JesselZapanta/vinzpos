<?php

namespace App\Http\Controllers\Cashier;

use App\Actions\ReportQueries;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    public function __construct(public ReportQueries $queries) {}

    public function index(): Response
    {
        return inertia('Cashier/Reports/Index');
    }

    public function data(Request $request): JsonResponse
    {
        return response()->json($this->build($this->filters($request)));
    }

    public function export(Request $request): StreamedResponse
    {
        $filters = $this->filters($request);
        $result = $this->build($filters);

        return $this->queries->csv(
            $result['columns'],
            $result['rows'],
            "{$filters['type']}-".now()->format('Ymd').'.csv',
        );
    }

    /**
     * @return array<string, mixed>
     */
    private function filters(Request $request): array
    {
        return $request->validate([
            'type' => ['required', Rule::in(['summary', 'products', 'returns'])],
            'date_from' => ['nullable', 'date'],
            'date_to' => ['nullable', 'date'],
        ]);
    }

    /**
     * @param  array<string, mixed>  $filters
     * @return array<string, mixed>
     */
    private function build(array $filters): array
    {
        $type = (string) $filters['type'];
        $from = (string) ($filters['date_from'] ?? '');
        $to = (string) ($filters['date_to'] ?? '');
        $cashierId = (int) Auth::id();

        if ($type === 'summary') {
            $totals = $this->queries->summary($from, $to, $cashierId);
            $totals['average'] = $totals['transactions'] > 0
                ? round($totals['gross'] / $totals['transactions'], 2)
                : 0.0;

            return [
                'report' => $type,
                'columns' => [
                    ['key' => 'label', 'label' => 'Metric'],
                    ['key' => 'value', 'label' => 'Value'],
                ],
                'rows' => [
                    ['label' => 'Gross sales', 'value' => $totals['gross']],
                    ['label' => 'Discounts', 'value' => $totals['discounts']],
                    ['label' => 'Tax', 'value' => $totals['tax']],
                    ['label' => 'Refunds', 'value' => $totals['refunds']],
                    ['label' => 'Net sales', 'value' => $totals['net']],
                    ['label' => 'Transactions', 'value' => $totals['transactions']],
                    ['label' => 'Average sale', 'value' => $totals['average']],
                ],
                'totals' => $totals,
            ];
        }

        if ($type === 'products') {
            $rows = $this->queries->salesByProduct($from, $to, $cashierId);

            return [
                'report' => $type,
                'columns' => [
                    ['key' => 'product', 'label' => 'Product'],
                    ['key' => 'sku', 'label' => 'SKU'],
                    ['key' => 'units_sold', 'label' => 'Units Sold'],
                    ['key' => 'returned_qty', 'label' => 'Returned'],
                    ['key' => 'net_units', 'label' => 'Net Units'],
                    ['key' => 'gross', 'label' => 'Gross'],
                    ['key' => 'refunds', 'label' => 'Refunds'],
                    ['key' => 'net', 'label' => 'Net'],
                    ['key' => 'cost', 'label' => 'Cost'],
                    ['key' => 'margin', 'label' => 'Margin'],
                ],
                'rows' => $rows,
                'totals' => [
                    'products' => count($rows),
                    'units_sold' => array_sum(array_column($rows, 'units_sold')),
                    'returned_qty' => array_sum(array_column($rows, 'returned_qty')),
                    'net_units' => array_sum(array_column($rows, 'net_units')),
                    'gross' => round((float) array_sum(array_column($rows, 'gross')), 2),
                    'refunds' => round((float) array_sum(array_column($rows, 'refunds')), 2),
                    'net' => round((float) array_sum(array_column($rows, 'net')), 2),
                    'cost' => round((float) array_sum(array_column($rows, 'cost')), 2),
                    'margin' => round((float) array_sum(array_column($rows, 'margin')), 2),
                ],
            ];
        }

        $rows = $this->queries->returns($from, $to, $cashierId);
        $refunds = round((float) array_sum(array_column($rows, 'refunds')), 2);
        $returnsCount = array_sum(array_column($rows, 'returns_count'));

        return [
            'report' => $type,
            'columns' => [
                ['key' => 'date', 'label' => 'Date'],
                ['key' => 'returns_count', 'label' => 'Returns'],
                ['key' => 'refunds', 'label' => 'Refunds'],
            ],
            'rows' => $rows,
            'totals' => [
                'days' => count($rows),
                'returns_count' => $returnsCount,
                'refunds' => $refunds,
                'average_refund' => $returnsCount > 0
                    ? round($refunds / $returnsCount, 2)
                    : 0.0,
            ],
        ];
    }
}
