import {
    ChevronLeft,
    ChevronRight,
    ClipboardList,
    MoreHorizontal,
    Search,
    TriangleAlert,
    X,
} from 'lucide-react';
import { useMemo, useState } from 'react';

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
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import type { ServiceJob, TechnicianSummary } from '@/types/types';

type Props = {
    jobs: ServiceJob[];
    technicians: TechnicianSummary[];
    loading: boolean;
    search: string;
    statusFilter: ServiceJobStatusFilter;
    technicianFilter: string;
    page: number;
    lastPage: number;
    total: number;
    from: number | null;
    to: number | null;
    busyId: number | null;
    onSearchChange: (value: string) => void;
    onStatusFilterChange: (value: ServiceJobStatusFilter) => void;
    onTechnicianFilterChange: (value: string) => void;
    onClearFilters: () => void;
    onPageChange: (page: number) => void;
    onView: (job: ServiceJob) => void;
    onEdit: (job: ServiceJob) => void;
    onAssign: (job: ServiceJob) => void;
    onCancel: (job: ServiceJob) => void;
    onDelete: (job: ServiceJob) => Promise<void>;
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

export default function ServiceJobTable({
    jobs,
    technicians,
    loading,
    search,
    statusFilter,
    technicianFilter,
    page,
    lastPage,
    total,
    from,
    to,
    busyId,
    onSearchChange,
    onStatusFilterChange,
    onTechnicianFilterChange,
    onClearFilters,
    onPageChange,
    onView,
    onEdit,
    onAssign,
    onCancel,
    onDelete,
}: Props) {
    const [deleteTarget, setDeleteTarget] = useState<ServiceJob | null>(null);
    const [confirmingDelete, setConfirmingDelete] = useState(false);

    const hasFilters =
        search !== '' ||
        statusFilter !== 'all' ||
        technicianFilter !== 'all';
    const pages = useMemo(
        () => paginationRange(page, lastPage),
        [page, lastPage],
    );

    const handleDelete = async () => {
        if (!deleteTarget) {
            return;
        }

        setConfirmingDelete(true);

        try {
            await onDelete(deleteTarget);
            setDeleteTarget(null);
        } catch {
            /* the parent surfaces the error toast */
        } finally {
            setConfirmingDelete(false);
        }
    };

    return (
        <>
            <section className="overflow-hidden rounded-2xl border border-black/5 bg-card shadow-sm dark:border-white/5">
                <header className="border-b border-black/5 p-4 sm:p-5 dark:border-white/5">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex items-center gap-2.5">
                            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                                <ClipboardList
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <div>
                                <h2 className="text-sm font-semibold">
                                    Service jobs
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
                                    aria-label="Search service jobs"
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
                                        <SelectItem
                                            key={status}
                                            value={status}
                                        >
                                            {
                                                serviceJobStatusMeta[status]
                                                    .label
                                            }
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <Select
                                value={technicianFilter}
                                onValueChange={onTechnicianFilterChange}
                            >
                                <SelectTrigger
                                    aria-label="Filter by technician"
                                    className={filterTriggerClassName}
                                >
                                    <SelectValue placeholder="All technicians" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All technicians
                                    </SelectItem>
                                    <SelectItem value="unassigned">
                                        Unassigned
                                    </SelectItem>
                                    {technicians.map((technician) => (
                                        <SelectItem
                                            key={technician.id}
                                            value={String(technician.id)}
                                        >
                                            {technician.first_name}{' '}
                                            {technician.last_name}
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
                    <Table aria-label="Service jobs">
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
                                <TableHead
                                    className={cn(
                                        tableHeadClass,
                                        'hidden md:table-cell',
                                    )}
                                >
                                    Technician
                                </TableHead>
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
                                    className={cn(
                                        tableHeadClass,
                                        'text-right',
                                    )}
                                >
                                    Actions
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
                                        <TableCell className="hidden md:table-cell">
                                            <Skeleton className="h-4 w-24" />
                                        </TableCell>
                                        <TableCell className="hidden sm:table-cell">
                                            <Skeleton className="h-4 w-28" />
                                        </TableCell>
                                        <TableCell className="hidden sm:table-cell">
                                            <Skeleton className="h-5 w-20 rounded-full" />
                                        </TableCell>
                                        <TableCell>
                                            <Skeleton className="ml-auto h-8 w-8" />
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : jobs.length > 0 ? (
                                jobs.map((job) => {
                                    const meta =
                                        serviceJobStatusMeta[job.status];
                                    const technicianNames =
                                        activeTechnicianNames(
                                            job.active_assignments,
                                        );
                                    const assigned = hasActiveTechnicians(
                                        job.active_assignments,
                                    );
                                    const active =
                                        job.status !== 'completed' &&
                                        job.status !== 'cancelled';
                                    const canDelete =
                                        job.status === 'pending' ||
                                        job.status === 'cancelled';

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
                                                            priority={
                                                                job.priority
                                                            }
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
                                                        {customerName(
                                                            job.customer,
                                                        )}
                                                    </p>
                                                    <p className="truncate text-xs text-slate-500 md:hidden dark:text-slate-400">
                                                        {technicianNames} ·{' '}
                                                        {job.scheduled_at
                                                            ? formatDateTime(
                                                                  job.scheduled_at,
                                                              )
                                                            : 'No schedule'}
                                                    </p>
                                                </div>
                                            </TableCell>

                                            <TableCell className="hidden md:table-cell">
                                                <p className="text-sm">
                                                    {customerName(
                                                        job.customer,
                                                    )}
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

                                            <TableCell className="hidden text-xs whitespace-nowrap text-slate-600 sm:table-cell dark:text-slate-400">
                                                {formatDateTime(
                                                    job.scheduled_at,
                                                )}
                                            </TableCell>

                                            <TableCell className="hidden sm:table-cell">
                                                <ServiceJobStatusBadge
                                                    status={job.status}
                                                />
                                            </TableCell>

                                            <TableCell>
                                                <div className="flex justify-end">
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger
                                                            asChild
                                                        >
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                disabled={
                                                                    busyId ===
                                                                    job.id
                                                                }
                                                                className="h-11 w-11 rounded-lg text-slate-500 sm:h-8 sm:w-8 dark:text-slate-400"
                                                                aria-label={`Actions for ${job.job_number}`}
                                                            >
                                                                <MoreHorizontal className="h-4 w-4" />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
                                                            <DropdownMenuItem
                                                                onSelect={() =>
                                                                    onView(job)
                                                                }
                                                            >
                                                                View details
                                                            </DropdownMenuItem>

                                                            {active && (
                                                                <DropdownMenuItem
                                                                    onSelect={() =>
                                                                        onAssign(
                                                                            job,
                                                                        )
                                                                    }
                                                                >
                                                                    {assigned
                                                                        ? 'Reassign technicians'
                                                                        : 'Assign technicians'}
                                                                </DropdownMenuItem>
                                                            )}

                                                            <DropdownMenuItem
                                                                onSelect={() =>
                                                                    onEdit(job)
                                                                }
                                                            >
                                                                Edit job
                                                            </DropdownMenuItem>

                                                            {active && (
                                                                <>
                                                                    <DropdownMenuSeparator />
                                                                    <DropdownMenuItem
                                                                        className="text-rose-600 focus:text-rose-600 dark:text-rose-400 dark:focus:text-rose-400"
                                                                        onSelect={() =>
                                                                            onCancel(
                                                                                job,
                                                                            )
                                                                        }
                                                                    >
                                                                        Cancel
                                                                        job
                                                                    </DropdownMenuItem>
                                                                </>
                                                            )}

                                                            {canDelete && (
                                                                <DropdownMenuItem
                                                                    className="text-destructive focus:text-destructive"
                                                                    onSelect={() =>
                                                                        setDeleteTarget(
                                                                            job,
                                                                        )
                                                                    }
                                                                >
                                                                    Delete job
                                                                </DropdownMenuItem>
                                                            )}
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            ) : (
                                <TableRow>
                                    <TableCell
                                        colSpan={7}
                                        className="py-16 text-center"
                                    >
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                                                <ClipboardList className="h-5 w-5" />
                                            </span>
                                            <p className="text-sm font-medium">
                                                No service jobs found
                                            </p>
                                            <p className="max-w-xs text-xs text-slate-500 dark:text-slate-400">
                                                Create a new job or adjust your
                                                search and filters.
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
                            : 'No service jobs to show'}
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

            <Dialog
                open={deleteTarget !== null}
                onOpenChange={(value) => {
                    if (!value) {
                        setDeleteTarget(null);
                    }
                }}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <div className="flex items-start gap-3 text-left">
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">
                                <TriangleAlert className="h-5 w-5" />
                            </span>
                            <div>
                                <DialogTitle>Delete service job?</DialogTitle>
                                <DialogDescription>
                                    This permanently removes{' '}
                                    {deleteTarget
                                        ? deleteTarget.job_number
                                        : 'this job'}{' '}
                                    and its assignment history. Only pending or
                                    cancelled jobs can be deleted.
                                </DialogDescription>
                            </div>
                        </div>
                    </DialogHeader>

                    {deleteTarget && (
                        <div className="rounded-xl border border-black/5 bg-[#F7F8F4] px-3.5 py-3 text-sm dark:border-white/5 dark:bg-white/5">
                            <p className="font-medium">
                                {deleteTarget.job_number}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                {deleteTarget.title} ·{' '}
                                {customerName(deleteTarget.customer)}
                            </p>
                        </div>
                    )}

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setDeleteTarget(null)}
                            disabled={confirmingDelete}
                            className="h-11 rounded-lg sm:h-10"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={() => void handleDelete()}
                            disabled={confirmingDelete}
                            className="h-11 rounded-lg sm:h-10"
                        >
                            {confirmingDelete && <Spinner />}
                            Delete job
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
