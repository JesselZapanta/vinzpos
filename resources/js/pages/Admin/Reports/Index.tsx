import { Head } from '@inertiajs/react';
import axios from 'axios';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import ReportKpis from '@/components/reports/ReportKpis';
import ReportTable from '@/components/reports/ReportTable';
import ReportToolbar from '@/components/reports/ReportToolbar';
import ReportTypeTabs from '@/components/reports/ReportTypeTabs';
import { kpisFor } from '@/components/reports/kpis';
import {
    activePreset,
    adminReportTypes,
    rangeLabel,
    reportFor,
    presetRange,
    type DatePreset,
    type ReportType,
} from '@/components/reports/reports';
import { reports as adminReports } from '@/routes/admin';
import type { ReportResult } from '@/types/types';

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
                                Analyze sales, stock, returns, service jobs, and
                                service invoices with a date range, then export
                                the result for accounting.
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

                        <ReportTypeTabs
                            value={type}
                            onChange={setType}
                            types={adminReportTypes}
                        />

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
