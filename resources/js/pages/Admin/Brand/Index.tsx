import { Head } from '@inertiajs/react';
import axios from 'axios';
import {
    BadgeCheck,
    CircleCheck,
    CircleSlash,
    Package,
    Plus,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { brands as adminBrands } from '@/routes/admin';
import type { Brand } from '@/types/types';

import BrandFormDialog from './BrandFormDialog';
import BrandTable, { type StatusFilter } from './BrandTable';

type BrandStats = {
    total: number;
    active: number;
    inactive: number;
    products: number;
};

const emptyStats: BrandStats = {
    total: 0,
    active: 0,
    inactive: 0,
    products: 0,
};

export default function Index() {
    const [brands, setBrands] = useState<Brand[]>([]);
    const [stats, setStats] = useState<BrandStats>(emptyStats);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [from, setFrom] = useState<number | null>(null);
    const [to, setTo] = useState<number | null>(null);

    const [formOpen, setFormOpen] = useState(false);
    const [editingBrand, setEditingBrand] = useState<Brand | null>(null);

    const fetchBrands = useCallback(
        async (pageNumber = 1) => {
            setLoading(true);

            try {
                const response = await axios.get('/admin/brands/getdata', {
                    params: {
                        page: pageNumber,
                        search: search || undefined,
                        status:
                            statusFilter === 'all'
                                ? undefined
                                : statusFilter === 'active'
                                  ? '1'
                                  : '0',
                    },
                });

                setStats(response.data.stats ?? emptyStats);
                setBrands(response.data.brands.data);
                setPage(response.data.brands.current_page);
                setLastPage(response.data.brands.last_page);
                setTotal(response.data.brands.total);
                setFrom(response.data.brands.from ?? null);
                setTo(response.data.brands.to ?? null);
            } catch (error: any) {
                toast.error(
                    error.response?.data?.message ??
                        'Failed to load brands. Please try again.',
                );
            } finally {
                setLoading(false);
            }
        },
        [search, statusFilter],
    );

    useEffect(() => {
        const timer = setTimeout(() => {
            void fetchBrands(1);
        }, 300);

        return () => clearTimeout(timer);
    }, [fetchBrands]);

    const openCreate = () => {
        setEditingBrand(null);
        setFormOpen(true);
    };

    const openEdit = (brand: Brand) => {
        setEditingBrand(brand);
        setFormOpen(true);
    };

    const handleSaved = () => {
        void fetchBrands(editingBrand ? page : 1);
    };

    const handleDeleted = () => {
        void fetchBrands(brands.length === 1 && page > 1 ? page - 1 : page);
    };

    const clearFilters = () => {
        setSearch('');
        setStatusFilter('all');
    };

    const statCards = [
        {
            label: 'Total brands',
            value: stats.total,
            icon: BadgeCheck,
            tone: 'bg-[#FFF4C2] text-[#0B1220] dark:bg-[#FFD400]/15 dark:text-[#FFD400]',
        },
        {
            label: 'Active',
            value: stats.active,
            icon: CircleCheck,
            tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300',
        },
        {
            label: 'Inactive',
            value: stats.inactive,
            icon: CircleSlash,
            tone: 'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400',
        },
        {
            label: 'Products',
            value: stats.products,
            icon: Package,
            tone: 'bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]',
        },
    ];

    return (
        <>
            <Head title="Brands">
                <meta name="robots" content="noindex, nofollow" />
            </Head>

            <div className="flex flex-1 flex-col gap-5 p-4 sm:p-5 lg:p-6">
                <section className="relative overflow-hidden rounded-2xl border border-black/5 bg-linear-to-br from-[#FFFDF5] via-white to-[#F7FAFF] shadow-sm dark:border-white/5 dark:bg-card dark:bg-none">
                    <div
                        className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-[#FFD400]/20"
                        aria-hidden="true"
                    />
                    <div
                        className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-[#0B4EA2]/10 dark:bg-[#93C5FD]/10"
                        aria-hidden="true"
                    />

                    <div className="relative flex flex-col gap-4 p-5 sm:p-6 lg:flex-row lg:items-start lg:justify-between">
                        <div className="max-w-xl">
                            <p className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.18em] text-[#0B4EA2] uppercase dark:text-[#93C5FD]">
                                <span
                                    className="h-1.5 w-1.5 rounded-full bg-[#FFD400]"
                                    aria-hidden="true"
                                />
                                Catalog
                            </p>
                            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                                Product brands
                            </h1>
                            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                Group products by manufacturer and keep the
                                catalog easy to browse.
                            </p>
                        </div>

                        <Button
                            onClick={openCreate}
                            className="h-10 rounded-lg"
                        >
                            <Plus className="mr-2 h-4 w-4" />
                            Add brand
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

                <BrandTable
                    brands={brands}
                    loading={loading}
                    search={search}
                    statusFilter={statusFilter}
                    page={page}
                    lastPage={lastPage}
                    total={total}
                    from={from}
                    to={to}
                    onSearchChange={setSearch}
                    onStatusFilterChange={setStatusFilter}
                    onClearFilters={clearFilters}
                    onPageChange={(pageNumber) => void fetchBrands(pageNumber)}
                    onEdit={openEdit}
                    onDeleted={handleDeleted}
                />
            </div>

            <BrandFormDialog
                open={formOpen}
                onOpenChange={setFormOpen}
                editingBrand={editingBrand}
                onSaved={handleSaved}
            />
        </>
    );
}

Index.layout = {
    breadcrumbs: [
        {
            title: 'Brands',
            href: adminBrands(),
        },
    ],
};
