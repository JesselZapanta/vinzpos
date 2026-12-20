import { Head, Link } from '@inertiajs/react';
import axios from 'axios';
import {
    CalendarDays,
    CircleCheck,
    ClipboardList,
    Wrench,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';

import type { ServiceJobStatusFilter } from '@/components/service-jobs/utils';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
    allJobs as technicianAllJobs,
    dashboard,
    jobs as technicianJobs,
} from '@/routes/technician';
import type { ServiceJob } from '@/types/types';

import TechnicianJobTable from '../Jobs/TechnicianJobTable';

type AllJobsStats = {
    total: number;
    scheduled: number;
    in_progress: number;
    completed: number;
};

const emptyStats: AllJobsStats = {
    total: 0,
    scheduled: 0,
    in_progress: 0,
    completed: 0,
};

export default function Index() {
    const [jobs, setJobs] = useState<ServiceJob[]>([]);
    const [stats, setStats] = useState<AllJobsStats>(emptyStats);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] =
        useState<ServiceJobStatusFilter>('all');
    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [from, setFrom] = useState<number | null>(null);
    const [to, setTo] = useState<number | null>(null);
    const [takingId, setTakingId] = useState<number | null>(null);

    const fetchJobs = useCallback(
        async (pageNumber = 1) => {
            setLoading(true);

            try {
                const response = await axios.get(
                    '/technician/all-jobs/getdata',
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

                setJobs(response.data.jobs.data);
                setPage(response.data.jobs.current_page);
                setLastPage(response.data.jobs.last_page);
                setTotal(response.data.jobs.total);
                setFrom(response.data.jobs.from ?? null);
                setTo(response.data.jobs.to ?? null);
                setStats(response.data.stats ?? emptyStats);
            } catch (error: any) {
                toast.error(
                    error.response?.data?.message ??
                        'Failed to load all jobs. Please try again.',
                );
            } finally {
                setLoading(false);
            }
        },
        [search, statusFilter],
    );

    useEffect(() => {
        const timer = setTimeout(() => {
            void fetchJobs(1);
        }, 300);

        return () => clearTimeout(timer);
    }, [fetchJobs]);

    const clearFilters = () => {
        setSearch('');
        setStatusFilter('all');
    };

    const takeJob = async (job: ServiceJob) => {
        setTakingId(job.id);

        try {
            const response = await axios.post(
                `/technician/jobs/${job.id}/take`,
            );

            toast.success(response.data.message);
            await fetchJobs(page);
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ?? 'Unable to take this job.',
            );

            if (error.response?.status === 409) {
                await fetchJobs(page);
            }
        } finally {
            setTakingId(null);
        }
    };

    const statCards = [
        {
            label: 'Total jobs',
            value: stats.total,
            icon: ClipboardList,
            tone: 'bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]',
        },
        {
            label: 'Scheduled',
            value: stats.scheduled,
            icon: CalendarDays,
            tone: 'bg-[#FFF4C2] text-[#0B1220] dark:bg-[#FFD400]/15 dark:text-[#FFD400]',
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
            <Head title="All Jobs">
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
                                Technician
                            </p>
                            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                                All jobs
                            </h1>
                            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                View all service jobs across the team. Jobs
                                assigned to you or still unassigned can be
                                updated; take an unassigned job to assign it to
                                yourself.
                            </p>
                        </div>

                        <div className="flex flex-col gap-2 sm:flex-row">
                            <Button
                                asChild
                                variant="outline"
                                className="h-11 rounded-lg sm:h-10"
                            >
                                <Link href={technicianJobs()}>
                                    <ClipboardList className="mr-2 h-4 w-4" />
                                    My jobs
                                </Link>
                            </Button>
                        </div>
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

                <TechnicianJobTable
                    jobs={jobs}
                    loading={loading}
                    search={search}
                    statusFilter={statusFilter}
                    page={page}
                    lastPage={lastPage}
                    total={total}
                    from={from}
                    to={to}
                    showTechnician
                    tableTitle="All jobs"
                    takingId={takingId}
                    onTake={(job) => void takeJob(job)}
                    onSearchChange={setSearch}
                    onStatusFilterChange={setStatusFilter}
                    onClearFilters={clearFilters}
                    onPageChange={(pageNumber) => void fetchJobs(pageNumber)}
                />
            </div>
        </>
    );
}

Index.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
        {
            title: 'All Jobs',
            href: technicianAllJobs(),
        },
    ],
};
