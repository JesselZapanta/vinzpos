<?php

namespace App\Actions;

use App\Models\StoreSetting;
use PhpOffice\PhpSpreadsheet\Cell\Coordinate;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Worksheet\PageSetup;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class ReportExcelExport
{
    private const NAVY = 'FF0B1220';

    private const BLUE = 'FF0B4EA2';

    private const YELLOW = 'FFFFD400';

    private const LIGHT = 'FFF7F8F4';

    private const AMBER_LIGHT = 'FFFFF4C2';

    private const BORDER = 'FFE2E8F0';

    private const SLATE = 'FF64748B';

    private const WHITE = 'FFFFFFFF';

    private const MUTED = 'FFCBD5E1';

    private const CURRENCY_FORMAT = '"₱"#,##0.00';

    private const NUMBER_FORMAT = '#,##0';

    /**
     * @var list<string>
     */
    private const KPI_FILLS = ['FFEDF3FF', 'FFFFF4C2', 'FFECFDF5', 'FFF1F5F9'];

    public function __construct(public ReportExportFormatter $formatter) {}

    /**
     * @param  array<string, mixed>  $result
     * @param  array<string, mixed>  $filters
     */
    public function build(array $result, array $filters, ?StoreSetting $store): Spreadsheet
    {
        $spreadsheet = new Spreadsheet;
        $sheet = $spreadsheet->getActiveSheet();
        $sheet->setTitle($this->sheetTitle($this->formatter->label((string) $filters['type'])));
        $sheet->setShowGridlines(false);

        $columns = $result['columns'] ?? [];
        $columnCount = max(count($columns), 1);
        $kpiColumns = max($columnCount, 4);
        $lastColumn = Coordinate::stringFromColumnIndex($kpiColumns);
        $lastTableColumn = Coordinate::stringFromColumnIndex($columnCount);

        $this->buildHeader(
            $spreadsheet,
            $lastColumn,
            $store,
            (string) $filters['type'],
            (string) ($filters['date_from'] ?? ''),
            (string) ($filters['date_to'] ?? ''),
        );

        $kpis = $this->formatter->kpis($result);
        $tableStart = 5;

        if ($kpis !== []) {
            $this->buildKpis($sheet, $kpis, $kpiColumns);
            $tableStart = 8;
        }

        $lastRow = $this->buildTable(
            $sheet,
            $columns,
            $result,
            $tableStart,
            $lastTableColumn,
        );

        $this->setColumnWidths($sheet, $columns, $columnCount);
        $this->buildFooter(
            $sheet,
            $lastRow + 2,
            $lastTableColumn,
            $store,
            $this->formatter->description((string) $filters['type']),
        );

        $sheet->getPageSetup()
            ->setOrientation(PageSetup::ORIENTATION_LANDSCAPE)
            ->setFitToWidth(1)
            ->setFitToHeight(0);

        return $spreadsheet;
    }

    private function buildHeader(
        Spreadsheet $spreadsheet,
        string $lastColumn,
        ?StoreSetting $store,
        string $type,
        string $from,
        string $to,
    ): void {
        $sheet = $spreadsheet->getActiveSheet();

        $sheet->mergeCells("A1:{$lastColumn}1");
        $sheet->setCellValue('A1', $store?->store_name ?? config('app.name'));
        $sheet->getRowDimension(1)->setRowHeight(32);
        $sheet->getStyle("A1:{$lastColumn}1")->applyFromArray([
            'font' => ['bold' => true, 'size' => 16, 'color' => ['argb' => self::WHITE]],
            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['argb' => self::NAVY]],
            'alignment' => ['vertical' => Alignment::VERTICAL_CENTER],
        ]);

        $sheet->mergeCells("A2:{$lastColumn}2");
        $sheet->setCellValue(
            'A2',
            'POS & Inventory report  ·  '.$this->formatter->label($type)
                .'  ·  '.$this->formatter->period($from, $to)
                .'  ·  Generated '.now()->format('M j, Y g:i A'),
        );
        $sheet->getRowDimension(2)->setRowHeight(20);
        $sheet->getStyle("A2:{$lastColumn}2")->applyFromArray([
            'font' => ['size' => 8.5, 'color' => ['argb' => self::MUTED]],
            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['argb' => self::NAVY]],
            'alignment' => ['vertical' => Alignment::VERTICAL_CENTER],
        ]);

        $sheet->mergeCells("A3:{$lastColumn}3");
        $sheet->getRowDimension(3)->setRowHeight(4);
        $sheet->getStyle("A3:{$lastColumn}3")->applyFromArray([
            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['argb' => self::YELLOW]],
        ]);
        $sheet->getRowDimension(4)->setRowHeight(6);
    }

    /**
     * @param  array<int, array{label: string, value: string}>  $kpis
     */
    private function buildKpis(Worksheet $sheet, array $kpis, int $width): void
    {
        $count = count($kpis);

        foreach ($kpis as $index => $kpi) {
            $start = (int) floor($index * $width / $count) + 1;
            $end = (int) floor(($index + 1) * $width / $count);
            $end = max($end, $start);
            $startLetter = Coordinate::stringFromColumnIndex($start);
            $endLetter = Coordinate::stringFromColumnIndex($end);
            $fill = self::KPI_FILLS[$index % count(self::KPI_FILLS)];

            $sheet->mergeCells("{$startLetter}5:{$endLetter}5");
            $sheet->setCellValue("{$startLetter}5", strtoupper($kpi['label']));
            $sheet->mergeCells("{$startLetter}6:{$endLetter}6");
            $sheet->setCellValue("{$startLetter}6", $this->kpiNumericValue($kpi['value']));

            if ($this->isCurrencyString($kpi['value'])) {
                $sheet->getStyle("{$startLetter}6")
                    ->getNumberFormat()
                    ->setFormatCode(self::CURRENCY_FORMAT);
            } elseif ($this->isNumericString($kpi['value'])) {
                $sheet->getStyle("{$startLetter}6")
                    ->getNumberFormat()
                    ->setFormatCode(self::NUMBER_FORMAT);
            }

            $range = "{$startLetter}5:{$endLetter}6";
            $sheet->getStyle($range)->applyFromArray([
                'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['argb' => $fill]],
                'borders' => ['allBorders' => ['borderStyle' => Border::BORDER_THIN, 'color' => ['argb' => self::BORDER]]],
            ]);
            $sheet->getStyle("{$startLetter}5:{$endLetter}5")->applyFromArray([
                'font' => ['bold' => true, 'size' => 7.5, 'color' => ['argb' => self::SLATE]],
                'alignment' => ['vertical' => Alignment::VERTICAL_BOTTOM],
            ]);
            $sheet->getStyle("{$startLetter}6:{$endLetter}6")->applyFromArray([
                'font' => ['bold' => true, 'size' => 13, 'color' => ['argb' => self::NAVY]],
                'alignment' => ['vertical' => Alignment::VERTICAL_CENTER, 'horizontal' => Alignment::HORIZONTAL_RIGHT],
            ]);
        }

        $sheet->getRowDimension(5)->setRowHeight(16);
        $sheet->getRowDimension(6)->setRowHeight(26);
        $sheet->getRowDimension(7)->setRowHeight(6);
    }

    /**
     * @param  array<int, array{key: string, label: string}>  $columns
     * @param  array<string, mixed>  $result
     */
    private function buildTable(Worksheet $sheet, array $columns, array $result, int $startRow, string $lastColumn): int
    {
        $headerRow = $startRow;

        foreach ($columns as $index => $column) {
            $letter = Coordinate::stringFromColumnIndex($index + 1);
            $sheet->setCellValue("{$letter}{$headerRow}", (string) $column['label']);
        }

        $sheet->getStyle("A{$headerRow}:{$lastColumn}{$headerRow}")->applyFromArray([
            'font' => ['bold' => true, 'size' => 8, 'color' => ['argb' => self::WHITE]],
            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['argb' => self::BLUE]],
            'alignment' => ['vertical' => Alignment::VERTICAL_CENTER],
        ]);
        $sheet->getRowDimension($headerRow)->setRowHeight(22);

        $rows = $result['rows'] ?? [];
        $totals = is_array($result['totals'] ?? null) ? $result['totals'] : [];
        $hasTotals = $this->formatter->totalsRow($result) !== null;
        $rowNumber = $headerRow + 1;

        foreach ($rows as $rowIndex => $source) {
            foreach ($columns as $index => $column) {
                $letter = Coordinate::stringFromColumnIndex($index + 1);
                $key = (string) $column['key'];
                $cell = "{$letter}{$rowNumber}";
                $raw = $source[$key] ?? null;
                $money = $this->formatter->isMoneyColumn($key, $source);
                $number = $this->formatter->isNumberColumn($key, $source);

                if ($money) {
                    $sheet->setCellValue($cell, (float) $raw);
                    $sheet->getStyle($cell)->getNumberFormat()->setFormatCode(self::CURRENCY_FORMAT);
                } elseif ($number) {
                    $sheet->setCellValue($cell, (int) $raw);
                    $sheet->getStyle($cell)->getNumberFormat()->setFormatCode(self::NUMBER_FORMAT);
                } elseif ($this->formatter->isDateColumn($key)) {
                    $sheet->setCellValue($cell, $this->formatter->displayValue($key, $raw, $source));
                } else {
                    $sheet->setCellValue($cell, (string) ($raw ?? ''));
                }

                $sheet->getStyle($cell)->getAlignment()->setVertical(Alignment::VERTICAL_TOP);
                $sheet->getStyle($cell)->getAlignment()->setHorizontal(
                    $money || $number ? Alignment::HORIZONTAL_RIGHT : Alignment::HORIZONTAL_LEFT,
                );
                $sheet->getStyle($cell)->getAlignment()->setWrapText(in_array($key, ['notes', 'product', 'title', 'customer', 'technicians'], true));
            }

            $range = "A{$rowNumber}:{$lastColumn}{$rowNumber}";

            if ($rowIndex % 2 === 1) {
                $sheet->getStyle($range)->getFill()
                    ->setFillType(Fill::FILL_SOLID)
                    ->getStartColor()->setARGB(self::LIGHT);
            }

            $sheet->getStyle($range)->getBorders()->getBottom()->setBorderStyle(Border::BORDER_THIN);
            $sheet->getStyle($range)->getBorders()->getBottom()->getColor()->setARGB(self::BORDER);
            $sheet->getStyle($range)->getFont()->setSize(8.5);

            $rowNumber++;
        }

        if ($hasTotals) {
            foreach ($columns as $index => $column) {
                $letter = Coordinate::stringFromColumnIndex($index + 1);
                $key = (string) $column['key'];
                $cell = "{$letter}{$rowNumber}";

                if (array_key_exists($key, $totals)) {
                    $value = $totals[$key];
                    $sheet->setCellValue($cell, (float) $value);

                    if ($this->formatter->isMoneyColumn($key, $totals)) {
                        $sheet->getStyle($cell)->getNumberFormat()->setFormatCode(self::CURRENCY_FORMAT);
                    } elseif ($this->formatter->isNumberColumn($key, $totals)) {
                        $sheet->getStyle($cell)->getNumberFormat()->setFormatCode(self::NUMBER_FORMAT);
                    }
                } elseif ($index === 0) {
                    $sheet->setCellValue($cell, 'TOTAL');
                }

                $sheet->getStyle($cell)->getAlignment()->setHorizontal(
                    array_key_exists($key, $totals) ? Alignment::HORIZONTAL_RIGHT : Alignment::HORIZONTAL_LEFT,
                );
            }

            $range = "A{$rowNumber}:{$lastColumn}{$rowNumber}";
            $sheet->getStyle($range)->applyFromArray([
                'font' => ['bold' => true, 'size' => 8.5, 'color' => ['argb' => self::NAVY]],
                'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['argb' => self::AMBER_LIGHT]],
                'borders' => [
                    'top' => ['borderStyle' => Border::BORDER_MEDIUM, 'color' => ['argb' => self::NAVY]],
                    'bottom' => ['borderStyle' => Border::BORDER_MEDIUM, 'color' => ['argb' => self::NAVY]],
                ],
            ]);
            $rowNumber++;
        }

        if ($rows !== []) {
            $sheet->setAutoFilter("A{$headerRow}:{$lastColumn}".($rowNumber - ($hasTotals ? 2 : 1)));
        }

        $sheet->freezePane('A'.($headerRow + 1));

        return $rowNumber - 1;
    }

    /**
     * @param  array<int, array{key: string, label: string}>  $columns
     */
    private function setColumnWidths(Worksheet $sheet, array $columns, int $columnCount): void
    {
        foreach ($columns as $index => $column) {
            $letter = Coordinate::stringFromColumnIndex($index + 1);
            $max = mb_strlen((string) $column['label']);

            if ($column['key'] === 'notes') {
                $max = 42;
            } elseif (in_array($column['key'], ['product', 'title'], true)) {
                $max = 30;
            } elseif (in_array($column['key'], ['customer', 'technicians'], true)) {
                $max = 26;
            } elseif ($this->formatter->isDateColumn($column['key'])) {
                $max = 22;
            } elseif (in_array($column['key'], ['gross', 'net', 'refunds', 'cost', 'margin', 'lot_cost', 'lot_price', 'total', 'issued_total', 'void_total'], true)) {
                $max = 17;
            }

            $sheet->getColumnDimension($letter)->setWidth(min(max($max + 4, 12), 46));
        }

        for ($index = 1; $index <= min($columnCount, 4); $index++) {
            $letter = Coordinate::stringFromColumnIndex($index);
            $sheet->getColumnDimension($letter)->setWidth(
                max((float) $sheet->getColumnDimension($letter)->getWidth(), 20),
            );
        }

        for ($index = $columnCount + 1; $index <= max($columnCount, 4); $index++) {
            $sheet->getColumnDimension(Coordinate::stringFromColumnIndex($index))->setWidth(20);
        }
    }

    private function buildFooter(
        Worksheet $sheet,
        int $row,
        string $lastColumn,
        ?StoreSetting $store,
        string $description,
    ): void {
        $sheet->mergeCells("A{$row}:{$lastColumn}{$row}");
        $sheet->setCellValue(
            "A{$row}",
            $description.'  ·  Generated by '.($store?->store_name ?? config('app.name')).' POS & Inventory.',
        );
        $sheet->getStyle("A{$row}:{$lastColumn}{$row}")->applyFromArray([
            'font' => ['size' => 8, 'color' => ['argb' => self::SLATE]],
            'alignment' => ['wrapText' => true, 'vertical' => Alignment::VERTICAL_TOP],
        ]);
        $sheet->getRowDimension($row)->setRowHeight(24);
    }

    private function kpiNumericValue(string $value): float|int|string
    {
        if ($this->isCurrencyString($value)) {
            return (float) str_replace(['₱', ','], '', $value);
        }

        if ($this->isNumericString($value)) {
            return (int) str_replace(',', '', $value);
        }

        return $value;
    }

    private function isCurrencyString(string $value): bool
    {
        return str_starts_with($value, '₱');
    }

    private function isNumericString(string $value): bool
    {
        return is_numeric(str_replace(',', '', $value));
    }

    private function sheetTitle(string $label): string
    {
        $title = preg_replace('/[\\\\\\/\\?\\*\\[\\]:]/', ' ', $label) ?? $label;

        return mb_substr(trim($title), 0, 31) ?: 'Report';
    }
}
