import { Head } from '@inertiajs/react';
import axios from 'axios';
import {
    ArrowDownToLine,
    ArrowLeftRight,
    ArrowUpFromLine,
    Banknote,
    Boxes,
    CalendarDays,
    Package,
    ReceiptText,
    Scale,
    TrendingUp,
    TriangleAlert,
    Undo2,
    Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { formatMoney } from '@/lib/format-money';
import { reports as adminReports } from '@/routes/admin';
import type { ReportResult } from '@/types/types';

import ReportKpis, { type ReportKpi } from './ReportKpis';
import ReportTable from './ReportTable';
import ReportToolbar from './ReportToolbar';
import ReportTypeTabs from './ReportTypeTabs';
import {
    activePreset,
    rangeLabel,
    reportFor,
    presetRange,
    type DatePreset,
    type ReportType,
} from './reports';

function kpisFor(result: ReportResult | null): ReportKpi[] {
    if (!result?.totals) {
        return [];
    }

    const totals = result.totals;
    const value = (key: string) => Number(totals[key] ?? 0);
    const money = (key: string) => `₱${formatMoney(value(key))}`;
    const count = (key: string) => value(key).toLocaleString('en-PH');

    switch (result.report) {
        case 'products':
            return [
                {
                    label: 'Gross sales',
                    value: money('gross'),
                    icon: Banknote,
                    tone: 'bg-[#FFF4C2] text-[#0B1220] dark:bg-[#FFD400]/15 dark:text-[#FFD400]',
                },
                {
                    label: 'Refunds',
                    value: money('refunds'),
                    icon: Undo2,
                    tone: 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300',
                },
                {
                    label: 'Net sales',
                    value: money('net'),
                    icon: TrendingUp,
                    tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300',
                },
                {
                    label: 'Margin',
                    value: money('margin'),
                    icon: Scale,
                    tone: 'bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]',
                },
            ];
        case 'cashiers': {
            const transactions = value('transactions');
            const gross = value('gross');

            return [
                {
                    label: 'Cashiers',
                    value: count('cashiers'),
                    icon: Users,
                    tone: 'bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]',
                },
                {
                    label: 'Transactions',
                    value: count('transactions'),
                    icon: ReceiptText,
                    tone: 'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400',
                },
                {
                    label: 'Gross sales',
                    value: money('gross'),
                    icon: Banknote,
                    tone: 'bg-[#FFF4C2] text-[#0B1220] dark:bg-[#FFD400]/15 dark:text-[#FFD400]',
                },
                {
                    label: 'Avg per sale',
                    value: `₱${formatMoney(transactions > 0 ? gross / transactions : 0)}`,
                    icon: TrendingUp,
                    tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300',
                },
            ];
        }
        case 'inventory':
            return [
                {
                    label: 'Products',
                    value: count('products'),
                    icon: Package,
                    tone: 'bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]',
                },
                {
                    label: 'Units on hand',
                    value: count('units'),
                    icon: Boxes,
                    tone: 'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400',
                },
                {
                    label: 'Cost value',
                    value: money('cost_value'),
                    icon: Banknote,
                    tone: 'bg-[#FFF4C2] text-[#0B1220] dark:bg-[#FFD400]/15 dark:text-[#FFD400]',
                },
                {
                    label: 'Selling value',
                    value: money('selling_value'),
                    icon: TrendingUp,
                    tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300',
                },
            ];
        case 'low_stock':
            return [
                {
                    label: 'Low stock items',
                    value: count('items'),
                    icon: TriangleAlert,
                    tone: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300',
                },
                {
                    label: 'Units on hand',
                    value: count('units'),
                    icon: Package,
                    tone: 'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400',
                },
            ];
        case 'movements':
            return [
                {
                    label: 'Movements',
                    value: count('count'),
                    icon: ArrowLeftRight,
                    tone: 'bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]',
                },
                {
                    label: 'Inbound units',
                    value: count('in'),
                    icon: ArrowDownToLine,
                    tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300',
                },
                {
                    label: 'Outbound units',
                    value: count('out'),
                    icon: ArrowUpFromLine,
                    tone: 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300',
                },
                {
                    label: 'Net change',
                    value: count('net'),
                    icon: Scale,
                    tone: 'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400',
                },
            ];
        case 'returns':
            return [
                {
                    label: 'Returns',
                    value: count('returns_count'),
                    icon: Undo2,
                    tone: 'bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]',
                },
                {
                    label: 'Refunds',
                    value: money('refunds'),
                    icon: Banknote,
                    tone: 'bg-[#FFF4C2] text-[#0B1220] dark:bg-[#FFD400]/15 dark:text-[#FFD400]',
                },
                {
                    label: 'Active days',
                    value: count('days'),
                    icon: CalendarDays,
                    tone: 'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400',
                },
                {
                    label: 'Avg refund',
                    value: money('average_refund'),
                    icon: TrendingUp,
                    tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300',
                },
            ];
        default:
            return [
                {
                    label: 'Gross sales',
                    value: money('gross'),
                    icon: Banknote,
                    tone: 'bg-[#FFF4C2] text-[#0B1220] dark:bg-[#FFD400]/15 dark:text-[#FFD400]',
                },
                {
                    label: 'Refunds',
                    value: money('refunds'),
                    icon: Undo2,
                    tone: 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300',
                },
                {
                    label: 'Net sales',
                    value: money('net'),
                    icon: TrendingUp,
                    tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300',
                },
                {
                    label: 'Avg sale',
                    value: money('average'),
                    icon: ReceiptText,
                    tone: 'bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]',
                },
            ];
    }
}

export default function Index() {
    const [type, setType] = useState<ReportType>('summary');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const [result, setResult] = useState<ReportResult | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;
        setLoading(true);

        const timer = setTimeout(() => {
            axios
                .get('/admin/reports/data', {
                    params: {
                        type,
                        date_from: dateFrom || undefined,
                        date_to: dateTo || undefined,
                    },
                })
                .then((response) => {
                    if (active) {
                        setResult(response.data);
                    }
                })
                .catch((error: any) => {
                    if (active) {
                        toast.error(
                            error.response?.data?.message ??
                                'Failed to load the report.',
                        );
                    }
                })
                .finally(() => {
                    if (active) {
                        setLoading(false);
                    }
                });
        }, 250);

        return () => {
            active = false;
            clearTimeout(timer);
        };
    }, [type, dateFrom, dateTo]);

    const applyPreset = (preset: DatePreset) => {
        const range = presetRange(preset);
        setDateFrom(range.from);
        setDateTo(range.to);
    };

    const exportParams = new URLSearchParams({ type });

    if (dateFrom) {
        exportParams.set('date_from', dateFrom);
    }

    if (dateTo) {
        exportParams.set('date_to', dateTo);
    }

    const pdfHref = `/admin/reports/pdf?${exportParams.toString()}`;
    const excelHref = `/admin/reports/excel?${exportParams.toString()}`;

    const report = reportFor(type);
    const cards = kpisFor(result);
    const rowCount = result?.rows.length ?? 0;
    const showDates = type !== 'inventory' && type !== 'low_stock';

    return (
        <>
            <Head title="Reports">
                <meta name="robots" content="noindex, nofollow" />
            </Head>

            <div className="flex flex-1 flex-col gap-5 p-4 sm:p-5 lg:p-6">
                <section className="relative overflow-hidden rounded-2xl border border-black/5 bg-linear-to-br from-[#F7FAFF] via-white to-[#FFFDF5] shadow-sm dark:border-white/5 dark:bg-card dark:bg-none">
                    <div
                        className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-[#0B4EA2]/10 dark:bg-[#93C5FD]/10"
                        aria-hidden="true"
                    />
                    <div
                        className="pointer-events-none absolute -right-24 -bottom-24 h-40 w-40 rounded-full bg-[#FFD400]/20"
                        aria-hidden="true"
                    />

                    <div className="relative p-5 sm:p-6">
                        <div className="max-w-xl">
                            <p className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.18em] text-[#0B4EA2] uppercase dark:text-[#93C5FD]">
                                <span
                                    className="h-1.5 w-1.5 rounded-full bg-[#FFD400]"
                                    aria-hidden="true"
                                />
                                Insights
                            </p>
                            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                                Reports
                            </h1>
                            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                Analyze sales, stock, and returns with a date
                                range, then export the result for accounting.
                            </p>
                        </div>
                    </div>
                </section>

                <section className="overflow-hidden rounded-2xl border border-black/5 bg-card shadow-sm dark:border-white/5">
                    <header className="space-y-4 border-b border-black/5 p-4 sm:p-5 dark:border-white/5">
                        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                            <div className="min-w-0">
                                <h2 className="text-sm font-semibold">
                                    {report.label}
                                </h2>
                                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                    {report.description}
                                </p>
                                <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                                    <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 font-medium dark:bg-white/5">
                                        {showDates
                                            ? rangeLabel(dateFrom, dateTo)
                                            : 'Current snapshot'}
                                    </span>
                                    <span>
                                        {loading
                                            ? 'Loading…'
                                            : `${rowCount} ${rowCount === 1 ? 'row' : 'rows'}`}
                                    </span>
                                </p>
                            </div>
                        </div>

                        <ReportTypeTabs value={type} onChange={setType} />

                        <div className="border-t border-black/5 pt-3 dark:border-white/5">
                            <ReportToolbar
                                from={dateFrom}
                                to={dateTo}
                                activePreset={activePreset(dateFrom, dateTo)}
                                excelHref={excelHref}
                                pdfHref={pdfHref}
                                showDates={showDates}
                                onFromChange={setDateFrom}
                                onToChange={setDateTo}
                                onPreset={applyPreset}
                            />
                        </div>
                    </header>

                    <div className="space-y-4 p-4 sm:p-5">
                        <ReportKpis cards={cards} />
                        <ReportTable result={result} loading={loading} />
                    </div>
                </section>
            </div>
        </>
    );
}

Index.layout = {
    breadcrumbs: [
        {
            title: 'Reports',
            href: adminReports(),
        },
    ],
};
