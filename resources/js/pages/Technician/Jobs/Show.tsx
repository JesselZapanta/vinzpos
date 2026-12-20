import { Head, Link, router } from '@inertiajs/react';
import axios from 'axios';
import { ArrowLeft, CalendarDays, UserPlus, Wrench } from 'lucide-react';
import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import InputError from '@/components/input-error';
import {
    ServiceJobPriorityBadge,
    ServiceJobStatusBadge,
} from '@/components/service-jobs/StatusBadge';
import {
    activeTechnicianNames,
    customerName,
    formatDateTime,
    personName,
    serviceJobStatusMeta,
    technicianJobStatuses,
} from '@/components/service-jobs/utils';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import {
    allJobs as technicianAllJobs,
    dashboard,
    jobs as technicianJobs,
} from '@/routes/technician';
import type { ServiceJob, ServiceJobStatus } from '@/types/types';

import TechnicianJobItems from './TechnicianJobItems';

const selectTriggerClassName =
    'h-11! w-full rounded-lg border-black/10 bg-[#F7F8F4] px-3 text-sm shadow-none sm:h-10! dark:border-white/10 dark:bg-white/5';

type Props = {
    job: ServiceJob;
    can_update: boolean;
    is_unassigned: boolean;
    can_take: boolean;
};

