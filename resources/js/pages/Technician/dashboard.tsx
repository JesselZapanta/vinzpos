import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowUpRight,
    CalendarDays,
    CircleCheck,
    ClipboardList,
    Clock,
    Wrench,
    type LucideIcon,
} from 'lucide-react';

import {
    ServiceJobPriorityBadge,
    ServiceJobStatusBadge,
} from '@/components/service-jobs/StatusBadge';
import {
    customerName,
    formatDateTime,
    formatTime,
} from '@/components/service-jobs/utils';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { dashboard, jobs as technicianJobs } from '@/routes/technician';
import type { ServiceJob, TechnicianJobStats } from '@/types/types';

type TechnicianStat = {
    label: string;
    value: number;
    note: string;
    icon: LucideIcon;
    tone: string;
};

type Props = {
    stats: TechnicianJobStats;
    jobs: ServiceJob[];
    todaySchedule: ServiceJob[];
};

const emptyStats: TechnicianJobStats = {
    assigned: 0,
    scheduled_today: 0,
    in_progress: 0,
    completed_this_month: 0,
};

export default function Dashboard({
    stats = emptyStats,
    jobs = [],
    todaySchedule = [],
}: Props) {
    const { auth } = usePage().props;
    const firstName = auth.user?.first_name ?? 'Technician';
    const today = new Intl.DateTimeFormat('en-PH', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    }).format(new Date());

    const statCards: TechnicianStat[] = [
        {
            label: 'Assigned jobs',
            value: stats.assigned,
            note:
                stats.assigned === 0
                    ? 'No active jobs assigned'
                    : 'Active jobs on your list',
            icon: ClipboardList,
            tone: 'bg-[#FFF4C2] text-[#0B1220] dark:bg-[#FFD400]/15 dark:text-[#FFD400]',
        },
        {
            label: 'Scheduled today',
            value: stats.scheduled_today,
            note:
                stats.scheduled_today === 0
                    ? 'Nothing on the schedule'
                    : 'Visits planned for today',
            icon: CalendarDays,
            tone: 'bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]',
        },
        {
            label: 'In progress',
            value: stats.in_progress,
            note:
                stats.in_progress === 0
                    ? 'No active service jobs'
                    : 'Currently being worked on',
            icon: Clock,
            tone: 'bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300',
        },
        {
            label: 'Completed this month',
            value: stats.completed_this_month,
            note:
                stats.completed_this_month === 0
                    ? 'Completed work will appear here'
                    : 'Jobs finished this month',
            icon: CircleCheck,
            tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300',
        },
    ];

    return (
        <>
            <Head title="Dashboard">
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
                        <div className="max-w-2xl">
                            <p className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.18em] text-[#0B4EA2] uppercase dark:text-[#93C5FD]">
                                <span
                                    className="h-1.5 w-1.5 rounded-full bg-[#FFD400]"
                                    aria-hidden="true"
                                />
                                Technician
                            </p>
                            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                                Dashboard
                            </h1>
                            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                Welcome, {firstName}. View your assigned jobs,
                                keep track of today&apos;s visits, and update
                                each job as you work.
                            </p>

                            <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-black/5 bg-white/70 px-2.5 py-1 font-medium text-slate-600 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                                    <Wrench
                                        className="h-3.5 w-3.5 text-[#0B4EA2] dark:text-[#93C5FD]"
                                        aria-hidden="true"
                                    />
                                    Technician
                                </span>
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-black/5 bg-white/70 px-2.5 py-1 font-medium text-slate-600 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                                    <CalendarDays
                                        className="h-3.5 w-3.5 text-[#0B4EA2] dark:text-[#93C5FD]"
                                        aria-hidden="true"
                                    />
                                    {today}
                                </span>
                            </div>
                        </div>
                    </div>

                    <dl className="relative grid grid-cols-2 gap-px border-t border-black/5 bg-border sm:grid-cols-4 dark:border-white/5">
                        {statCards.map((stat) => (
                            <div
                                key={stat.label}
                                className="flex flex-col gap-2 bg-card p-4 sm:flex-row sm:items-center sm:gap-3 sm:p-5"
                            >
                                <span
                                    className={cn(
                                        'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
                                        stat.tone,
                                    )}
                                >
                                    <stat.icon
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                </span>
                                <div className="min-w-0">
                                    <dt className="text-[10px] font-semibold tracking-[0.14em] text-slate-500 uppercase dark:text-slate-400">
                                        {stat.label}
                                    </dt>
                                    <dd className="mt-1 text-2xl font-semibold tracking-[-0.03em] tabular-nums">
                                        {stat.value}
                                    </dd>
                                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                                        {stat.note}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </dl>
                </section>

                <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.15fr_0.85fr]">
                    <section className="overflow-hidden rounded-2xl border border-black/5 bg-card shadow-sm dark:border-white/5">
                        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-black/5 p-4 sm:p-5 dark:border-white/5">
                            <div className="flex items-center gap-2.5">
                                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                                    <ClipboardList
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                </span>
                                <div>
                                    <h2 className="text-sm font-semibold">
                                        Assigned jobs
                                    </h2>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        Service and installation work assigned
                                        to you.
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="rounded-full bg-muted px-2.5 py-1 text-[10px] font-semibold tracking-wide text-slate-500 uppercase dark:bg-white/5 dark:text-slate-400">
                                    {stats.assigned} active
                                </span>
                                <Button
                                    asChild
                                    variant="outline"
                                    size="sm"
                                    className="h-11 rounded-lg px-3 text-xs sm:h-8"
                                >
                                    <Link href={technicianJobs()}>
                                        View all
                                        <ArrowUpRight
                                            className="ml-1.5 h-3.5 w-3.5"
                                            aria-hidden="true"
                                        />
                                    </Link>
                                </Button>
                            </div>
                        </header>

                        {jobs.length > 0 ? (
                            <ul className="divide-y divide-black/5 dark:divide-white/5">
                                {jobs.map((job) => (
                                    <li
                                        key={job.id}
                                        className="px-4 py-4 sm:px-5"
                                    >
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="text-sm font-semibold">
                                                {job.job_number}
                                            </span>
                                            <ServiceJobStatusBadge
                                                status={job.status}
                                            />
                                            <ServiceJobPriorityBadge
                                                priority={job.priority}
                                            />
                                        </div>
                                        <p className="mt-1 text-sm font-medium">
                                            {job.title}
                                        </p>
                                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                            {customerName(job.customer)} ·{' '}
                                            {job.service_type?.name ??
                                                'Service'}{' '}
                                            ·{' '}
                                            {job.scheduled_at
                                                ? formatDateTime(
                                                      job.scheduled_at,
                                                  )
                                                : 'No schedule'}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <div className="flex flex-col items-center justify-center gap-2 px-6 py-12 text-center">
                                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                                    <Wrench
                                        className="h-5 w-5"
                                        aria-hidden="true"
                                    />
                                </span>
                                <p className="font-medium">
                                    No active jobs assigned yet
                                </p>
                                <p className="max-w-sm text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                                    When the administrator assigns you a
                                    repair, CCTV, WiFi vendo, or internet job,
                                    it will appear here.
                                </p>
                            </div>
                        )}
                    </section>

                    <section className="overflow-hidden rounded-2xl border border-black/5 bg-card shadow-sm dark:border-white/5">
                        <header className="flex items-center justify-between gap-3 border-b border-black/5 p-4 sm:p-5 dark:border-white/5">
                            <div className="flex items-center gap-2.5">
                                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                                    <CalendarDays
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                </span>
                                <div>
                                    <h2 className="text-sm font-semibold">
                                        Today&apos;s schedule
                                    </h2>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        Site checks, installations, and service
                                        visits.
                                    </p>
                                </div>
                            </div>
                            <span className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-[10px] font-semibold tracking-wide text-slate-500 uppercase dark:bg-white/5 dark:text-slate-400">
                                {todaySchedule.length === 0
                                    ? 'No visits'
                                    : `${todaySchedule.length} ${todaySchedule.length === 1 ? 'visit' : 'visits'}`}
                            </span>
                        </header>

                        {todaySchedule.length > 0 ? (
                            <ul className="divide-y divide-black/5 dark:divide-white/5">
                                {todaySchedule.map((job) => (
                                    <li
                                        key={job.id}
                                        className="flex flex-col gap-2 px-4 py-4 sm:flex-row sm:items-start sm:gap-3 sm:px-5"
                                    >
                                        <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-lg bg-[#EDF3FF] px-2.5 py-1 text-xs font-semibold text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                                            <Clock
                                                className="h-3.5 w-3.5"
                                                aria-hidden="true"
                                            />
                                            {formatTime(job.scheduled_at)}
                                        </span>
                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="text-sm font-semibold">
                                                    {job.job_number}
                                                </span>
                                                <ServiceJobStatusBadge
                                                    status={job.status}
                                                />
                                                <ServiceJobPriorityBadge
                                                    priority={job.priority}
                                                />
                                            </div>
                                            <p className="mt-1 text-sm font-medium">
                                                {job.title}
                                            </p>
                                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                                {customerName(job.customer)} ·{' '}
                                                {job.service_type?.name ??
                                                    'Service'}
                                            </p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <div className="flex flex-col items-center justify-center gap-2 px-6 py-12 text-center">
                                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                                    <CalendarDays
                                        className="h-5 w-5"
                                        aria-hidden="true"
                                    />
                                </span>
                                <p className="font-medium">
                                    No appointments scheduled
                                </p>
                                <p className="max-w-sm text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                                    Scheduled site checks and installation
                                    visits will appear here.
                                </p>
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
