<?php

namespace App\Actions;

use Carbon\Carbon;
use Throwable;

class ReportExportFormatter
{
    /**
     * @var list<string>
     */
    private const MONEY_KEYS = [
        'gross',
        'net',
        'refunds',
        'tax',
        'discounts',
        'cost_value',
        'selling_value',
        'cost',
        'margin',
        'lot_cost',
        'lot_price',
        'average',
        'average_refund',
        'total',
        'issued_total',
        'void_total',
    ];

    /**
     * @var list<string>
     */
    private const NUMBER_KEYS = [
        'units_sold',
        'returned_qty',
        'net_units',
        'transactions',
        'quantity',
        'on_hand',
        'reorder_level',
        'returns_count',
        'products',
        'units',
        'count',
        'in',
        'out',
        'days',
        'cashiers',
        'items',
        'jobs',
        'open',
        'completed',
        'unassigned',
        'invoices',
        'issued',
        'voided',
        'in_progress',
    ];

    public function label(string $type): string
    {
        return match ($type) {
            'summary' => 'Sales summary',
            'products' => 'Sales by product',
            'cashiers' => 'Sales by cashier',
            'service_jobs' => 'Service jobs',
            'service_invoices' => 'Service invoices',
            'my_jobs' => 'My jobs',
            'used_items' => 'Items used',
            'inventory' => 'Inventory valuation',
            'low_stock' => 'Low stock',
            'movements' => 'Stock movements',
            'returns' => 'Returns',
            default => ucfirst(str_replace('_', ' ', $type)),
        };
    }

    public function description(string $type): string
    {
        return match ($type) {
            'summary' => 'Gross, refunds, tax, and net sales for the period.',
            'products' => 'Units, revenue, refunds, and margin per product.',
            'cashiers' => 'Transactions and gross sales per cashier.',
            'service_jobs' => 'Service jobs created in the period with status, schedule, and assigned technicians.',
            'service_invoices' => 'Issued and voided service invoices with billed totals.',
            'my_jobs' => 'Service jobs assigned to you in the period with status, schedule, and priority.',
            'used_items' => 'Parts and materials used on your assigned service jobs.',
            'inventory' => 'Units on hand with cost and selling value.',
            'low_stock' => 'Products at or below their reorder level.',
            'movements' => 'Stock ledger activity with batch costs and prices.',
            'returns' => 'Daily return counts and refund totals.',
            default => '',
        };
    }

    public function period(string $from, string $to): string
    {
        if ($from !== '' && $to !== '') {
            return "{$from} to {$to}";
        }

        if ($from !== '') {
            return "From {$from}";
        }

        if ($to !== '') {
            return "Until {$to}";
        }

        return 'All time';
    }

    /**
     * @param  array<string, mixed>  $row
     */
    public function isMoneyColumn(string $key, array $row): bool
    {
        if (in_array($key, self::MONEY_KEYS, true)) {
            return true;
        }

        return $key === 'value'
            && ! preg_match('/Transactions|Products|Units|Returns|Days|Cashiers/', (string) ($row['label'] ?? ''));
    }

    /**
     * @param  array<string, mixed>  $row
     */
    public function isNumberColumn(string $key, array $row): bool
    {
        if (in_array($key, self::NUMBER_KEYS, true)) {
            return true;
        }

        return $key === 'value'
            && (bool) preg_match('/Transactions|Products|Units|Returns|Days|Cashiers/', (string) ($row['label'] ?? ''));
    }

    public function isDateColumn(string $key): bool
    {
        return in_array($key, ['date', 'scheduled_at', 'billed_at', 'created_at'], true);
    }

    /**
     * @param  array<string, mixed>  $row
     */
    public function displayValue(string $key, mixed $value, array $row): string
    {
        if ($value === null || $value === '') {
            return '—';
        }

        if ($this->isMoneyColumn($key, $row)) {
            return '₱'.number_format((float) $value, 2);
        }

        if ($this->isNumberColumn($key, $row)) {
            return number_format((float) $value, 0);
        }

        if ($this->isDateColumn($key)) {
            return $this->dateLabel((string) $value);
        }

        return (string) $value;
    }

