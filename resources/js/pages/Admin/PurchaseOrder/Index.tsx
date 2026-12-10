import { Head } from '@inertiajs/react';
import axios from 'axios';
import {
    ClipboardList,
    FileText,
    PackageCheck,
    Plus,
    Truck,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { purchaseOrders as adminPurchaseOrders } from '@/routes/admin';
import type { Product, PurchaseOrder, Supplier } from '@/types/types';

import PurchaseOrderFormDialog from './PurchaseOrderFormDialog';
import PurchaseOrderTable, { type StatusFilter } from './PurchaseOrderTable';
import PurchaseOrderViewDialog from './PurchaseOrderViewDialog';
import ReceiveStockDialog from './ReceiveStockDialog';

type PurchaseOrderStats = {
    total: number;
    draft: number;
    ordered: number;
    received: number;
    cancelled: number;
};

const emptyStats: PurchaseOrderStats = {
    total: 0,
    draft: 0,
    ordered: 0,
    received: 0,
    cancelled: 0,
};

export default function Index() {
    const [orders, setOrders] = useState<PurchaseOrder[]>([]);
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [stats, setStats] = useState<PurchaseOrderStats>(emptyStats);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [from, setFrom] = useState<number | null>(null);
    const [to, setTo] = useState<number | null>(null);
    const [busyId, setBusyId] = useState<number | null>(null);

    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState<PurchaseOrder | null>(null);
    const [viewOpen, setViewOpen] = useState(false);
    const [viewing, setViewing] = useState<PurchaseOrder | null>(null);
    const [receiveOpen, setReceiveOpen] = useState(false);
    const [receivingOrder, setReceivingOrder] = useState<PurchaseOrder | null>(
        null,
    );

    const fetchOrders = useCallback(
        async (pageNumber = 1) => {
            setLoading(true);

            try {
                const response = await axios.get(
                    '/admin/purchase-orders/getdata',
                    {
                        params: {
                            page: pageNumber,
                            search: search || undefined,
                            status:
                                statusFilter === 'all'
                                    ? undefined
                                    : statusFilter,
                        },
                    },
                );

                setOrders(response.data.orders.data);
                setPage(response.data.orders.current_page);
                setLastPage(response.data.orders.last_page);
                setTotal(response.data.orders.total);
                setFrom(response.data.orders.from ?? null);
                setTo(response.data.orders.to ?? null);
                setSuppliers(response.data.suppliers);
                setProducts(response.data.products);
                setStats(response.data.stats ?? emptyStats);
            } catch (error: any) {
                toast.error(
                    error.response?.data?.message ??
                        'Failed to load purchase orders. Please try again.',
                );
            } finally {
                setLoading(false);
            }
        },
        [search, statusFilter],
    );

    useEffect(() => {
        const timer = setTimeout(() => {
            void fetchOrders(1);
        }, 300);

        return () => clearTimeout(timer);
    }, [fetchOrders]);

    const refreshAfterChange = (removedOne = false) => {
        const targetPage =
            removedOne && orders.length === 1 && page > 1 ? page - 1 : page;

        void fetchOrders(targetPage);
    };

    const openCreate = () => {
        setEditing(null);
        setFormOpen(true);
    };

    const loadOrder = async (
        order: PurchaseOrder,
    ): Promise<PurchaseOrder | null> => {
        try {
            const response = await axios.get(
                `/admin/purchase-orders/${order.id}/show`,
            );

            return response.data.order as PurchaseOrder;
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ??
                    'Failed to load purchase order.',
            );

            return null;
        }
    };

    const openEdit = async (order: PurchaseOrder) => {
        setBusyId(order.id);
        const full = await loadOrder(order);
        setBusyId(null);

        if (!full) {
            return;
        }

        setEditing(full);
        setFormOpen(true);
    };

    const openView = async (order: PurchaseOrder) => {
        setBusyId(order.id);
        const full = await loadOrder(order);
        setBusyId(null);

        if (!full) {
            return;
        }

        setViewing(full);
        setViewOpen(true);
    };

    const openReceive = async (order: PurchaseOrder) => {
        setBusyId(order.id);
        const full = await loadOrder(order);
        setBusyId(null);

        if (!full) {
            return;
        }

        setViewOpen(false);
        setReceivingOrder(full);
        setReceiveOpen(true);
    };

    const handleOrder = async (order: PurchaseOrder) => {
        setBusyId(order.id);

        try {
            const response = await axios.post(
                `/admin/purchase-orders/${order.id}/order`,
            );
            toast.success(response.data.message);
            refreshAfterChange();
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ??
                    'Failed to mark the purchase order as ordered.',
            );
        } finally {
            setBusyId(null);
        }
    };

    const handleCancel = async (order: PurchaseOrder) => {
        setBusyId(order.id);

        try {
            const response = await axios.post(
                `/admin/purchase-orders/${order.id}/cancel`,
            );
            toast.success(response.data.message);
            refreshAfterChange();
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ??
                    'Failed to cancel the purchase order.',
            );
        } finally {
            setBusyId(null);
        }
    };

    const handleDelete = async (order: PurchaseOrder) => {
        setBusyId(order.id);

        try {
            const response = await axios.delete(
                `/admin/purchase-orders/${order.id}`,
            );
            toast.success(response.data.message);
            const targetPage =
                orders.length === 1 && page > 1 ? page - 1 : page;
            await fetchOrders(targetPage);
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ??
                    'Failed to delete the purchase order.',
            );
            throw error;
        } finally {
            setBusyId(null);
        }
    };

    const handleSaved = () => {
        void fetchOrders(editing ? page : 1);
    };

    const clearFilters = () => {
        setSearch('');
        setStatusFilter('all');
    };

    const statCards = [
        {
            label: 'Total orders',
            value: stats.total,
            icon: ClipboardList,
            tone: 'bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]',
        },
        {
            label: 'Draft',
            value: stats.draft,
            icon: FileText,
            tone: 'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400',
        },
        {
            label: 'Ordered',
            value: stats.ordered,
            icon: Truck,
            tone: 'bg-[#FFF4C2] text-[#0B1220] dark:bg-[#FFD400]/15 dark:text-[#FFD400]',
        },
        {
            label: 'Received',
            value: stats.received,
            icon: PackageCheck,
            tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300',
        },
    ];

    return (
        <>
            <Head title="Purchase Orders">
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
                                Purchasing
                            </p>
                            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                                Purchase orders
                            </h1>
                            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                Order from suppliers and receive stock into the
                                catalog.
                            </p>
                        </div>

                        <Button
                            onClick={openCreate}
                            className="h-10 rounded-lg"
                        >
                            <Plus className="mr-2 h-4 w-4" />
                            New order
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
                                    <div>
                                        <dt className="text-[10px] font-medium tracking-[0.14em] text-slate-500 uppercase dark:text-slate-400">
                                            {stat.label}
                                        </dt>
                                        <dd className="mt-0.5 text-lg font-semibold tabular-nums">
                                            {stat.value}
                                        </dd>
                                    </div>
                                </div>
                            );
                        })}
                    </dl>
                </section>

                <PurchaseOrderTable
                    orders={orders}
                    loading={loading}
                    search={search}
                    statusFilter={statusFilter}
                    page={page}
                    lastPage={lastPage}
                    total={total}
                    from={from}
                    to={to}
                    busyId={busyId}
                    onSearchChange={setSearch}
                    onStatusFilterChange={setStatusFilter}
                    onClearFilters={clearFilters}
                    onPageChange={(pageNumber) => void fetchOrders(pageNumber)}
                    onView={(order) => void openView(order)}
                    onEdit={(order) => void openEdit(order)}
                    onOrder={(order) => void handleOrder(order)}
                    onReceive={(order) => void openReceive(order)}
                    onCancel={(order) => void handleCancel(order)}
                    onDelete={handleDelete}
                />
            </div>

            <PurchaseOrderFormDialog
                open={formOpen}
                onOpenChange={setFormOpen}
                editing={editing}
                suppliers={suppliers}
                products={products}
                onSaved={handleSaved}
            />

            <PurchaseOrderViewDialog
                open={viewOpen}
                onOpenChange={setViewOpen}
                order={viewing}
                busyId={busyId}
                onCancelled={() => refreshAfterChange()}
                onReceive={(order) => void openReceive(order)}
            />

            <ReceiveStockDialog
                open={receiveOpen}
                onOpenChange={setReceiveOpen}
                order={receivingOrder}
                onReceived={() => refreshAfterChange()}
            />
        </>
    );
}

Index.layout = {
    breadcrumbs: [
        {
            title: 'Purchase Orders',
            href: adminPurchaseOrders(),
        },
    ],
};
