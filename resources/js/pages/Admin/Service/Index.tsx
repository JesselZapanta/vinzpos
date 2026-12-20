import { Head } from '@inertiajs/react';
import axios from 'axios';
import {
    CircleCheck,
    CircleSlash,
    ClipboardList,
    Plus,
    Wrench,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { services as adminServices } from '@/routes/admin';
import type { ServiceType } from '@/types/types';

import ServiceFormDialog from './ServiceFormDialog';
import ServiceTable, { type StatusFilter } from './ServiceTable';

type ServiceStats = {
    total: number;
    active: number;
    inactive: number;
    jobs: number;
};

const emptyStats: ServiceStats = {
    total: 0,
    active: 0,
    inactive: 0,
    jobs: 0,
};

export default function Index() {
    const [services, setServices] = useState<ServiceType[]>([]);
    const [stats, setStats] = useState<ServiceStats>(emptyStats);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [from, setFrom] = useState<number | null>(null);
    const [to, setTo] = useState<number | null>(null);

    const [formOpen, setFormOpen] = useState(false);
    const [editingService, setEditingService] = useState<ServiceType | null>(
        null,
    );

    const fetchServices = useCallback(
        async (pageNumber = 1) => {
            setLoading(true);

            try {
                const response = await axios.get('/admin/services/getdata', {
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
                setServices(response.data.services.data);
                setPage(response.data.services.current_page);
                setLastPage(response.data.services.last_page);
                setTotal(response.data.services.total);
                setFrom(response.data.services.from ?? null);
                setTo(response.data.services.to ?? null);
            } catch (error: any) {
                toast.error(
                    error.response?.data?.message ??
                        'Failed to load services. Please try again.',
                );
            } finally {
                setLoading(false);
            }
        },
        [search, statusFilter],
    );

    useEffect(() => {
        const timer = setTimeout(() => {
            void fetchServices(1);
        }, 300);

        return () => clearTimeout(timer);
    }, [fetchServices]);

    const openCreate = () => {
        setEditingService(null);
        setFormOpen(true);
    };

    const openEdit = (service: ServiceType) => {
        setEditingService(service);
        setFormOpen(true);
    };

    const handleSaved = () => {
        void fetchServices(editingService ? page : 1);
    };

    const handleDeleted = () => {
        void fetchServices(
            services.length === 1 && page > 1 ? page - 1 : page,
        );
    };

    const clearFilters = () => {
        setSearch('');
        setStatusFilter('all');
    };

    const statCards = [
        {
            label: 'Total services',
            value: stats.total,
            icon: Wrench,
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
            label: 'Service jobs',
            value: stats.jobs,
            icon: ClipboardList,
            tone: 'bg-[#FFF4C2] text-[#0B1220] dark:bg-[#FFD400]/15 dark:text-[#FFD400]',
        },
    ];

    return (
        <>
            <Head title="Services">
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
                                Service
                            </p>
                            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                                Services
                            </h1>
                            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                Manage service details used when creating
                                service jobs — set the service name and
                                availability.
                            </p>
                        </div>

                        <Button
                            onClick={openCreate}
                            className="h-11 rounded-lg sm:h-10"
                        >
                            <Plus className="mr-2 h-4 w-4" />
                            New service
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

                <ServiceTable
                    services={services}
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
                    onPageChange={(pageNumber) => void fetchServices(pageNumber)}
                    onEdit={openEdit}
                    onDeleted={handleDeleted}
                />
            </div>

            <ServiceFormDialog
                open={formOpen}
                onOpenChange={setFormOpen}
                editingService={editingService}
                onSaved={handleSaved}
            />
        </>
    );
}

Index.layout = {
    breadcrumbs: [
        {
            title: 'Services',
            href: adminServices(),
        },
    ],
};
