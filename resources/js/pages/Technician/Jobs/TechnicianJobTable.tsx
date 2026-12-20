import { Link } from '@inertiajs/react';
import {
    ChevronLeft,
    ChevronRight,
    ClipboardList,
    Eye,
    Search,
    UserPlus,
    Wrench,
    X,
} from 'lucide-react';
import { useMemo } from 'react';

import {
    ServiceJobPriorityBadge,
    ServiceJobStatusBadge,
} from '@/components/service-jobs/StatusBadge';
import {
    activeTechnicianNames,
    customerName,
    formatDateTime,
    hasActiveTechnicians,
    serviceJobStatuses,
    serviceJobStatusMeta,
} from '@/components/service-jobs/utils';
import type { ServiceJobStatusFilter } from '@/components/service-jobs/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { detail as technicianJobDetail } from '@/routes/technician/jobs';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import type { ServiceJob } from '@/types/types';

type Props = {
    jobs: ServiceJob[];
    loading: boolean;
    search: string;
    statusFilter: ServiceJobStatusFilter;
    page: number;
    lastPage: number;
    total: number;
    from: number | null;
    to: number | null;
    showTechnician?: boolean;
    tableTitle?: string;
    takingId?: number | null;
    onTake?: (job: ServiceJob) => void;
    onSearchChange: (value: string) => void;
    onStatusFilterChange: (value: ServiceJobStatusFilter) => void;
    onClearFilters: () => void;
    onPageChange: (page: number) => void;
};

const filterTriggerClassName =
    'h-11! w-full rounded-lg border-black/10 bg-[#F7F8F4] px-3 text-sm shadow-none sm:h-10! sm:w-44 dark:border-white/10 dark:bg-white/5';

const tableHeadClass =
    'text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400';

function paginationRange(
    current: number,
    last: number,
): Array<number | 'ellipsis'> {
    if (last <= 7) {
        return Array.from({ length: last }, (_, index) => index + 1);
    }

    const pages = new Set<number>([1, last, current - 1, current, current + 1]);
    const sorted = [...pages]
        .filter((page) => page >= 1 && page <= last)
        .sort((a, b) => a - b);
    const range: Array<number | 'ellipsis'> = [];

    sorted.forEach((page, index) => {
        if (index > 0 && page - sorted[index - 1] > 1) {
            range.push('ellipsis');
        }

        range.push(page);
    });

    return range;
}

