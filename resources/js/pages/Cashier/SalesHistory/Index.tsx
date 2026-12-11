import { Head, Link } from '@inertiajs/react';
import axios from 'axios';
import {
    Ban,
    Banknote,
    CircleCheck,
    ReceiptText,
    ShoppingCart,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';

import SaleTable from '@/components/sales-history/SaleTable';
import SaleViewDialog from '@/components/sales-history/SaleViewDialog';
import { Button } from '@/components/ui/button';
import { formatMoney } from '@/lib/format-money';
import { cn } from '@/lib/utils';
import { pos, salesHistory } from '@/routes/cashier';
import type { Sale, StoreSetting } from '@/types/types';

type SaleStats = {
    total: number;
    completed: number;
    voided: number;
    revenue: number;
};

const emptyStats: SaleStats = {
    total: 0,
    completed: 0,
    voided: 0,
    revenue: 0,
};

export default function Index() {
    const [sales, setSales] = useState<Sale[]>([]);
    const [stats, setStats] = useState<SaleStats>(emptyStats);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('all');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');

    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [from, setFrom] = useState<number | null>(null);
    const [to, setTo] = useState<number | null>(null);

    const [viewOpen, setViewOpen] = useState(false);
    const [viewing, setViewing] = useState<Sale | null>(null);
    const [store, setStore] = useState<StoreSetting | null>(null);
    const [viewLoading, setViewLoading] = useState(false);

    const fetchSales = useCallback(
        async (pageNumber = 1) => {
            setLoading(true);

            try {
                const response = await axios.get(
                    '/cashier/sales-history/getdata',
                    {
                        params: {
                            page: pageNumber,
                            search: search || undefined,
                            status: status === 'all' ? undefined : status,
                            date_from: dateFrom || undefined,
                            date_to: dateTo || undefined,
                        },
                    },
                );

                setSales(response.data.sales.data);
                setPage(response.data.sales.current_page);
                setLastPage(response.data.sales.last_page);
                setTotal(response.data.sales.total);
                setFrom(response.data.sales.from ?? null);
                setTo(response.data.sales.to ?? null);
                setStats(response.data.stats ?? emptyStats);
            } catch (error: any) {
                toast.error(
                    error.response?.data?.message ??
                        'Failed to load your sales history. Please try again.',
                );
            } finally {
                setLoading(false);
            }
        },
        [search, status, dateFrom, dateTo],
    );

    useEffect(() => {
        const timer = setTimeout(() => {
            void fetchSales(1);
        }, 300);

        return () => clearTimeout(timer);
    }, [fetchSales]);

    const viewSale = async (sale: Sale) => {
        setViewLoading(true);

        try {
            const response = await axios.get(
                `/cashier/sales-history/${sale.id}/show`,
            );
            setViewing(response.data.sale);
            setStore(response.data.store);
            setViewOpen(true);
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ??
                    'Failed to load the sale details.',
            );
        } finally {
            setViewLoading(false);
        }
    };

    const clearFilters = () => {
        setSearch('');
        setStatus('all');
        setDateFrom('');
        setDateTo('');
    };

    const statCards = [
        {
            label: 'Total sales',
            value: String(stats.total),
            icon: ReceiptText,
            tone: 'bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]',
        },
        {
            label: 'Completed',
            value: String(stats.completed),
            icon: CircleCheck,
            tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300',
        },
        {
            label: 'Voided',
            value: String(stats.voided),
            icon: Ban,
            tone: 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300',
        },
        {
            label: 'Revenue',
            value: `₱${formatMoney(stats.revenue)}`,
            icon: Banknote,
            tone: 'bg-[#FFF4C2] text-[#0B1220] dark:bg-[#FFD400]/15 dark:text-[#FFD400]',
        },
    ];

    return (
        <>
            <Head title="Sales History">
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
                                Checkout
                            </p>
                            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                                Sales history
                            </h1>
                            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                Review your completed and voided sales, reprint
                                receipts, and track your totals.
                            </p>
                        </div>

                        <Button
                            asChild
                            className="h-11 w-full rounded-lg sm:h-10 sm:w-auto"
                        >
                            <Link href={pos()}>
                                <ShoppingCart
                                    className="mr-2 h-4 w-4"
                                    aria-hidden="true"
                                />
                                New sale
                            </Link>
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

                <SaleTable
                    sales={sales}
                    showCashier={false}
                    loading={loading}
                    viewLoading={viewLoading}
                    search={search}
                    status={status}
                    dateFrom={dateFrom}
                    dateTo={dateTo}
                    page={page}
                    lastPage={lastPage}
                    total={total}
                    from={from}
                    to={to}
                    onSearchChange={setSearch}
                    onStatusChange={setStatus}
                    onDateFromChange={setDateFrom}
                    onDateToChange={setDateTo}
                    onClearFilters={clearFilters}
                    onPageChange={(pageNumber) => void fetchSales(pageNumber)}
                    onView={(sale) => void viewSale(sale)}
                />
            </div>

            <SaleViewDialog
                open={viewOpen}
                onOpenChange={setViewOpen}
                sale={viewing}
                store={store}
            />
        </>
    );
}

Index.layout = {
    breadcrumbs: [
        {
            title: 'Sales History',
            href: salesHistory(),
        },
    ],
};