export default function Show({
    job,
    can_update: canUpdate,
    is_unassigned: isUnassigned,
    can_take: canTake,
}: Props) {
    const [status, setStatus] = useState<ServiceJobStatus>('in_progress');
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [saving, setSaving] = useState(false);
    const [notes, setNotes] = useState('');
    const [notesErrors, setNotesErrors] = useState<Record<string, string[]>>(
        {},
    );
    const [savingNotes, setSavingNotes] = useState(false);
    const [taking, setTaking] = useState(false);

    useEffect(() => {
        setErrors({});
        setNotesErrors({});
        setNotes(job.notes ?? '');

        if (
            job.status === 'in_progress' ||
            job.status === 'waiting_for_parts' ||
            job.status === 'completed'
        ) {
            setStatus(job.status);
        } else {
            setStatus('in_progress');
        }
    }, [job]);

    const terminal =
        job.status === 'completed' || job.status === 'cancelled';

    const handleSaveNotes = async () => {
        if (!canUpdate) {
            return;
        }

        setNotesErrors({});
        setSavingNotes(true);

        try {
            const response = await axios.put(
                `/technician/jobs/${job.id}/notes`,
                { notes: notes.trim() || null },
            );

            toast.success(response.data.message);
        } catch (error: any) {
            if (error.response?.status === 422) {
                setNotesErrors(error.response.data.errors ?? {});
            } else {
                toast.error(
                    error.response?.data?.message ??
                        'Unable to save job notes.',
                );
            }
        } finally {
            setSavingNotes(false);
        }
    };

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();

        if (terminal || !canUpdate) {
            return;
        }

        setErrors({});
        setSaving(true);

        try {
            const response = await axios.put(
                `/technician/jobs/${job.id}/status`,
                { status },
            );

            toast.success(response.data.message);
            router.reload({
                only: ['job', 'can_update', 'is_unassigned', 'can_take'],
            });
        } catch (error: any) {
            if (error.response?.status === 422) {
                setErrors(error.response.data.errors ?? {});
            } else {
                toast.error(
                    error.response?.data?.message ??
                        'Unable to update the job status.',
                );
            }
        } finally {
            setSaving(false);
        }
    };

    const handleTakeJob = async () => {
        if (!canTake || taking) {
            return;
        }

        setTaking(true);

        try {
            const response = await axios.post(
                `/technician/jobs/${job.id}/take`,
            );

            toast.success(response.data.message);
            router.reload({
                only: ['job', 'can_update', 'is_unassigned', 'can_take'],
            });
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ?? 'Unable to take this job.',
            );

            if (error.response?.status === 409) {
                router.reload({
                    only: ['job', 'can_update', 'is_unassigned', 'can_take'],
                });
            }
        } finally {
            setTaking(false);
        }
    };

    return (
        <>
            <Head title="Job Details">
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
                        <div className="max-w-2xl">
                            <p className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.18em] text-[#0B4EA2] uppercase dark:text-[#93C5FD]">
                                <span
                                    className="h-1.5 w-1.5 rounded-full bg-[#FFD400]"
                                    aria-hidden="true"
                                />
                                Technician
                            </p>
                            <h1 className="mt-2 flex flex-wrap items-center gap-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                                {job.job_number}
                                <ServiceJobStatusBadge status={job.status} />
                            </h1>
                            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                {job.title}
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <Button
                                asChild
                                variant="outline"
                                className="h-11 rounded-lg sm:h-10"
                            >
                                <Link href={technicianJobs()}>
                                    <ArrowLeft className="mr-2 h-4 w-4" />
                                    My jobs
                                </Link>
                            </Button>
                            <Button
                                asChild
                                variant="ghost"
                                className="h-11 rounded-lg sm:h-10"
                            >
                                <Link href={technicianAllJobs()}>
                                    All jobs
                                </Link>
                            </Button>
                        </div>
                    </div>

                    <dl className="relative grid grid-cols-2 gap-4 border-t border-black/5 p-5 sm:p-6 lg:grid-cols-4 dark:border-white/5">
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
                    </dl>
                </section>

                <form onSubmit={handleSubmit} className="@container space-y-4">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 @min-[900px]:grid-cols-[minmax(0,0.9fr)_minmax(0,1.05fr)_minmax(0,1.05fr)] @min-[900px]:items-start">
                        <div className="space-y-4">
                            {job.description && (
                                <div className="space-y-1">
                                    <h2 className="text-sm font-semibold">
                                        Description
                                    </h2>
                                    <p className="rounded-xl border border-black/5 bg-[#F7F8F4] px-3.5 py-3 text-sm leading-relaxed text-slate-600 dark:border-white/5 dark:bg-white/5 dark:text-slate-300">
                                        {job.description}
                                    </p>
                                </div>
                            )}

                            <div className="space-y-2 rounded-xl border border-black/5 bg-[#F7F8F4] p-4 dark:border-white/5 dark:bg-white/5">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <h2 className="text-sm font-semibold">
                                        Assignment details
                                    </h2>
                                    {isUnassigned && (
                                        <span className="inline-flex items-center rounded-full bg-[#FFF4C2] px-2.5 py-1 text-[10px] font-semibold tracking-wide text-[#0B1220] uppercase dark:bg-[#FFD400]/15 dark:text-[#FFD400]">
                                            Unassigned
                                        </span>
                                    )}
                                </div>
                                {isUnassigned ? (
                                    <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                        No technician is currently assigned.
                                        Any technician can edit this job or
                                        take it.
                                    </p>
                                ) : (
                                    <>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            {job.latest_assignment
                                                ? `Assigned to ${activeTechnicianNames(job.active_assignments)} by ${personName(job.latest_assignment.assigned_by_user)} · ${formatDateTime(job.latest_assignment.assigned_at)}`
                                                : `Assigned to ${activeTechnicianNames(job.active_assignments)}`}
                                        </p>
                                        {job.latest_assignment?.notes ? (
                                            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                                                {job.latest_assignment.notes}
                                            </p>
                                        ) : (
                                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                                No assignment notes.
                                            </p>
                                        )}
                                    </>
                                )}
                            </div>

                            <div className="space-y-2 rounded-xl border border-black/5 p-4 dark:border-white/5">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <Label
                                        htmlFor={
                                            canUpdate
                                                ? 'technician_notes'
                                                : undefined
                                        }
                                        className="text-sm font-semibold"
                                    >
                                        Technician notes
                                    </Label>
                                    {canUpdate && (
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={() =>
                                                void handleSaveNotes()
                                            }
                                            disabled={savingNotes}
                                            className="h-11 rounded-lg px-3 text-xs sm:h-8"
                                        >
                                            {savingNotes && <Spinner />}
                                            Save notes
                                        </Button>
                                    )}
                                </div>

                                {canUpdate ? (
                                    <>
                                        <Textarea
                                            id="technician_notes"
                                            rows={3}
                                            value={notes}
                                            maxLength={5000}
                                            onChange={(event) =>
                                                setNotes(event.target.value)
                                            }
                                            placeholder="Add diagnosis, work done, or follow-up notes"
                                            className="min-h-24 rounded-lg border-black/10 bg-[#F7F8F4] text-sm shadow-none dark:border-white/10 dark:bg-white/5"
                                        />
                                        <InputError
                                            message={notesErrors.notes?.[0]}
                                        />
                                    </>
                                ) : job.notes ? (
                                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                                        {job.notes}
                                    </p>
                                ) : (
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        No technician notes yet.
                                    </p>
                                )}
                            </div>
                        </div>

                        <TechnicianJobItems job={job} canUpdate={canUpdate}>
                            {!canUpdate ? (
                                <div className="rounded-xl border border-black/5 bg-muted/50 px-4 py-3 text-sm text-slate-600 dark:border-white/5 dark:text-slate-300">
                                    This job is assigned to another technician.
                                    Only assigned technicians can update it.
                                </div>
                            ) : terminal ? (
                                <div className="rounded-xl border border-black/5 bg-muted/50 px-4 py-3 text-sm text-slate-600 dark:border-white/5 dark:text-slate-300">
                                    {job.status === 'completed'
                                        ? 'This job is completed and can no longer be updated.'
                                        : 'This job is cancelled and can no longer be updated.'}
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {canTake && (
                                        <div className="space-y-3 rounded-2xl border border-[#FFD400]/60 bg-[#FFF9E0] p-4 dark:border-[#FFD400]/20 dark:bg-[#FFD400]/10">
                                            <div className="flex items-start gap-2.5">
                                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FFD400]/30 text-[#0B1220] dark:bg-[#FFD400]/15 dark:text-[#FFD400]">
                                                    <UserPlus
                                                        className="h-4 w-4"
                                                        aria-hidden="true"
                                                    />
                                                </span>
                                                <div className="min-w-0">
                                                    <p className="text-sm font-semibold">
                                                        Unassigned job
                                                    </p>
                                                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                                                        Any technician can update
                                                        this job. Take it to
                                                        assign it to yourself.
                                                    </p>
                                                </div>
                                            </div>
                                            <Button
                                                type="button"
                                                onClick={() =>
                                                    void handleTakeJob()
                                                }
                                                disabled={taking}
                                                className="h-11 w-full rounded-lg sm:h-10"
                                            >
                                                {taking ? (
                                                    <Spinner />
                                                ) : (
                                                    <UserPlus
                                                        className="mr-2 h-4 w-4"
                                                        aria-hidden="true"
                                                    />
                                                )}
                                                Take job
                                            </Button>
                                        </div>
                                    )}

                                    <div className="space-y-2 rounded-2xl border border-black/5 bg-[#F7F8F4]/60 p-4 dark:border-white/5 dark:bg-white/5">
                                        <Label htmlFor="job_status">
                                            Update status{' '}
                                            <span className="text-rose-600">
                                                *
                                            </span>
                                        </Label>
                                        <Select
                                            value={status}
                                            onValueChange={(value) =>
                                                setStatus(
                                                    value as ServiceJobStatus,
                                                )
                                            }
                                        >
                                            <SelectTrigger
                                                id="job_status"
                                                className={selectTriggerClassName}
                                            >
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {technicianJobStatuses.map(
                                                    (nextStatus) => (
                                                        <SelectItem
                                                            key={nextStatus}
                                                            value={nextStatus}
                                                        >
                                                            {
                                                                serviceJobStatusMeta[
                                                                    nextStatus
                                                                ].label
                                                            }
                                                        </SelectItem>
                                                    ),
                                                )}
                                            </SelectContent>
                                        </Select>
                                        <InputError
                                            message={errors.status?.[0]}
                                        />
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            Set to In progress when starting
                                            work, Waiting for parts when paused,
                                            or Completed when the job is
                                            finished.
                                        </p>
                                    </div>
                                </div>
                            )}
                        </TechnicianJobItems>
                    </div>

                    {!terminal && canUpdate && (
                        <div className="flex justify-end border-t border-black/5 pt-4 dark:border-white/5">
                            <Button
                                type="submit"
                                disabled={saving}
                                className="h-11 rounded-lg px-5 sm:h-10"
                            >
                                {saving && <Spinner />}
                                Update status
                            </Button>
                        </div>
                    )}
                </form>
            </div>
        </>
    );
}

Show.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
        {
            title: 'My Jobs',
            href: technicianJobs(),
        },
    ],
};