    /**
     * @param  array<string, mixed>  $result
     * @return array<int, array{label: string, value: string}>
     */
    public function kpis(array $result): array
    {
        $totals = is_array($result['totals'] ?? null) ? $result['totals'] : [];
        $value = fn (string $key): float => (float) ($totals[$key] ?? 0);
        $money = fn (string $key): string => '₱'.number_format($value($key), 2);
        $count = fn (string $key): string => number_format($value($key), 0);

        return match ((string) ($result['report'] ?? 'summary')) {
            'products' => [
                ['label' => 'Gross sales', 'value' => $money('gross')],
                ['label' => 'Refunds', 'value' => $money('refunds')],
                ['label' => 'Net sales', 'value' => $money('net')],
                ['label' => 'Margin', 'value' => $money('margin')],
            ],
            'cashiers' => [
                ['label' => 'Cashiers', 'value' => $count('cashiers')],
                ['label' => 'Transactions', 'value' => $count('transactions')],
                ['label' => 'Gross sales', 'value' => $money('gross')],
                [
                    'label' => 'Avg per sale',
                    'value' => '₱'.number_format(
                        $value('transactions') > 0
                            ? $value('gross') / $value('transactions')
                            : 0,
                        2,
                    ),
                ],
            ],
            'service_jobs' => [
                ['label' => 'Service jobs', 'value' => $count('jobs')],
                ['label' => 'Open jobs', 'value' => $count('open')],
                ['label' => 'Completed', 'value' => $count('completed')],
                ['label' => 'Unassigned', 'value' => $count('unassigned')],
            ],
            'service_invoices' => [
                ['label' => 'Invoices', 'value' => $count('invoices')],
                ['label' => 'Issued total', 'value' => $money('issued_total')],
                ['label' => 'Voided invoices', 'value' => $count('voided')],
                ['label' => 'Voided total', 'value' => $money('void_total')],
            ],
            'my_jobs' => [
                ['label' => 'Assigned jobs', 'value' => $count('jobs')],
                ['label' => 'Open jobs', 'value' => $count('open')],
                ['label' => 'In progress', 'value' => $count('in_progress')],
                ['label' => 'Completed', 'value' => $count('completed')],
            ],
            'used_items' => [
                ['label' => 'Item lines', 'value' => $count('items')],
                ['label' => 'Units used', 'value' => $count('units')],
                ['label' => 'Jobs', 'value' => $count('jobs')],
                ['label' => 'Products', 'value' => $count('products')],
            ],
            'inventory' => [
                ['label' => 'Products', 'value' => $count('products')],
                ['label' => 'Units on hand', 'value' => $count('units')],
                ['label' => 'Cost value', 'value' => $money('cost_value')],
                ['label' => 'Selling value', 'value' => $money('selling_value')],
            ],
            'low_stock' => [
                ['label' => 'Low stock items', 'value' => $count('items')],
                ['label' => 'Units on hand', 'value' => $count('units')],
            ],
            'movements' => [
                ['label' => 'Movements', 'value' => $count('count')],
                ['label' => 'Inbound units', 'value' => $count('in')],
                ['label' => 'Outbound units', 'value' => $count('out')],
                ['label' => 'Net change', 'value' => $count('net')],
            ],
            'returns' => [
                ['label' => 'Returns', 'value' => $count('returns_count')],
                ['label' => 'Refunds', 'value' => $money('refunds')],
                ['label' => 'Active days', 'value' => $count('days')],
                ['label' => 'Avg refund', 'value' => $money('average_refund')],
            ],
            default => [
                ['label' => 'Gross sales', 'value' => $money('gross')],
                ['label' => 'Refunds', 'value' => $money('refunds')],
                ['label' => 'Net sales', 'value' => $money('net')],
                ['label' => 'Average sale', 'value' => $money('average')],
            ],
        };
    }

    /**
     * @param  array<string, mixed>  $result
     * @return array<string, string>|null
     */
    public function totalsRow(array $result): ?array
    {
        $report = (string) ($result['report'] ?? '');

        if (in_array($report, ['summary', 'inventory', 'low_stock'], true)) {
            return null;
        }

        $totals = is_array($result['totals'] ?? null) ? $result['totals'] : [];
        $columns = $result['columns'] ?? [];
        $row = [];
        $hasValue = false;

        foreach ($columns as $index => $column) {
            $key = (string) $column['key'];

            if (array_key_exists($key, $totals)) {
                $row[$key] = $this->displayValue($key, $totals[$key], $totals);
                $hasValue = true;

                continue;
            }

            $row[$key] = $index === 0 ? 'TOTAL' : '';
        }

        return $hasValue ? $row : null;
    }

    private function dateLabel(string $value): string
    {
        try {
            $date = Carbon::parse($value);
        } catch (Throwable) {
            return $value;
        }

        return strlen($value) <= 10
            ? $date->format('M j, Y')
            : $date->format('M j, Y g:i A');
    }
}
