import { Table2 } from 'lucide-react';

import { Skeleton } from '@/components/ui/skeleton';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { formatMoney } from '@/lib/format-money';
import { cn } from '@/lib/utils';
import type { ReportResult } from '@/types/types';

type Props = {
    result: ReportResult | null;
    loading: boolean;
};

const moneyKeys = new Set([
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
]);

const numberKeys = new Set([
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
]);

const dateKeys = new Set([
    'date',
    'scheduled_at',
    'billed_at',
    'created_at',
]);

function isMoneyColumn(
    key: string,
    row: Record<string, string | number | null>,
): boolean {
    if (moneyKeys.has(key)) {
        return true;
    }

    return (
        key === 'value' &&
        !/Transactions|Products|Units|Returns|Days|Cashiers/.test(
            String(row.label ?? ''),
        )
    );
}

function isNumberColumn(
    key: string,
    row: Record<string, string | number | null>,
): boolean {
    if (numberKeys.has(key)) {
        return true;
    }

    return (
        key === 'value' &&
        /Transactions|Products|Units|Returns|Days|Cashiers/.test(
            String(row.label ?? ''),
        )
    );
}

function formatDate(value: string | number | null): string {
    if (value === null || value === '') {
        return '—';
    }

    const raw = String(value);
    const date = new Date(raw);

    if (Number.isNaN(date.getTime())) {
        return raw;
    }

    if (raw.length <= 10) {
        return date.toLocaleDateString('en-PH', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    }

    return date.toLocaleString('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    });
}

function formatCell(
    key: string,
    row: Record<string, string | number | null>,
): string {
    const value = row[key];

    if (value === null || value === undefined || value === '') {
        return '—';
    }

    if (isMoneyColumn(key, row)) {
        return `₱${formatMoney(Number(value))}`;
    }

    if (isNumberColumn(key, row)) {
        return Number(value).toLocaleString('en-PH');
    }

    if (dateKeys.has(key)) {
        return formatDate(value);
    }

    return String(value);
}

function cellClass(
    key: string,
    row: Record<string, string | number | null>,
): string {
    if (isMoneyColumn(key, row) || isNumberColumn(key, row)) {
        return 'text-right whitespace-nowrap tabular-nums';
    }

    if (
        [
            'notes',
            'product',
            'cashier',
            'title',
            'customer',
            'technicians',
            'job_number',
            'invoice_number',
        ].includes(key)
    ) {
        return 'whitespace-normal';
    }

    return 'whitespace-nowrap';
}

export default function ReportTable({ result, loading }: Props) {
    const columnCount = result?.columns.length ?? 5;
    const rows = result?.rows ?? [];

    if (!loading && rows.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-black/5 bg-[#F7F8F4] px-4 py-14 text-center dark:border-white/5 dark:bg-white/5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                    <Table2 className="h-5 w-5" />
                </span>
                <p className="text-sm font-medium">No data for this report</p>
                <p className="max-w-xs text-xs text-slate-500 dark:text-slate-400">
                    Try a different date range or report type.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-2">
            {columnCount > 3 && (
                <p className="text-[11px] text-slate-400 sm:hidden dark:text-slate-500">
                    Swipe horizontally to see all columns.
                </p>
            )}

            <div className="overflow-x-auto rounded-xl border border-black/5 dark:border-white/5">
                <Table className="min-w-max">
                    <TableHeader>
                        <TableRow className="border-black/5 bg-[#F7F8F4] hover:bg-[#F7F8F4] dark:border-white/5 dark:bg-white/5 dark:hover:bg-white/5">
                            {result?.columns.map((column) => (
                                <TableHead
                                    key={column.key}
                                    className={cn(
                                        'text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400',
                                        column.key === 'value' ||
                                            numberKeys.has(column.key) ||
                                            moneyKeys.has(column.key)
                                            ? 'text-right'
                                            : '',
                                    )}
                                >
                                    {column.label}
                                </TableHead>
                            ))}
                            {!result &&
                                Array.from({ length: columnCount }).map(
                                    (_, index) => (
                                        <TableHead key={index}>
                                            <Skeleton className="h-3 w-16" />
                                        </TableHead>
                                    ),
                                )}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading
                            ? Array.from({ length: 6 }).map((_, rowIndex) => (
                                  <TableRow
                                      key={rowIndex}
                                      className="border-black/5 dark:border-white/5"
                                  >
                                      {Array.from({
                                          length: columnCount,
                                      }).map((_, cellIndex) => (
                                          <TableCell key={cellIndex}>
                                              <Skeleton className="h-4 w-20" />
                                          </TableCell>
                                      ))}
                                  </TableRow>
                              ))
                            : result?.rows.map((row, index) => (
                                  <TableRow
                                      key={index}
                                      className="border-black/5 hover:bg-[#F7F8F4] dark:border-white/5 dark:hover:bg-white/5"
                                  >
                                      {result.columns.map((column) => (
                                          <TableCell
                                              key={column.key}
                                              className={cellClass(
                                                  column.key,
                                                  row,
                                              )}
                                          >
                                              {formatCell(column.key, row)}
                                          </TableCell>
                                      ))}
                                  </TableRow>
                              ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
