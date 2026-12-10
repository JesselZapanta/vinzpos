<?php

namespace App\Http\Controllers\Admin;

use App\Actions\ReportQueries;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    public function __construct(public ReportQueries $queries) {}

    public function index(): Response
    {
        return inertia('Admin/Reports/Index');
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
            'type' => ['required', Rule::in(['summary', 'products', 'cashiers', 'inventory', 'low_stock', 'movements', 'returns'])],
            'date_from' => ['nullable', 'date'],
            'date_to' => ['nullable', 'date'],
            'product_id' => ['nullable', 'integer', 'exists:products,id'],
            'movement_type' => ['nullable', 'string', 'max:50'],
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
        $productId = isset($filters['product_id']) ? (int) $filters['product_id'] : null;
        $movementType = isset($filters['movement_type']) ? (string) $filters['movement_type'] : null;

        if ($type === 'summary') {
            $totals = $this->queries->summary($from, $to, null);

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

        if ($type === 'inventory') {
            $totals = $this->queries->inventory();

            return [
                'report' => $type,
                'columns' => [
                    ['key' => 'label', 'label' => 'Metric'],
                    ['key' => 'value', 'label' => 'Value'],
                ],
                'rows' => [
                    ['label' => 'Products', 'value' => $totals['products']],
                    ['label' => 'Units on hand', 'value' => $totals['units']],
                    ['label' => 'Cost value', 'value' => $totals['cost_value']],
                    ['label' => 'Selling value', 'value' => $totals['selling_value']],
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
                'rows' => $this->queries->salesByProduct($from, $to, null),
                'totals' => null,
            ];
        }

        if ($type === 'cashiers') {
            return [
                'report' => $type,
                'columns' => [
                    ['key' => 'cashier', 'label' => 'Cashier'],
                    ['key' => 'transactions', 'label' => 'Transactions'],
                    ['key' => 'gross', 'label' => 'Gross'],
                ],
                'rows' => $this->queries->salesByCashier($from, $to),
                'totals' => null,
            ];
        }

        if ($type === 'returns') {
            return [
                'report' => $type,
                'columns' => [
                    ['key' => 'date', 'label' => 'Date'],
                    ['key' => 'returns_count', 'label' => 'Returns'],
                    ['key' => 'refunds', 'label' => 'Refunds'],
                ],
                'rows' => $this->queries->returns($from, $to, null),
                'totals' => null,
            ];
        }

        if ($type === 'low_stock') {
            return [
                'report' => $type,
                'columns' => [
                    ['key' => 'product', 'label' => 'Product'],
                    ['key' => 'sku', 'label' => 'SKU'],
                    ['key' => 'on_hand', 'label' => 'On Hand'],
                    ['key' => 'reorder_level', 'label' => 'Reorder Level'],
                ],
                'rows' => $this->queries->lowStock(),
                'totals' => null,
            ];
        }

        return [
            'report' => $type,
            'columns' => [
                ['key' => 'date', 'label' => 'Date'],
                ['key' => 'product', 'label' => 'Product'],
                ['key' => 'sku', 'label' => 'SKU'],
                ['key' => 'type', 'label' => 'Type'],
                ['key' => 'quantity', 'label' => 'Quantity'],
                ['key' => 'batch', 'label' => 'Batch'],
                ['key' => 'lot_cost', 'label' => 'Lot Cost'],
                ['key' => 'lot_price', 'label' => 'Lot Price'],
                ['key' => 'user', 'label' => 'User'],
                ['key' => 'notes', 'label' => 'Notes'],
            ],
            'rows' => $this->queries->stockMovements($from, $to, $productId, $movementType),
            'totals' => null,
        ];
    }
}
