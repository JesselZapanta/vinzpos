import { Head } from '@inertiajs/react';
import axios from 'axios';
import { Banknote, CalendarDays, Package, Plus, Undo2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';

import CreateReturnDialog from '@/components/returns/CreateReturnDialog';
import ReturnTable from '@/components/returns/ReturnTable';
import ReturnViewDialog from '@/components/returns/ReturnViewDialog';
import { Button } from '@/components/ui/button';
import { formatMoney } from '@/lib/format-money';
import { cn } from '@/lib/utils';
import { returns as cashierReturns } from '@/routes/cashier';
import type { ReturnDocument } from '@/types/types';

type ReturnStats = {
    total: number;
    refunded: number;
    items: number;
    this_month: number;
};

const emptyStats: ReturnStats = {
    total: 0,
    refunded: 0,
    items: 0,
    this_month: 0,
};

export default function Index() {
    const [returns, setReturns] = useState<ReturnDocument[]>([]);
    const [stats, setStats] = useState<ReturnStats>(emptyStats);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [from, setFrom] = useState<number | null>(null);
    const [to, setTo] = useState<number | null>(null);

    const [createOpen, setCreateOpen] = useState(false);
    const [viewOpen, setViewOpen] = useState(false);
    const [viewing, setViewing] = useState<ReturnDocument | null>(null);
    const [viewLoading, setViewLoading] = useState(false);

    const fetchReturns = useCallback(
        async (pageNumber = 1) => {
            setLoading(true);

            try {
                const response = await axios.get('/cashier/returns/getdata', {
                    params: {
                        page: pageNumber,
                        search: search || undefined,
                    },
                });

                setReturns(response.data.returns.data);
                setPage(response.data.returns.current_page);
                setLastPage(response.data.returns.last_page);
                setTotal(response.data.returns.total);
                setFrom(response.data.returns.from ?? null);
                setTo(response.data.returns.to ?? null);
                setStats(response.data.stats ?? emptyStats);
            } catch (error: any) {
                toast.error(
                    error.response?.data?.message ??
                        'Failed to load your returns. Please try again.',
                );
            } finally {
                setLoading(false);
            }
        },
        [search],
    );

    useEffect(() => {
        const timer = setTimeout(() => {
            void fetchReturns(1);
        }, 300);

        return () => clearTimeout(timer);
    }, [fetchReturns]);

    const viewReturn = async (record: ReturnDocument) => {
        setViewLoading(true);

        try {
            const response = await axios.get(
                `/cashier/returns/${record.id}/show`,
            );
            setViewing(response.data.return);
            setViewOpen(true);
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ??
                    'Failed to load the return details.',
            );
        } finally {
            setViewLoading(false);
        }
    };

    const statCards = [
        {
            label: 'Total returns',
            value: String(stats.total),
            icon: Undo2,
            tone: 'bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]',
        },
        {
            label: 'Refunded',
            value: `₱${formatMoney(stats.refunded)}`,
            icon: Banknote,
            tone: 'bg-[#FFF4C2] text-[#0B1220] dark:bg-[#FFD400]/15 dark:text-[#FFD400]',
        },
        {
            label: 'Items returned',
            value: String(stats.items),
            icon: Package,
            tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300',
        },
        {
            label: 'This month',
            value: String(stats.this_month),
            icon: CalendarDays,
            tone: 'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400',
        },
    ];

    return (
        <>
            <Head title="Returns & Refunds">
                <meta name="robots" content="noindex, nofollow" />
            </Head>

            <div className="flex flex-1 flex-col gap-5 p-4 sm:p-5 lg:p-6">
                <section className="relative overflow-hidden rounded-2xl border border-black/5 bg-linear-to-br from-[#F7FAFF] via-white to-[#FFFDF5] shadow-sm dark:border-white/5 dark:bg-card dark:bg-none">
                    <div
                        className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-[#0B4EA2]/10 dark:bg-[#93C5FD]/10"
                        aria-hidden="true"
                    />
                    <div
                        className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-[#FFD400]/20"
                        aria-hidden="true"
                    />

                    <div className="relative flex flex-col gap-4 p-5 sm:p-6 lg:flex-row lg:items-start lg:justify-between">
                        <div className="max-w-xl">
                            <p className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.18em] text-[#0B4EA2] uppercase dark:text-[#93C5FD]">
                                <span
                                    className="h-1.5 w-1.5 rounded-full bg-[#FFD400]"
                                    aria-hidden="true"
                                />
                                Sales
                            </p>
                            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                                Returns &amp; refunds
                            </h1>
                            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                Record returns on your sales, restore stock, and
                                keep the refund history accurate.
                            </p>
                        </div>

                        <Button
                            onClick={() => setCreateOpen(true)}
                            className="h-11 w-full rounded-lg sm:h-10 sm:w-auto"
                        >
                            <Plus className="mr-2 h-4 w-4" />
                            New return
                        </Button>
                    </div>

                    <dl className="relative grid grid-cols-2 gap-px border-t border-black/5 bg-border sm:grid-cols-4 dark:border-white/5">
                        {statCards.map((stat) => {
                            const Icon = stat.icon;

                            return (
                                <div
                                    key={stat.label}
                                    className="flex flex-col gap-2 bg-card p-4 sm:flex-row sm:items-center sm:gap-3 sm:p-5"
                                >
                                    <span
                                        className={cn(
                                            'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
                                            stat.tone,
                                        )}
                                    >
                                        <Icon
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div className="min-w-0">
                                        <dt className="text-[10px] font-medium tracking-[0.14em] text-slate-500 uppercase dark:text-slate-400">
                                            {stat.label}
                                        </dt>
                                        <dd
                                            className="mt-0.5 text-[15px] font-semibold whitespace-nowrap tabular-nums sm:text-lg"
                                            title={stat.value}
                                        >
                                            {stat.value}
                                        </dd>
                                    </div>
                                </div>
                            );
                        })}
                    </dl>
                </section>

                <ReturnTable
                    returns={returns}
                    loading={loading}
                    viewLoading={viewLoading}
                    search={search}
                    page={page}
                    lastPage={lastPage}
                    total={total}
                    from={from}
                    to={to}
                    onSearchChange={setSearch}
                    onClearFilters={() => setSearch('')}
                    onPageChange={(pageNumber) => void fetchReturns(pageNumber)}
                    onView={(record) => void viewReturn(record)}
                />
            </div>

            <CreateReturnDialog
                open={createOpen}
                onOpenChange={setCreateOpen}
                onCreated={() => void fetchReturns(1)}
                baseUrl="/cashier/returns"
            />

            <ReturnViewDialog
                open={viewOpen}
                onOpenChange={setViewOpen}
                record={viewing}
            />
        </>
    );
}

Index.layout = {
    breadcrumbs: [
        {
            title: 'Returns & Refunds',
            href: cashierReturns(),
        },
    ],
};
