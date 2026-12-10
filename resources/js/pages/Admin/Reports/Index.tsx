import { Head } from '@inertiajs/react';
import axios from 'axios';
import { Download } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { formatMoney } from '@/lib/format-money';
import type { ReportResult } from '@/types/types';

const reports = [
    { value: 'summary', label: 'Sales Summary' },
    { value: 'products', label: 'Sales by Product' },
    { value: 'cashiers', label: 'Sales by Cashier' },
    { value: 'inventory', label: 'Inventory Valuation' },
    { value: 'low_stock', label: 'Low Stock' },
    { value: 'movements', label: 'Stock Movements' },
    { value: 'returns', label: 'Returns' },
];

const moneyKeys = [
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
];

const isMoney = (key: string, row: Record<string, string | number | null>) => {
    if (moneyKeys.includes(key)) {
        return true;
    }

    if (key === 'value') {
        return !/Transactions|Products|Units|Returns/.test(
            String(row.label ?? ''),
        );
    }

    return false;
};

const labelFor = (value: string) =>
    reports.find((report) => report.value === value)?.label ?? value;

export default function Index() {
    const [type, setType] = useState('summary');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const [result, setResult] = useState<ReportResult | null>(null);
    const [loading, setLoading] = useState(true);

    const params = () => {
        const query = new URLSearchParams({ type });

        if (dateFrom) {
            query.set('date_from', dateFrom);
        }

        if (dateTo) {
            query.set('date_to', dateTo);
        }

        return query;
    };

    useEffect(() => {
        let active = true;
        setLoading(true);

        axios
            .get('/admin/reports/data', {
                params: Object.fromEntries(params()),
            })
            .then((res) => {
                if (active) {
                    setResult(res.data);
                }
            })
            .catch((error) => {
                console.error('Error fetching report:', error);
            })
            .finally(() => {
                if (active) {
                    setLoading(false);
                }
            });

        return () => {
            active = false;
        };
    }, [type, dateFrom, dateTo]);

    return (
        <>
            <Head title="Reports">
                <meta name="robots" content="noindex, nofollow" />
            </Head>
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="rounded-md border border-sidebar-border/70 p-4 dark:border-sidebar-border">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="space-y-1">
                            <Label htmlFor="report-type">Report</Label>
                            <Select value={type} onValueChange={setType}>
                                <SelectTrigger id="report-type">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {reports.map((report) => (
                                        <SelectItem
                                            key={report.value}
                                            value={report.value}
                                        >
                                            {report.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor="report-from">Date from</Label>
                            <Input
                                id="report-from"
                                type="date"
                                value={dateFrom}
                                onChange={(e) => setDateFrom(e.target.value)}
                            />
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor="report-to">Date to</Label>
                            <Input
                                id="report-to"
                                type="date"
                                value={dateTo}
                                onChange={(e) => setDateTo(e.target.value)}
                            />
                        </div>
                        <div className="flex items-end">
                            <Button asChild className="w-full">
                                <a
                                    href={`/admin/reports/export?${params().toString()}`}
                                >
                                    <Download className="mr-2 h-4 w-4" />
                                    Export CSV
                                </a>
                            </Button>
                        </div>
                    </div>
                </div>

                <div className="rounded-md border border-sidebar-border/70 p-4 dark:border-sidebar-border">
                    <h2 className="mb-3 text-sm font-semibold">
                        {labelFor(type)}
                    </h2>
                    {loading ? (
                        <div className="flex justify-center py-10">
                            <Spinner />
                        </div>
                    ) : result && result.rows.length > 0 ? (
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        {result.columns.map((column) => (
                                            <TableHead key={column.key}>
                                                {column.label}
                                            </TableHead>
                                        ))}
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {result.rows.map((row, index) => (
                                        <TableRow key={index}>
                                            {result.columns.map((column) => (
                                                <TableCell
                                                    key={column.key}
                                                    className={
                                                        isMoney(column.key, row)
                                                            ? 'tabular-nums'
                                                            : ''
                                                    }
                                                >
                                                    {isMoney(column.key, row)
                                                        ? `₱${formatMoney(
                                                              Number(
                                                                  row[
                                                                      column.key
                                                                  ] ?? 0,
                                                              ),
                                                          )}`
                                                        : String(
                                                              row[column.key] ??
                                                                  '',
                                                          ) || '—'}
                                                </TableCell>
                                            ))}
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    ) : (
                        <p className="py-10 text-center text-sm text-muted-foreground">
                            No data found for this report.
                        </p>
                    )}
                </div>
            </div>
        </>
    );
}

Index.layout = {
    breadcrumbs: [
        {
            title: 'Reports',
            href: '/admin/reports',
        },
    ],
};