export default function TechnicianJobTable({
    jobs,
    loading,
    search,
    statusFilter,
    page,
    lastPage,
    total,
    from,
    to,
    showTechnician = false,
    tableTitle = 'Assigned jobs',
    takingId = null,
    onTake,
    onSearchChange,
    onStatusFilterChange,
    onClearFilters,
    onPageChange,
}: Props) {
    const hasFilters = search !== '' || statusFilter !== 'all';
    const pages = useMemo(
        () => paginationRange(page, lastPage),
        [page, lastPage],
    );

    return (
        <section className="overflow-hidden rounded-2xl border border-black/5 bg-card shadow-sm dark:border-white/5">
            <header className="border-b border-black/5 p-4 sm:p-5 dark:border-white/5">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                            <Wrench
                                className="h-4 w-4"
                                aria-hidden="true"
                            />
                        </span>
                        <div>
                            <h2 className="text-sm font-semibold">
                                {tableTitle}
                            </h2>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                {total} {total === 1 ? 'job' : 'jobs'}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                        <div className="relative w-full sm:w-64">
                            <Search
                                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                                aria-hidden="true"
                            />
                            <Input
                                type="search"
                                value={search}
                                onChange={(event) =>
                                    onSearchChange(event.target.value)
                                }
                                placeholder="Job number, title, or customer"
                                aria-label="Search assigned jobs"
                                className="h-11 rounded-lg border-black/10 bg-[#F7F8F4] pl-9 text-sm shadow-none sm:h-10 dark:border-white/10 dark:bg-white/5"
                            />
                        </div>

                        <Select
                            value={statusFilter}
                            onValueChange={(value) =>
                                onStatusFilterChange(
                                    value as ServiceJobStatusFilter,
                                )
                            }
                        >
                            <SelectTrigger
                                aria-label="Filter by status"
                                className={filterTriggerClassName}
                            >
                                <SelectValue placeholder="All statuses" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">
                                    All statuses
                                </SelectItem>
                                {serviceJobStatuses.map((status) => (
                                    <SelectItem key={status} value={status}>
                                        {serviceJobStatusMeta[status].label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        {hasFilters && (
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={onClearFilters}
                                className="h-11 rounded-lg px-3 text-slate-500 sm:h-10 dark:text-slate-400"
                            >
                                <X className="mr-1.5 h-4 w-4" />
                                Clear
                            </Button>
                        )}
                    </div>
                </div>
            </header>

            <div className="overflow-x-auto">
                <Table
                    aria-label={
                        showTechnician
                            ? 'All service jobs'
                            : 'Assigned service jobs'
                    }
                >
                    <TableHeader>
                        <TableRow className="border-black/5 bg-[#F7F8F4] hover:bg-[#F7F8F4] dark:border-white/5 dark:bg-white/5 dark:hover:bg-white/5">
                            <TableHead className={tableHeadClass}>
                                Job
                            </TableHead>
                            <TableHead
                                className={cn(
                                    tableHeadClass,
                                    'hidden md:table-cell',
                                )}
                            >
                                Customer
                            </TableHead>
                            <TableHead
                                className={cn(
                                    tableHeadClass,
                                    'hidden lg:table-cell',
                                )}
                            >
                                Service
                            </TableHead>
                            {showTechnician && (
                                <TableHead
                                    className={cn(
                                        tableHeadClass,
                                        'hidden md:table-cell',
                                    )}
                                >
                                    Technician
                                </TableHead>
                            )}
                            <TableHead
                                className={cn(
                                    tableHeadClass,
                                    'hidden sm:table-cell',
                                )}
                            >
                                Scheduled
                            </TableHead>
                            <TableHead
                                className={cn(
                                    tableHeadClass,
                                    'hidden sm:table-cell',
                                )}
                            >
                                Status
                            </TableHead>
                            <TableHead
                                className={cn(tableHeadClass, 'text-right')}
                            >
                                Action
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            Array.from({ length: 5 }).map((_, index) => (
                                <TableRow
                                    key={index}
                                    className="border-black/5 dark:border-white/5"
                                >
                                    <TableCell>
                                        <div className="space-y-2">
                                            <Skeleton className="h-4 w-24" />
                                            <Skeleton className="h-3 w-36" />
                                            <Skeleton className="h-3 w-28" />
                                        </div>
                                    </TableCell>
                                    <TableCell className="hidden md:table-cell">
                                        <Skeleton className="h-4 w-28" />
                                    </TableCell>
                                    <TableCell className="hidden lg:table-cell">
                                        <Skeleton className="h-4 w-24" />
                                    </TableCell>
                                    {showTechnician && (
                                        <TableCell className="hidden md:table-cell">
                                            <Skeleton className="h-4 w-24" />
                                        </TableCell>
                                    )}
                                    <TableCell className="hidden sm:table-cell">
                                        <Skeleton className="h-4 w-28" />
                                    </TableCell>
                                    <TableCell className="hidden sm:table-cell">
                                        <Skeleton className="h-5 w-20 rounded-full" />
                                    </TableCell>
                                    <TableCell>
                                        <Skeleton className="ml-auto h-8 w-16" />
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : jobs.length > 0 ? (
                            jobs.map((job) => {
                                const meta = serviceJobStatusMeta[job.status];
                                const technicianNames = showTechnician
                                    ? activeTechnicianNames(
                                          job.active_assignments,
                                      )
                                    : '';
                                const assigned = showTechnician
                                    ? hasActiveTechnicians(
                                          job.active_assignments,
                                      )
                                    : false;

                                return (
                                    <TableRow
                                        key={job.id}
                                        className="border-black/5 hover:bg-[#F7F8F4] dark:border-white/5 dark:hover:bg-white/5"
                                    >
                                        <TableCell>
                                            <div className="min-w-0">
                                                <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                                                    <span className="truncate text-sm font-semibold">
                                                        {job.job_number}
                                                    </span>
                                                    <ServiceJobPriorityBadge
                                                        priority={job.priority}
                                                    />
                                                    <span
                                                        className={cn(
                                                            'h-1.5 w-1.5 shrink-0 rounded-full sm:hidden',
                                                            meta.dot,
                                                        )}
                                                        aria-hidden="true"
                                                    />
                                                </div>
                                                <p className="truncate text-xs font-medium text-slate-700 dark:text-slate-300">
                                                    {job.title}
                                                </p>
                                                <p className="truncate text-xs text-slate-500 md:hidden dark:text-slate-400">
                                                    {customerName(job.customer)}
                                                </p>
                                                {showTechnician && (
                                                    <p className="truncate text-xs text-slate-500 md:hidden dark:text-slate-400">
                                                        {technicianNames}
                                                    </p>
                                                )}
                                                <p className="truncate text-xs text-slate-500 sm:hidden dark:text-slate-400">
                                                    {job.service_type?.name ??
                                                        'Service'}{' '}
                                                    ·{' '}
                                                    {formatDateTime(
                                                        job.scheduled_at,
                                                    )}
                                                </p>
                                            </div>
                                        </TableCell>

                                        <TableCell className="hidden md:table-cell">
                                            <p className="text-sm">
                                                {customerName(job.customer)}
                                            </p>
                                            {job.customer?.tin && (
                                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                                    TIN {job.customer.tin}
                                                </p>
                                            )}
                                        </TableCell>

                                        <TableCell className="hidden text-sm lg:table-cell">
                                            {job.service_type?.name ?? '—'}
                                        </TableCell>

                                        {showTechnician && (
                                            <TableCell className="hidden md:table-cell">
                                                {assigned ? (
                                                    <p className="text-sm">
                                                        {technicianNames}
                                                    </p>
                                                ) : (
                                                    <span className="inline-flex items-center rounded-full bg-[#FFF4C2] px-2.5 py-1 text-[10px] font-semibold tracking-wide text-[#0B1220] uppercase dark:bg-[#FFD400]/15 dark:text-[#FFD400]">
                                                        Unassigned
                                                    </span>
                                                )}
                                            </TableCell>
                                        )}

                                        <TableCell className="hidden text-xs whitespace-nowrap text-slate-600 sm:table-cell dark:text-slate-400">
                                            {formatDateTime(job.scheduled_at)}
                                        </TableCell>

                                        <TableCell className="hidden sm:table-cell">
                                            <ServiceJobStatusBadge
                                                status={job.status}
                                            />
                                        </TableCell>

                                        <TableCell>
                                            <div className="flex justify-end gap-1.5">
                                                {showTechnician &&
                                                    !assigned &&
                                                    onTake &&
                                                    job.status !== 'completed' &&
                                                    job.status !==
                                                        'cancelled' && (
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            onClick={() =>
                                                                onTake(job)
                                                            }
                                                            disabled={
                                                                takingId ===
                                                                job.id
                                                            }
                                                            aria-label={`Take ${job.job_number}`}
                                                            title="Take job"
                                                            className="h-11 w-11 rounded-lg px-0 text-xs sm:h-8 sm:w-auto sm:px-3"
                                                        >
                                                            {takingId ===
                                                            job.id ? (
                                                                <Spinner />
                                                            ) : (
                                                                <UserPlus className="h-3.5 w-3.5 sm:mr-1" />
                                                            )}
                                                            <span className="hidden sm:inline">
                                                                Take
                                                            </span>
                                                        </Button>
                                                    )}
                                                <Button
                                                    asChild
                                                    variant="outline"
                                                    className="h-11 w-11 rounded-lg px-0 sm:h-8 sm:w-8"
                                                >
                                                    <Link
                                                        href={technicianJobDetail.url(
                                                            job.id,
                                                        )}
                                                        aria-label={`Open ${job.job_number}`}
                                                        title="Open job"
                                                    >
                                                        <Eye className="h-3.5 w-3.5" />
                                                    </Link>
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        ) : (
                            <TableRow>
                                <TableCell
                                    colSpan={showTechnician ? 7 : 6}
                                    className="py-16 text-center"
                                >
                                    <div className="flex flex-col items-center justify-center gap-2">
                                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                                            <ClipboardList className="h-5 w-5" />
                                        </span>
                                        <p className="text-sm font-medium">
                                            No jobs assigned to you
                                        </p>
                                        <p className="max-w-xs text-xs text-slate-500 dark:text-slate-400">
                                            {hasFilters
                                                ? 'Try a different search or clear your filters.'
                                                : 'When the administrator assigns you a service job, it will appear here.'}
                                        </p>
                                        {hasFilters && (
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={onClearFilters}
                                                className="mt-2 h-11 rounded-lg px-3 sm:h-8"
                                            >
                                                Clear filters
                                            </Button>
                                        )}
                                    </div>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            <footer className="flex flex-col gap-3 border-t border-black/5 px-4 py-3 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:border-white/5 dark:text-slate-400">
                <p>
                    {total > 0
                        ? `Showing ${from ?? 0}–${to ?? 0} of ${total}`
                        : 'No assigned jobs to show'}
                </p>

                <div className="flex items-center gap-1">
                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => onPageChange(page - 1)}
                        disabled={page <= 1 || loading}
                        aria-label="Previous page"
                        className="h-11 w-11 rounded-lg sm:h-8 sm:w-8"
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </Button>

                    <div className="hidden items-center gap-1 sm:flex">
                        {pages.map((item, index) =>
                            item === 'ellipsis' ? (
                                <span
                                    key={`ellipsis-${index}`}
                                    className="px-1.5"
                                >
                                    …
                                </span>
                            ) : (
                                <Button
                                    key={item}
                                    type="button"
                                    variant={
                                        item === page ? 'default' : 'ghost'
                                    }
                                    size="icon"
                                    onClick={() => onPageChange(item)}
                                    disabled={loading}
                                    aria-label={`Page ${item}`}
                                    aria-current={
                                        item === page ? 'page' : undefined
                                    }
                                    className={cn(
                                        'h-8 w-8 rounded-lg text-xs',
                                        item !== page &&
                                            'text-slate-600 dark:text-slate-400',
                                    )}
                                >
                                    {item}
                                </Button>
                            ),
                        )}
                    </div>

                    <span className="sm:hidden">
                        Page {page} of {lastPage}
                    </span>

                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => onPageChange(page + 1)}
                        disabled={page >= lastPage || loading}
                        aria-label="Next page"
                        className="h-11 w-11 rounded-lg sm:h-8 sm:w-8"
                    >
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>
            </footer>
        </section>
    );
}
