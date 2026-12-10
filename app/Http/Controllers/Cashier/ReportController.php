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
                ],
                'totals' => $totals,
            ];
        }

        if ($type === 'products') {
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
                'rows' => $this->queries->salesByProduct($from, $to, $cashierId),
                'totals' => null,
            ];
        }

        return [
            'report' => $type,
            'columns' => [
                ['key' => 'date', 'label' => 'Date'],
                ['key' => 'returns_count', 'label' => 'Returns'],
                ['key' => 'refunds', 'label' => 'Refunds'],
            ],
            'rows' => $this->queries->returns($from, $to, $cashierId),
            'totals' => null,
        ];
    }
}
