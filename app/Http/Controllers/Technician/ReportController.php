<?php

namespace App\Http\Controllers\Technician;

use App\Actions\ReportExcelExport;
use App\Actions\ReportExportFormatter;
use App\Actions\ReportQueries;
use App\Http\Controllers\Controller;
use App\Models\StoreSetting;
use Dompdf\Dompdf;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Facades\Auth;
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
        return inertia('Technician/Reports/Index');
    }

    public function data(Request $request): JsonResponse
    {
        return response()->json($this->build($this->filters($request), (int) Auth::id()));
    }

    public function pdf(Request $request): HttpResponse
    {
        $filters = $this->filters($request);
        $result = $this->build($filters, (int) Auth::id());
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
        $result = $this->build($filters, (int) Auth::id());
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
            'type' => ['required', Rule::in(['my_jobs', 'used_items'])],
            'date_from' => ['nullable', 'date'],
            'date_to' => ['nullable', 'date'],
        ]);
    }

    /**
     * @param  array<string, mixed>  $filters
     * @return array<string, mixed>
     */
    private function build(array $filters, int $technicianId): array
    {
        $type = (string) $filters['type'];
        $from = (string) ($filters['date_from'] ?? '');
        $to = (string) ($filters['date_to'] ?? '');

        if ($type === 'used_items') {
            $rows = $this->queries->technicianUsedItemsReport($from, $to, $technicianId);
            $units = array_sum(array_column($rows, 'quantity'));

            return [
                'report' => $type,
                'columns' => [
                    ['key' => 'job_number', 'label' => 'Job No.'],
                    ['key' => 'customer', 'label' => 'Customer'],
                    ['key' => 'product', 'label' => 'Product'],
                    ['key' => 'sku', 'label' => 'SKU'],
                    ['key' => 'quantity', 'label' => 'Quantity'],
                    ['key' => 'unit', 'label' => 'Unit'],
                    ['key' => 'created_at', 'label' => 'Job Date'],
                ],
                'rows' => $rows,
                'totals' => [
                    'items' => count($rows),
                    'units' => $units,
                    'jobs' => count(array_unique(array_column($rows, 'job_number'))),
                    'products' => count(array_unique(array_column($rows, 'product'))),
                    'quantity' => $units,
                ],
            ];
        }

        $rows = $this->queries->technicianJobsReport($from, $to, $technicianId);

        return [
            'report' => $type,
            'columns' => [
                ['key' => 'job_number', 'label' => 'Job No.'],
                ['key' => 'title', 'label' => 'Title'],
                ['key' => 'customer', 'label' => 'Customer'],
                ['key' => 'service_type', 'label' => 'Service Type'],
                ['key' => 'priority', 'label' => 'Priority'],
                ['key' => 'status', 'label' => 'Status'],
                ['key' => 'scheduled_at', 'label' => 'Scheduled'],
                ['key' => 'created_at', 'label' => 'Created'],
            ],
            'rows' => $rows,
            'totals' => [
                'jobs' => count($rows),
                'open' => count(array_filter($rows, fn ($row) => in_array($row['status'], ['pending', 'scheduled', 'in_progress', 'waiting_for_parts'], true))),
                'in_progress' => count(array_filter($rows, fn ($row) => $row['status'] === 'in_progress')),
                'completed' => count(array_filter($rows, fn ($row) => $row['status'] === 'completed')),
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
