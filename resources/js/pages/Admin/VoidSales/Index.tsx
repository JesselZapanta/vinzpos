import { Head } from '@inertiajs/react';
import axios from 'axios';
import { Banknote, Package, RotateCcw, Undo2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { formatMoney } from '@/lib/format-money';
import { cn } from '@/lib/utils';
import { voidSales as adminVoidSales } from '@/routes/admin';
import type { Sale } from '@/types/types';

import NewVoidDialog from './NewVoidDialog';
import VoidSaleDetailDialog from './VoidSaleDetailDialog';
import VoidSaleTable from './VoidSaleTable';

type VoidStats = {
    total: number;
    amount: number;
    items: number;
    reversible: number;
};

const emptyStats: VoidStats = {
    total: 0,
    amount: 0,
    items: 0,
    reversible: 0,
};

export default function Index() {
    const [sales, setSales] = useState<Sale[]>([]);
    const [stats, setStats] = useState<VoidStats>(emptyStats);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [from, setFrom] = useState<number | null>(null);
    const [to, setTo] = useState<number | null>(null);
    const [busyId, setBusyId] = useState<number | null>(null);

    const [newOpen, setNewOpen] = useState(false);
    const [detailOpen, setDetailOpen] = useState(false);
    const [detailMode, setDetailMode] = useState<'view' | 'reverse'>('view');
    const [selectedSale, setSelectedSale] = useState<Sale | null>(null);

    const fetchSales = useCallback(
        async (pageNumber = 1) => {
            setLoading(true);

            try {
                const response = await axios.get('/admin/void-sales/getdata', {
                    params: {
                        page: pageNumber,
                        search: search || undefined,
                    },
                });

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
                        'Failed to load voided sales. Please try again.',
                );
            } finally {
                setLoading(false);
            }
        },
        [search],
    );

    useEffect(() => {
        const timer = setTimeout(() => {
            void fetchSales(1);
        }, 300);

        return () => clearTimeout(timer);
    }, [fetchSales]);

    const openDetail = async (
        sale: Sale,
        mode: 'view' | 'reverse',
    ): Promise<void> => {
        setBusyId(sale.id);

        try {
            const response = await axios.get(
                `/admin/void-sales/${sale.id}/show`,
            );
            setSelectedSale(response.data.sale);
            setDetailMode(mode);
            setDetailOpen(true);
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ?? 'Failed to load sale.',
            );
        } finally {
            setBusyId(null);
        }
    };

    const handleReverse = async () => {
        if (!selectedSale) {
            return;
        }

        setBusyId(selectedSale.id);

        try {
            const response = await axios.post(
                `/admin/void-sales/${selectedSale.id}/reverse`,
            );
            toast.success(response.data.message);
            setDetailOpen(false);
            setSelectedSale(null);

            const targetPage = sales.length === 1 && page > 1 ? page - 1 : page;
            await fetchSales(targetPage);
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ?? 'Failed to reverse the void.',
            );
        } finally {
            setBusyId(null);
        }
    };

    const statCards = [
        {
            label: 'Total voided',
            value: String(stats.total),
            icon: Undo2,
            tone: 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300',
        },
        {
            label: 'Voided amount',
            value: `₱${formatMoney(stats.amount)}`,
            icon: Banknote,
            tone: 'bg-[#FFF4C2] text-[#0B1220] dark:bg-[#FFD400]/15 dark:text-[#FFD400]',
        },
        {
            label: 'Units voided',
            value: String(stats.items),
            icon: Package,
            tone: 'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400',
        },
        {
            label: 'Reversible',
            value: String(stats.reversible),
            icon: RotateCcw,
            tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300',
        },
    ];

    return (
        <>
            <Head title="Void Sales">
                <meta name="robots" content="noindex, nofollow" />
            </Head>

            <div className="flex flex-1 flex-col gap-5 p-4 sm:p-5 lg:p-6">
                <section className="relative overflow-hidden rounded-2xl border border-black/5 bg-linear-to-br from-[#FFF7F7] via-white to-[#F7FAFF] shadow-sm dark:border-white/5 dark:bg-card dark:bg-none">
                    <div
                        className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-rose-500/10"
                        aria-hidden="true"
                    />
                    <div
                        className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-[#FFD400]/20"
                        aria-hidden="true"
                    />

                    <div className="relative flex flex-col gap-4 p-5 sm:p-6 lg:flex-row lg:items-start lg:justify-between">
                        <div className="max-w-xl">
                            <p className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.18em] text-rose-600 uppercase dark:text-rose-300">
                                <span
                                    className="h-1.5 w-1.5 rounded-full bg-rose-500"
                                    aria-hidden="true"
                                />
                                Sales
                            </p>
                            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                                Void sales
                            </h1>
                            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                Void completed sales, restore stock, and reverse
                                mistakes while keeping the audit trail.
                            </p>
                        </div>

                        <Button
                            onClick={() => setNewOpen(true)}
                            className="h-10 rounded-lg"
                        >
                            <Undo2 className="mr-2 h-4 w-4" />
                            Void a sale
                        </Button>
                    </div>

                    <dl className="relative grid grid-cols-2 gap-px border-t border-black/5 bg-border sm:grid-cols-4 dark:border-white/5">
                        {statCards.map((stat) => {
                            const Icon = stat.icon;

                            return (
                                <div
                                    key={stat.label}
                                    className="flex items-center gap-3 bg-card p-4 sm:p-5"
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
                                        <dd className="mt-0.5 truncate text-lg font-semibold tabular-nums">
                                            {stat.value}
                                        </dd>
                                    </div>
                                </div>
                            );
                        })}
                    </dl>
                </section>

                <VoidSaleTable
                    sales={sales}
                    loading={loading}
                    search={search}
                    page={page}
                    lastPage={lastPage}
                    total={total}
                    from={from}
                    to={to}
                    busyId={busyId}
                    onSearchChange={setSearch}
                    onClearFilters={() => setSearch('')}
                    onPageChange={(pageNumber) => void fetchSales(pageNumber)}
                    onView={(sale) => void openDetail(sale, 'view')}
                    onReverse={(sale) => void openDetail(sale, 'reverse')}
                />
            </div>

            <NewVoidDialog
                open={newOpen}
                onOpenChange={setNewOpen}
                onVoided={() => void fetchSales(1)}
            />

            <VoidSaleDetailDialog
                open={detailOpen}
                onOpenChange={setDetailOpen}
                sale={selectedSale}
                mode={detailMode}
                busy={busyId !== null}
                onReverse={() => void handleReverse()}
            />
        </>
    );
}

Index.layout = {
    breadcrumbs: [
        {
            title: 'Void Sales',
            href: adminVoidSales(),
        },
    ],
};
