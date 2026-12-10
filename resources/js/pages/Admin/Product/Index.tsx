import { Head } from '@inertiajs/react';
import axios from 'axios';
import {
    CircleCheck,
    CircleSlash,
    Package,
    Plus,
    TriangleAlert,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { products as adminProducts } from '@/routes/admin';
import type { Brand, Category, Product } from '@/types/types';

import ProductFormDialog from './ProductFormDialog';
import ProductTable, { type StatusFilter } from './ProductTable';

type ProductStats = {
    total: number;
    active: number;
    inactive: number;
    low_stock: number;
};

const emptyStats: ProductStats = {
    total: 0,
    active: 0,
    inactive: 0,
    low_stock: 0,
};

export default function Index() {
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [brands, setBrands] = useState<Brand[]>([]);
    const [stats, setStats] = useState<ProductStats>(emptyStats);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [brandFilter, setBrandFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [from, setFrom] = useState<number | null>(null);
    const [to, setTo] = useState<number | null>(null);

    const [formOpen, setFormOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);

    const fetchProducts = useCallback(
        async (pageNumber = 1) => {
            setLoading(true);

            try {
                const response = await axios.get('/admin/products/getdata', {
                    params: {
                        page: pageNumber,
                        search: search || undefined,
                        category_id:
                            categoryFilter === 'all'
                                ? undefined
                                : categoryFilter,
                        brand_id:
                            brandFilter === 'all' ? undefined : brandFilter,
                        status:
                            statusFilter === 'all'
                                ? undefined
                                : statusFilter === 'active'
                                  ? '1'
                                  : '0',
                    },
                });

                setCategories(response.data.categories);
                setBrands(response.data.brands);
                setStats(response.data.stats ?? emptyStats);
                setProducts(response.data.products.data);
                setPage(response.data.products.current_page);
                setLastPage(response.data.products.last_page);
                setTotal(response.data.products.total);
                setFrom(response.data.products.from ?? null);
                setTo(response.data.products.to ?? null);
            } catch (error: any) {
                toast.error(
                    error.response?.data?.message ??
                        'Failed to load products. Please try again.',
                );
            } finally {
                setLoading(false);
            }
        },
        [search, categoryFilter, brandFilter, statusFilter],
    );

    useEffect(() => {
        const timer = setTimeout(() => {
            void fetchProducts(1);
        }, 300);

        return () => clearTimeout(timer);
    }, [fetchProducts]);

    const openCreate = () => {
        setEditingProduct(null);
        setFormOpen(true);
    };

    const openEdit = (product: Product) => {
        setEditingProduct(product);
        setFormOpen(true);
    };

    const handleSaved = () => {
        void fetchProducts(editingProduct ? page : 1);
    };

    const handleDeleted = () => {
        void fetchProducts(products.length === 1 && page > 1 ? page - 1 : page);
    };

    const clearFilters = () => {
        setSearch('');
        setCategoryFilter('all');
        setBrandFilter('all');
        setStatusFilter('all');
    };

    const statCards = [
        {
            label: 'Total products',
            value: stats.total,
            icon: Package,
            tone: 'bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]',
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
            label: 'Low stock',
            value: stats.low_stock,
            icon: TriangleAlert,
            tone: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300',
        },
    ];

    return (
        <>
            <Head title="Products">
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
                                Catalog
                            </p>
                            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                                Products
                            </h1>
                            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                Manage pricing, stock thresholds, and the items
                                available at the counter.
                            </p>
                        </div>

                        <Button
                            onClick={openCreate}
                            className="h-10 rounded-lg"
                        >
                            <Plus className="mr-2 h-4 w-4" />
                            Add product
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

                <ProductTable
                    products={products}
                    categories={categories}
                    brands={brands}
                    loading={loading}
                    search={search}
                    categoryFilter={categoryFilter}
                    brandFilter={brandFilter}
                    statusFilter={statusFilter}
                    page={page}
                    lastPage={lastPage}
                    total={total}
                    from={from}
                    to={to}
                    onSearchChange={setSearch}
                    onCategoryFilterChange={setCategoryFilter}
                    onBrandFilterChange={setBrandFilter}
                    onStatusFilterChange={setStatusFilter}
                    onClearFilters={clearFilters}
                    onPageChange={(pageNumber) =>
                        void fetchProducts(pageNumber)
                    }
                    onEdit={openEdit}
                    onDeleted={handleDeleted}
                />
            </div>

            <ProductFormDialog
                open={formOpen}
                onOpenChange={setFormOpen}
                editingProduct={editingProduct}
                categories={categories}
                brands={brands}
                onSaved={handleSaved}
            />
        </>
    );
}

Index.layout = {
    breadcrumbs: [
        {
            title: 'Products',
            href: adminProducts(),
        },
    ],
};
