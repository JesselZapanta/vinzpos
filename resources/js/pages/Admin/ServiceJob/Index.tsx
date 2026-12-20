import { Head } from '@inertiajs/react';
import axios from 'axios';
import {
    CalendarDays,
    CircleCheck,
    ClipboardList,
    Clock,
    Plus,
    Wrench,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';

import type { ServiceJobStatusFilter } from '@/components/service-jobs/utils';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { serviceJobs as adminServiceJobs } from '@/routes/admin';
import type {
    AdminServiceJobStats,
    ServiceJob,
    ServiceType,
    TechnicianSummary,
} from '@/types/types';

import AssignServiceJobDialog from './AssignServiceJobDialog';
import ServiceJobFormDialog from './ServiceJobFormDialog';
import ServiceJobTable from './ServiceJobTable';
import ServiceJobViewDialog from './ServiceJobViewDialog';

const emptyStats: AdminServiceJobStats = {
    total: 0,
    pending: 0,
    scheduled: 0,
    in_progress: 0,
    completed: 0,
    cancelled: 0,
    unassigned: 0,
};

export default function Index() {
    const [jobs, setJobs] = useState<ServiceJob[]>([]);
    const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);
    const [technicians, setTechnicians] = useState<TechnicianSummary[]>([]);
    const [stats, setStats] = useState<AdminServiceJobStats>(emptyStats);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] =
        useState<ServiceJobStatusFilter>('all');
    const [technicianFilter, setTechnicianFilter] = useState('all');

    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [from, setFrom] = useState<number | null>(null);
    const [to, setTo] = useState<number | null>(null);
    const [busyId, setBusyId] = useState<number | null>(null);

    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState<ServiceJob | null>(null);
    const [viewOpen, setViewOpen] = useState(false);
    const [viewing, setViewing] = useState<ServiceJob | null>(null);
    const [assignOpen, setAssignOpen] = useState(false);
    const [assigning, setAssigning] = useState<ServiceJob | null>(null);

    const fetchJobs = useCallback(
        async (pageNumber = 1) => {
            setLoading(true);

            try {
                const response = await axios.get(
                    '/admin/service-jobs/getdata',
                    {
                        params: {
                            page: pageNumber,
                            search: search || undefined,
                            status:
                                statusFilter === 'all'
                                    ? undefined
                                    : statusFilter,
                            technician:
                                technicianFilter === 'all'
                                    ? undefined
                                    : technicianFilter,
                        },
                    },
                );

                setJobs(response.data.jobs.data);
                setPage(response.data.jobs.current_page);
                setLastPage(response.data.jobs.last_page);
                setTotal(response.data.jobs.total);
                setFrom(response.data.jobs.from ?? null);
                setTo(response.data.jobs.to ?? null);
                setServiceTypes(response.data.service_types ?? []);
                setTechnicians(response.data.technicians ?? []);
                setStats(response.data.stats ?? emptyStats);
            } catch (error: any) {
                toast.error(
                    error.response?.data?.message ??
                        'Failed to load service jobs. Please try again.',
                );
            } finally {
                setLoading(false);
            }
        },
        [search, statusFilter, technicianFilter],
    );

    useEffect(() => {
        const timer = setTimeout(() => {
            void fetchJobs(1);
        }, 300);

        return () => clearTimeout(timer);
    }, [fetchJobs]);

    const refreshAfterChange = (removedOne = false) => {
        const targetPage =
            removedOne && jobs.length === 1 && page > 1 ? page - 1 : page;

        void fetchJobs(targetPage);
    };

    const openCreate = () => {
        setEditing(null);
        setFormOpen(true);
    };

    const loadJob = async (job: ServiceJob): Promise<ServiceJob | null> => {
        try {
            const response = await axios.get(
                `/admin/service-jobs/${job.id}/show`,
            );

            return response.data.job as ServiceJob;
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ?? 'Failed to load service job.',
            );

            return null;
        }
    };

    const openEdit = async (job: ServiceJob) => {
        setBusyId(job.id);
        const full = await loadJob(job);
        setBusyId(null);

        if (!full) {
            return;
        }

        setEditing(full);
        setFormOpen(true);
    };

    const openView = async (job: ServiceJob) => {
        setBusyId(job.id);
        const full = await loadJob(job);
        setBusyId(null);

        if (!full) {
            return;
        }

        setViewing(full);
        setViewOpen(true);
    };

    const openAssign = (job: ServiceJob) => {
        setAssigning(job);
        setAssignOpen(true);
    };

    const handleAssignFromView = (job: ServiceJob) => {
        setViewOpen(false);
        openAssign(job);
    };

    const handleEditFromView = (job: ServiceJob) => {
        setViewOpen(false);
        void openEdit(job);
    };

    const handleCancel = async (job: ServiceJob) => {
        setBusyId(job.id);

        try {
            const response = await axios.post(
                `/admin/service-jobs/${job.id}/cancel`,
            );
            toast.success(response.data.message);
            refreshAfterChange();
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ??
                    'Failed to cancel the service job.',
            );
        } finally {
            setBusyId(null);
        }
    };

    const handleDelete = async (job: ServiceJob) => {
        setBusyId(job.id);

        try {
            const response = await axios.delete(
                `/admin/service-jobs/${job.id}`,
            );
            toast.success(response.data.message);
            const targetPage =
                jobs.length === 1 && page > 1 ? page - 1 : page;
            await fetchJobs(targetPage);
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ??
                    'Failed to delete the service job.',
            );
            throw error;
        } finally {
            setBusyId(null);
        }
    };

    const handleSaved = () => {
        void fetchJobs(editing ? page : 1);
    };

    const clearFilters = () => {
        setSearch('');
        setStatusFilter('all');
        setTechnicianFilter('all');
    };

    const statCards = [
        {
            label: 'Total jobs',
            value: stats.total,
            icon: ClipboardList,
            tone: 'bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]',
        },
        {
            label: 'Pending',
            value: stats.pending,
            icon: Clock,
            tone: 'bg-[#FFF4C2] text-[#0B1220] dark:bg-[#FFD400]/15 dark:text-[#FFD400]',
        },
        {
            label: 'Scheduled',
            value: stats.scheduled,
            icon: CalendarDays,
            tone: 'bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-300',
        },
        {
            label: 'In progress',
            value: stats.in_progress,
            icon: Wrench,
            tone: 'bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300',
        },
        {
            label: 'Completed',
            value: stats.completed,
            icon: CircleCheck,
            tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300',
        },
    ];

    return (
        <>
            <Head title="Service Jobs">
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
                                Service jobs
                            </h1>
                            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                Create repair and installation jobs, assign
                                technicians, and track each job to completion.
                            </p>
                        </div>

                        <Button
                            onClick={openCreate}
                            className="h-11 rounded-lg sm:h-10"
                        >
                            <Plus className="mr-2 h-4 w-4" />
                            New job
                        </Button>
                    </div>

                    <dl className="relative grid grid-cols-2 gap-px border-t border-black/5 bg-border sm:grid-cols-5 dark:border-white/5">
                        {statCards.map((stat, index) => {
                            const Icon = stat.icon;

                            return (
                                <div
                                    key={stat.label}
                                    className={cn(
                                        'flex items-center gap-3 bg-card p-4 sm:p-5',
                                        index === statCards.length - 1 &&
                                            'col-span-2 sm:col-span-1',
                                    )}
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

                <ServiceJobTable
                    jobs={jobs}
                    technicians={technicians}
                    loading={loading}
                    search={search}
                    statusFilter={statusFilter}
                    technicianFilter={technicianFilter}
                    page={page}
                    lastPage={lastPage}
                    total={total}
                    from={from}
                    to={to}
                    busyId={busyId}
                    onSearchChange={setSearch}
                    onStatusFilterChange={setStatusFilter}
                    onTechnicianFilterChange={setTechnicianFilter}
                    onClearFilters={clearFilters}
                    onPageChange={(pageNumber) => void fetchJobs(pageNumber)}
                    onView={(job) => void openView(job)}
                    onEdit={(job) => void openEdit(job)}
                    onAssign={openAssign}
                    onCancel={(job) => void handleCancel(job)}
                    onDelete={handleDelete}
                />
            </div>

            <ServiceJobFormDialog
                open={formOpen}
                onOpenChange={setFormOpen}
                editing={editing}
                serviceTypes={serviceTypes}
                technicians={technicians}
                onSaved={handleSaved}
            />

            <ServiceJobViewDialog
                open={viewOpen}
                onOpenChange={setViewOpen}
                job={viewing}
                onAssign={handleAssignFromView}
                onEdit={handleEditFromView}
                onCancelled={() => refreshAfterChange()}
            />

            <AssignServiceJobDialog
                open={assignOpen}
                onOpenChange={setAssignOpen}
                job={assigning}
                technicians={technicians}
                onAssigned={() => refreshAfterChange()}
            />
        </>
    );
}

Index.layout = {
    breadcrumbs: [
        {
            title: 'Service Jobs',
            href: adminServiceJobs(),
        },
    ],
};
