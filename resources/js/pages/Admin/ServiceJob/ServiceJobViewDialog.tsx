import axios from 'axios';
import { CalendarDays, ClipboardList, UserCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import {
    ServiceJobPriorityBadge,
    ServiceJobStatusBadge,
} from '@/components/service-jobs/StatusBadge';
import {
    activeTechnicianNames,
    customerName,
    formatDate,
    formatDateTime,
    hasActiveTechnicians,
    personName,
} from '@/components/service-jobs/utils';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import type { ServiceJob } from '@/types/types';

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    job: ServiceJob | null;
    onAssign: (job: ServiceJob) => void;
    onEdit: (job: ServiceJob) => void;
    onCancelled: () => void;
};

export default function ServiceJobViewDialog({
    open,
    onOpenChange,
    job,
    onAssign,
    onEdit,
    onCancelled,
}: Props) {
    const [cancelling, setCancelling] = useState(false);

    useEffect(() => {
        setCancelling(false);
    }, [job, open]);

    const active =
        job !== null &&
        job.status !== 'completed' &&
        job.status !== 'cancelled';
    const assignments = job?.assignments ?? [];
    const assigned = hasActiveTechnicians(job?.active_assignments);

    const handleCancel = async () => {
        if (!job) {
            return;
        }

        setCancelling(true);

        try {
            const response = await axios.post(
                `/admin/service-jobs/${job.id}/cancel`,
            );
            toast.success(response.data.message);
            onOpenChange(false);
            onCancelled();
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ??
                    'Failed to cancel the service job.',
            );
        } finally {
            setCancelling(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="dialog-scrollbar max-h-[90vh] overflow-y-auto sm:max-w-3xl">
                <DialogHeader>
                    <div className="flex items-start gap-3 text-left">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                            <ClipboardList className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                            <DialogTitle className="flex flex-wrap items-center gap-2">
                                {job?.job_number ?? 'Service job'}
                                {job && (
                                    <ServiceJobStatusBadge
                                        status={job.status}
                                    />
                                )}
                            </DialogTitle>
                            <DialogDescription>
                                {job?.title ?? 'Service job details'}
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                {job && (
                    <div className="space-y-4">
                        <dl className="grid grid-cols-1 gap-4 rounded-xl border border-black/5 bg-[#F7F8F4] p-4 sm:grid-cols-2 lg:grid-cols-3 dark:border-white/5 dark:bg-white/5">
                            <div className="min-w-0">
                                <dt className="text-[10px] font-semibold tracking-[0.14em] text-slate-500 uppercase dark:text-slate-400">
                                    Customer
                                </dt>
                                <dd className="mt-1 text-sm font-medium">
                                    {customerName(job.customer)}
                                </dd>
                                {job.customer?.tin && (
                                    <dd className="text-xs text-slate-500 dark:text-slate-400">
                                        TIN {job.customer.tin}
                                    </dd>
                                )}
                                {job.customer?.contact && (
                                    <dd className="text-xs text-slate-500 dark:text-slate-400">
                                        Contact: {job.customer.contact}
                                    </dd>
                                )}
                            </div>

                            <div className="min-w-0">
                                <dt className="text-[10px] font-semibold tracking-[0.14em] text-slate-500 uppercase dark:text-slate-400">
                                    Service type
                                </dt>
                                <dd className="mt-1 text-sm font-medium">
                                    {job.service_type?.name ?? '—'}
                                </dd>
                            </div>

                            <div className="min-w-0">
                                <dt className="text-[10px] font-semibold tracking-[0.14em] text-slate-500 uppercase dark:text-slate-400">
                                    Priority
                                </dt>
                                <dd className="mt-1">
                                    <ServiceJobPriorityBadge
                                        priority={job.priority}
                                    />
                                </dd>
                            </div>

                            <div className="min-w-0">
                                <dt className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.14em] text-slate-500 uppercase dark:text-slate-400">
                                    <CalendarDays
                                        className="h-3.5 w-3.5"
                                        aria-hidden="true"
                                    />
                                    Scheduled
                                </dt>
                                <dd className="mt-1 text-sm">
                                    {formatDateTime(job.scheduled_at)}
                                </dd>
                            </div>

                            <div className="min-w-0">
                                <dt className="text-[10px] font-semibold tracking-[0.14em] text-slate-500 uppercase dark:text-slate-400">
                                    Current technicians
                                </dt>
                                <dd className="mt-1 text-sm font-medium">
                                    {activeTechnicianNames(
                                        job.active_assignments,
                                    )}
                                </dd>
                            </div>

                            <div className="min-w-0">
                                <dt className="text-[10px] font-semibold tracking-[0.14em] text-slate-500 uppercase dark:text-slate-400">
                                    Created
                                </dt>
                                <dd className="mt-1 text-sm">
                                    {personName(job.creator)}
                                </dd>
                                <dd className="text-xs text-slate-500 dark:text-slate-400">
                                    {formatDate(job.created_at)}
                                </dd>
                            </div>
                        </dl>

                        {job.description && (
                            <div className="space-y-1">
                                <h3 className="text-sm font-semibold">
                                    Description
                                </h3>
                                <p className="rounded-xl border border-black/5 bg-[#F7F8F4] px-3.5 py-3 text-sm leading-relaxed text-slate-600 dark:border-white/5 dark:bg-white/5 dark:text-slate-300">
                                    {job.description}
                                </p>
                            </div>
                        )}

                        {job.notes && (
                            <div className="space-y-1">
                                <h3 className="text-sm font-semibold">
                                    Technician notes
                                </h3>
                                <p className="whitespace-pre-wrap rounded-xl border border-black/5 bg-[#F7F8F4] px-3.5 py-3 text-sm leading-relaxed text-slate-600 dark:border-white/5 dark:bg-white/5 dark:text-slate-300">
                                    {job.notes}
                                </p>
                            </div>
                        )}

                        <section className="overflow-hidden rounded-xl border border-black/5 dark:border-white/5">
                            <header className="flex items-center justify-between gap-3 border-b border-black/5 bg-[#F7F8F4] px-4 py-3 dark:border-white/5 dark:bg-white/5">
                                <h3 className="text-sm font-semibold">
                                    Items used
                                </h3>
                                <span className="rounded-full bg-muted px-2.5 py-1 text-[10px] font-semibold tracking-wide text-slate-500 uppercase dark:bg-white/5 dark:text-slate-400">
                                    {(job.items ?? []).length}{' '}
                                    {(job.items ?? []).length === 1
                                        ? 'item'
                                        : 'items'}
                                </span>
                            </header>

                            {(job.items ?? []).length === 0 ? (
                                <p className="px-4 py-4 text-xs text-slate-500 dark:text-slate-400">
                                    No items recorded for this job.
                                </p>
                            ) : (
                                <ul className="divide-y divide-black/5 dark:divide-white/5">
                                    {(job.items ?? []).map((item) => (
                                        <li
                                            key={item.id}
                                            className="flex items-center justify-between gap-3 px-4 py-3"
                                        >
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-medium">
                                                    {item.product?.name ??
                                                        'Product'}
                                                </p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                                    {item.product?.sku ?? '—'}
                                                </p>
                                            </div>
                                            <span className="shrink-0 text-sm font-medium tabular-nums">
                                                {item.quantity}{' '}
                                                {item.product?.unit ?? 'pc'}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>

                        <section className="overflow-hidden rounded-xl border border-black/5 dark:border-white/5">
                            <header className="flex items-center justify-between gap-3 border-b border-black/5 bg-[#F7F8F4] px-4 py-3 dark:border-white/5 dark:bg-white/5">
                                <h3 className="text-sm font-semibold">
                                    Assignment history
                                </h3>
                                <span className="rounded-full bg-muted px-2.5 py-1 text-[10px] font-semibold tracking-wide text-slate-500 uppercase dark:bg-white/5 dark:text-slate-400">
                                    {assignments.length}{' '}
                                    {assignments.length === 1
                                        ? 'assignment'
                                        : 'assignments'}
                                </span>
                            </header>

                            {assignments.length === 0 ? (
                                <div className="flex flex-col items-center gap-1 px-6 py-8 text-center">
                                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                                        <UserCheck
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <p className="text-sm font-medium">
                                        No technicians assigned yet
                                    </p>
                                    <p className="max-w-sm text-xs text-slate-500 dark:text-slate-400">
                                        Assign technicians to schedule this
                                        job.
                                    </p>
                                </div>
                            ) : (
                                <ul className="divide-y divide-black/5 dark:divide-white/5">
                                    {assignments.map((assignment) => (
                                        <li
                                            key={assignment.id}
                                            className="px-4 py-3.5"
                                        >
                                            <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                                                <div className="min-w-0">
                                                    <p className="text-sm font-medium">
                                                        {personName(
                                                            assignment.technician,
                                                        )}
                                                    </p>
                                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                                        Assigned by{' '}
                                                        {personName(
                                                            assignment.assigned_by_user,
                                                        )}{' '}
                                                        ·{' '}
                                                        {formatDateTime(
                                                            assignment.assigned_at,
                                                        )}
                                                    </p>
                                                    {assignment.notes && (
                                                        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                                                            {assignment.notes}
                                                        </p>
                                                    )}
                                                </div>

                                                {assignment.released_at ==
                                                null ? (
                                                    <span className="inline-flex w-fit shrink-0 items-center rounded-full bg-[#EDF3FF] px-2.5 py-1 text-[10px] font-semibold tracking-wide text-[#0B4EA2] uppercase dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                                                        Current
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex w-fit shrink-0 items-center rounded-full bg-muted px-2.5 py-1 text-[10px] font-semibold tracking-wide text-slate-500 uppercase dark:bg-white/5 dark:text-slate-400">
                                                        Released
                                                    </span>
                                                )}
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>

                        <DialogFooter className="flex-col-reverse gap-2 border-t border-black/5 pt-4 sm:flex-row sm:justify-between dark:border-white/5">
                            <div className="flex flex-col gap-2 sm:flex-row">
                                {active && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => void handleCancel()}
                                        disabled={cancelling}
                                        className="h-11 rounded-lg sm:h-10"
                                    >
                                        {cancelling && <Spinner />}
                                        Cancel job
                                    </Button>
                                )}
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => onEdit(job)}
                                    disabled={cancelling}
                                    className="h-11 rounded-lg sm:h-10"
                                >
                                    Edit job
                                </Button>
                            </div>

                            {active && (
                                <Button
                                    type="button"
                                    onClick={() => onAssign(job)}
                                    disabled={cancelling}
                                    className="h-11 rounded-lg sm:h-10"
                                >
                                    <UserCheck className="mr-2 h-4 w-4" />
                                    {assigned
                                        ? 'Reassign technicians'
                                        : 'Assign technicians'}
                                </Button>
                            )}
                        </DialogFooter>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
