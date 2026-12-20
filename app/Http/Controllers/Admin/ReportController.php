<?php

namespace App\Http\Controllers\Admin;

use App\Actions\ReportExcelExport;
use App\Actions\ReportExportFormatter;
use App\Actions\ReportQueries;
use App\Http\Controllers\Controller;
use App\Models\StoreSetting;
use Dompdf\Dompdf;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Validation\Rule;
use Inertia\Response;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ReportController extends Controller
{
    public function __construct(
        public ReportQueries $queries,
        public ReportExportFormatter $formatter,
        public ReportExcelExport $excel,
    ) {}

    public function index(): Response
    {
        return inertia('Admin/Reports/Index');
    }

    public function data(Request $request): JsonResponse
    {
        return response()->json($this->build($this->filters($request)));
    }

    public function pdf(Request $request): HttpResponse
    {
        $filters = $this->filters($request);
        $result = $this->build($filters);
        $store = $this->store();
        $columns = [];
        $formattedRows = [];

        foreach ($result['columns'] as $column) {
            $key = (string) $column['key'];
            $rightAligned = $key === 'value';

            foreach ($result['rows'] as $row) {
                if ($this->formatter->isMoneyColumn($key, $row) || $this->formatter->isNumberColumn($key, $row)) {
                    $rightAligned = true;
                    break;
                }
            }

            $columns[] = [
                'key' => $key,
                'label' => (string) $column['label'],
                'align' => $rightAligned ? 'right' : 'left',
            ];
        }

        foreach ($result['rows'] as $source) {
            $row = [];

            foreach ($columns as $column) {
                $key = $column['key'];
                $row[$key] = $this->formatter->displayValue($key, $source[$key] ?? null, $source);
            }

            $formattedRows[] = $row;
        }

        $html = view('reports.pdf', [
            'store' => $store,
            'title' => $this->formatter->label((string) $filters['type']),
            'description' => $this->formatter->description((string) $filters['type']),
            'period' => $this->formatter->period(
                (string) ($filters['date_from'] ?? ''),
                (string) ($filters['date_to'] ?? ''),
            ),
            'generatedAt' => now()->format('M j, Y g:i A'),
            'columns' => $columns,
            'rows' => $formattedRows,
            'totalsRow' => $this->formatter->totalsRow($result),
            'kpis' => $this->formatter->kpis($result),
            'rowCount' => count($result['rows']),
            'reportType' => (string) $filters['type'],
        ])->render();

        $dompdf = new Dompdf([
            'defaultFont' => 'DejaVu Sans',
            'isRemoteEnabled' => false,
            'isHtml5ParserEnabled' => true,
            'chroot' => base_path(),
        ]);
        $dompdf->loadHtml($html, 'UTF-8');
        $dompdf->setPaper('a4', 'landscape');
        $dompdf->render();
        $dompdf->getCanvas()->page_text(
            40,
            565,
            'Page {PAGE_NUM} of {PAGE_COUNT}',
            'DejaVu Sans',
            7.5,
            [0.45, 0.5, 0.55],
        );

        return response($dompdf->output(), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'attachment; filename="'
                .$filters['type'].'-'.now()->format('Ymd').'.pdf"',
        ]);
    }

    public function excel(Request $request): BinaryFileResponse
    {
        $filters = $this->filters($request);
        $result = $this->build($filters);
        $spreadsheet = $this->excel->build($result, $filters, $this->store());
        $path = tempnam(sys_get_temp_dir(), 'report-');

        if ($path === false) {
            abort(500, 'Unable to create the report export.');
        }

        (new Xlsx($spreadsheet))->save($path);
        $spreadsheet->disconnectWorksheets();

        return response()
            ->download(
                $path,
                "{$filters['type']}-".now()->format('Ymd').'.xlsx',
                [
                    'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                ],
            )
            ->deleteFileAfterSend(true);
    }

    /**
     * @return array<string, mixed>
     */
    private function filters(Request $request): array
    {
        return $request->validate([
            'type' => ['required', Rule::in(['summary', 'products', 'cashiers', 'service_jobs', 'service_invoices', 'inventory', 'low_stock', 'movements', 'returns'])],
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
            $rows = $this->queries->salesByProduct($from, $to, null);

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

        if ($type === 'cashiers') {
            $rows = $this->queries->salesByCashier($from, $to);

            return [
                'report' => $type,
                'columns' => [
                    ['key' => 'cashier', 'label' => 'Cashier'],
                    ['key' => 'transactions', 'label' => 'Transactions'],
                    ['key' => 'gross', 'label' => 'Gross'],
                ],
                'rows' => $rows,
                'totals' => [
                    'cashiers' => count($rows),
                    'transactions' => array_sum(array_column($rows, 'transactions')),
                    'gross' => round((float) array_sum(array_column($rows, 'gross')), 2),
                ],
            ];
        }

        if ($type === 'service_jobs') {
            $rows = $this->queries->serviceJobsReport($from, $to);
            $unassigned = count(array_filter($rows, fn ($row) => $row['technicians'] === 'Unassigned'));
            $open = count(array_filter($rows, fn ($row) => in_array($row['status'], ['pending', 'scheduled', 'in_progress', 'waiting_for_parts'], true)));
            $completed = count(array_filter($rows, fn ($row) => $row['status'] === 'completed'));

            return [
                'report' => $type,
                'columns' => [
                    ['key' => 'job_number', 'label' => 'Job No.'],
                    ['key' => 'title', 'label' => 'Title'],
                    ['key' => 'customer', 'label' => 'Customer'],
                    ['key' => 'service_type', 'label' => 'Service Type'],
                    ['key' => 'priority', 'label' => 'Priority'],
                    ['key' => 'status', 'label' => 'Status'],
                    ['key' => 'technicians', 'label' => 'Technicians'],
                    ['key' => 'scheduled_at', 'label' => 'Scheduled'],
                    ['key' => 'created_at', 'label' => 'Created'],
                ],
                'rows' => $rows,
                'totals' => [
                    'jobs' => count($rows),
                    'open' => $open,
                    'completed' => $completed,
                    'unassigned' => $unassigned,
                ],
            ];
        }

        if ($type === 'service_invoices') {
            return $this->serviceInvoiceResult(
                $this->queries->serviceInvoicesReport($from, $to),
            );
        }

        if ($type === 'returns') {
            $rows = $this->queries->returns($from, $to, null);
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

        if ($type === 'low_stock') {
            $rows = $this->queries->lowStock();

            return [
                'report' => $type,
                'columns' => [
                    ['key' => 'product', 'label' => 'Product'],
                    ['key' => 'sku', 'label' => 'SKU'],
                    ['key' => 'on_hand', 'label' => 'On Hand'],
                    ['key' => 'reorder_level', 'label' => 'Reorder Level'],
                ],
                'rows' => $rows,
                'totals' => [
                    'items' => count($rows),
                    'units' => array_sum(array_column($rows, 'on_hand')),
                ],
            ];
        }

        $rows = $this->queries->stockMovements($from, $to, $productId, $movementType);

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
            'rows' => $rows,
            'totals' => [
                'count' => count($rows),
                'in' => array_sum(array_filter(array_column($rows, 'quantity'), fn ($quantity) => $quantity > 0)),
                'out' => abs(array_sum(array_filter(array_column($rows, 'quantity'), fn ($quantity) => $quantity < 0))),
                'net' => array_sum(array_column($rows, 'quantity')),
            ],
        ];
    }

    /**
     * @param  array<int, array<string, mixed>>  $rows
     * @return array<string, mixed>
     */
    private function serviceInvoiceResult(array $rows): array
    {
        $voided = count(array_filter($rows, fn ($row) => $row['status'] === 'Void'));
        $issuedTotal = round((float) array_sum(array_map(
            fn ($row) => $row['status'] === 'Issued' ? (float) $row['total'] : 0.0,
            $rows,
        )), 2);
        $voidTotal = round((float) array_sum(array_map(
            fn ($row) => $row['status'] === 'Void' ? (float) $row['total'] : 0.0,
            $rows,
        )), 2);

        return [
            'report' => 'service_invoices',
            'columns' => [
                ['key' => 'invoice_number', 'label' => 'Invoice'],
                ['key' => 'job_number', 'label' => 'Job No.'],
                ['key' => 'customer', 'label' => 'Customer'],
                ['key' => 'cashier', 'label' => 'Cashier'],
                ['key' => 'status', 'label' => 'Status'],
                ['key' => 'billed_at', 'label' => 'Billed'],
                ['key' => 'total', 'label' => 'Total'],
            ],
            'rows' => $rows,
            'totals' => [
                'invoices' => count($rows),
                'issued' => count($rows) - $voided,
                'voided' => $voided,
                'issued_total' => $issuedTotal,
                'void_total' => $voidTotal,
                'total' => round($issuedTotal + $voidTotal, 2),
            ],
        ];
    }

    private function store(): ?StoreSetting
    {
        return StoreSetting::query()->first([
            'store_name',
            'address_line1',
            'address_line2',
            'city',
            'province',
            'postal_code',
            'country',
            'phone',
            'email',
            'tin',
            'currency',
            'tax_rate',
            'prices_include_tax',
            'receipt_footer',
        ]);
    }
}
