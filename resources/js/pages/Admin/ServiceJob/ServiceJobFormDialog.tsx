import axios from 'axios';
import { UserRound, Wrench } from 'lucide-react';
import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import InputError from '@/components/input-error';
import { SearchableSelect } from '@/components/searchable-select';
import TechnicianCheckboxTable from '@/components/service-jobs/TechnicianCheckboxTable';
import {
    serviceJobPriorities,
    serviceJobPriorityMeta,
    serviceJobStatuses,
    serviceJobStatusMeta,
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
import { Input } from '@/components/ui/input';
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
import { cn } from '@/lib/utils';
import type {
    ServiceJob,
    ServiceJobPriority,
    ServiceJobStatus,
    ServiceType,
    TechnicianSummary,
} from '@/types/types';

type FormState = {
    customer_last_name: string;
    customer_first_name: string;
    customer_tin: string;
    customer_contact: string;
    service_type_id: string;
    title: string;
    description: string;
    priority: ServiceJobPriority;
    scheduled_at: string;
    status: ServiceJobStatus;
    technician_ids: string[];
    assignment_notes: string;
};

const emptyForm: FormState = {
    customer_last_name: '',
    customer_first_name: '',
    customer_tin: '',
    customer_contact: '',
    service_type_id: '',
    title: '',
    description: '',
    priority: 'normal',
    scheduled_at: '',
    status: 'pending',
    technician_ids: [],
    assignment_notes: '',
};

const fieldClassName =
    'h-11 rounded-lg border-black/10 bg-[#F7F8F4] text-sm shadow-none sm:h-10 dark:border-white/10 dark:bg-white/5';

const customerInputClassName =
    'h-11 rounded-lg border-black/10 bg-white text-sm shadow-none sm:h-10 dark:border-white/10 dark:bg-white/5';

const textareaClassName =
    'min-h-24 rounded-lg border-black/10 bg-[#F7F8F4] text-sm shadow-none dark:border-white/10 dark:bg-white/5';

const selectTriggerClassName =
    'h-11! w-full rounded-lg border-black/10 bg-[#F7F8F4] px-3 text-sm shadow-none sm:h-10! dark:border-white/10 dark:bg-white/5';

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    editing: ServiceJob | null;
    serviceTypes: ServiceType[];
    technicians: TechnicianSummary[];
    onSaved: () => void;
};

function toDateTimeLocal(value: string | null | undefined): string {
    if (!value) {
        return '';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return '';
    }

    const pad = (part: number) => String(part).padStart(2, '0');

    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function ServiceJobFormDialog({
    open,
    onOpenChange,
    editing,
    serviceTypes,
    technicians,
    onSaved,
}: Props) {
    const [form, setForm] = useState<FormState>({ ...emptyForm });
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!open) {
            return;
        }

        setErrors({});

        if (editing) {
            setForm({
                customer_last_name: editing.customer?.last_name ?? '',
                customer_first_name: editing.customer?.first_name ?? '',
                customer_tin: editing.customer?.tin ?? '',
                customer_contact: editing.customer?.contact ?? '',
                service_type_id: String(editing.service_type_id),
                title: editing.title,
                description: editing.description ?? '',
                priority: editing.priority,
                scheduled_at: toDateTimeLocal(editing.scheduled_at),
                status: editing.status,
                technician_ids: [],
                assignment_notes: '',
            });
        } else {
            setForm({
                ...emptyForm,
                service_type_id: serviceTypes[0]
                    ? String(serviceTypes[0].id)
                    : '',
            });
        }
    }, [editing, open]);

    useEffect(() => {
        if (
            open &&
            !editing &&
            !form.service_type_id &&
            serviceTypes.length > 0
        ) {
            setForm((current) => ({
                ...current,
                service_type_id: String(serviceTypes[0].id),
            }));
        }
    }, [editing, form.service_type_id, open, serviceTypes]);

    const update = <Key extends keyof FormState>(
        key: Key,
        value: FormState[Key],
    ) => {
        setForm((current) => ({ ...current, [key]: value }));
    };

    const toggleTechnician = (id: string) => {
        setForm((current) => ({
            ...current,
            technician_ids: current.technician_ids.includes(id)
                ? current.technician_ids.filter((item) => item !== id)
                : [...current.technician_ids, id],
        }));
    };

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setErrors({});
        setSaving(true);

        try {
            const payload: Record<string, unknown> = {
                customer: {
                    last_name: form.customer_last_name.trim(),
                    first_name: form.customer_first_name.trim(),
                    tin: form.customer_tin.trim() || null,
                    contact: form.customer_contact.trim() || null,
                },
                service_type_id: form.service_type_id,
                title: form.title.trim(),
                description: form.description.trim() || null,
                priority: form.priority,
                scheduled_at: form.scheduled_at || null,
            };

            if (editing) {
                payload.status = form.status;
            } else {
                payload.technician_ids = form.technician_ids.map(Number);
                payload.assignment_notes =
                    form.assignment_notes.trim() || null;
            }

            const response = editing
                ? await axios.put(`/admin/service-jobs/${editing.id}`, payload)
                : await axios.post('/admin/service-jobs', payload);

            toast.success(response.data.message);
            onOpenChange(false);
            onSaved();
        } catch (error: any) {
            if (error.response?.status === 422) {
                setErrors(error.response.data.errors ?? {});
            } else {
                toast.error(
                    error.response?.data?.message ??
                        'Unable to save the service job.',
                );
            }
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="dialog-scrollbar max-h-[90vh] overflow-y-auto sm:max-w-3xl">
                <DialogHeader>
                    <div className="flex items-start gap-3 text-left">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                            <Wrench className="h-5 w-5" />
                        </span>
                        <div>
                            <DialogTitle>
                                {editing
                                    ? `Edit ${editing.job_number}`
                                    : 'New service job'}
                            </DialogTitle>
                            <DialogDescription>
                                {editing
                                    ? 'Update the customer, service details, priority, schedule, or status.'
                                    : 'Record a repair or installation request and optionally assign a technician right away.'}
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-4">
                        <div>
                            <h3 className="text-sm font-semibold">
                                Customer
                            </h3>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                Enter the customer&apos;s last name, first
                                name, and TIN.
                            </p>
                        </div>

                        <div className="rounded-xl border border-black/5 bg-[#F7F8F4]/80 p-3.5 dark:border-white/5 dark:bg-white/5">
                            <div className="flex items-center gap-2">
                                <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                                    <UserRound
                                        className="h-3.5 w-3.5"
                                        aria-hidden="true"
                                    />
                                </span>
                                <p className="text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400">
                                    Customer details
                                </p>
                            </div>

                            <div className="mt-2.5 grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <Label
                                        htmlFor="customer_last_name"
                                        className="text-[10px] font-medium tracking-[0.08em] text-slate-500 uppercase dark:text-slate-400"
                                    >
                                        Last name{' '}
                                        <span className="text-rose-600">
                                            *
                                        </span>
                                    </Label>
                                    <Input
                                        id="customer_last_name"
                                        value={form.customer_last_name}
                                        onChange={(event) =>
                                            update(
                                                'customer_last_name',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="Dela Cruz"
                                        className={customerInputClassName}
                                    />
                                    <InputError
                                        message={
                                            errors['customer.last_name']?.[0]
                                        }
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <Label
                                        htmlFor="customer_first_name"
                                        className="text-[10px] font-medium tracking-[0.08em] text-slate-500 uppercase dark:text-slate-400"
                                    >
                                        First name{' '}
                                        <span className="text-rose-600">
                                            *
                                        </span>
                                    </Label>
                                    <Input
                                        id="customer_first_name"
                                        value={form.customer_first_name}
                                        onChange={(event) =>
                                            update(
                                                'customer_first_name',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="Juan"
                                        className={customerInputClassName}
                                    />
                                    <InputError
                                        message={
                                            errors['customer.first_name']?.[0]
                                        }
                                    />
                                </div>

                                <div className="col-span-2 space-y-1.5">
                                    <Label
                                        htmlFor="customer_tin"
                                        className="text-[10px] font-medium tracking-[0.08em] text-slate-500 uppercase dark:text-slate-400"
                                    >
                                        TIN (optional)
                                    </Label>
                                    <Input
                                        id="customer_tin"
                                        value={form.customer_tin}
                                        onChange={(event) =>
                                            update(
                                                'customer_tin',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="TIN number"
                                        className={customerInputClassName}
                                    />
                                    <InputError
                                        message={errors['customer.tin']?.[0]}
                                    />
                                </div>

                                <div className="col-span-2 space-y-1.5">
                                    <Label
                                        htmlFor="customer_contact"
                                        className="text-[10px] font-medium tracking-[0.08em] text-slate-500 uppercase dark:text-slate-400"
                                    >
                                        Contact (optional)
                                    </Label>
                                    <Input
                                        id="customer_contact"
                                        value={form.customer_contact}
                                        onChange={(event) =>
                                            update(
                                                'customer_contact',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="Phone or email"
                                        className={customerInputClassName}
                                    />
                                    <InputError
                                        message={
                                            errors['customer.contact']?.[0]
                                        }
                                    />
                                </div>
                            </div>

                            <InputError message={errors.customer?.[0]} />
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <h3 className="text-sm font-semibold">
                                Service details
                            </h3>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                What needs to be checked, repaired, or
                                installed.
                            </p>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-2 sm:col-span-2">
                                <Label htmlFor="title">
                                    Title{' '}
                                    <span className="text-rose-600">*</span>
                                </Label>
                                <Input
                                    id="title"
                                    value={form.title}
                                    onChange={(event) =>
                                        update('title', event.target.value)
                                    }
                                    placeholder="e.g. Install 4 CCTV cameras at store front"
                                    className={fieldClassName}
                                />
                                <InputError message={errors.title?.[0]} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="service_type_id">
                                    Service type{' '}
                                    <span className="text-rose-600">*</span>
                                </Label>
                                <SearchableSelect
                                    id="service_type_id"
                                    value={form.service_type_id}
                                    onValueChange={(value) =>
                                        update('service_type_id', value)
                                    }
                                    options={serviceTypes.map((type) => ({
                                        value: String(type.id),
                                        label: type.name,
                                    }))}
                                    placeholder="Select service type"
                                    searchPlaceholder="Search service types..."
                                    emptyText="No service types found."
                                    className={fieldClassName}
                                />
                                <InputError
                                    message={errors.service_type_id?.[0]}
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="priority">
                                    Priority{' '}
                                    <span className="text-rose-600">*</span>
                                </Label>
                                <Select
                                    value={form.priority}
                                    onValueChange={(value) =>
                                        update(
                                            'priority',
                                            value as ServiceJobPriority,
                                        )
                                    }
                                >
                                    <SelectTrigger
                                        id="priority"
                                        className={selectTriggerClassName}
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {serviceJobPriorities.map(
                                            (priority) => (
                                                <SelectItem
                                                    key={priority}
                                                    value={priority}
                                                >
                                                    {
                                                        serviceJobPriorityMeta[
                                                            priority
                                                        ].label
                                                    }
                                                </SelectItem>
                                            ),
                                        )}
                                    </SelectContent>
                                </Select>
                                <InputError message={errors.priority?.[0]} />
                            </div>

                            <div className="grid gap-2 sm:col-span-2">
                                <Label htmlFor="description">
                                    Description
                                </Label>
                                <Textarea
                                    id="description"
                                    rows={3}
                                    value={form.description}
                                    onChange={(event) =>
                                        update('description', event.target.value)
                                    }
                                    placeholder="Describe the issue, request, or scope of work"
                                    className={textareaClassName}
                                />
                                <InputError
                                    message={errors.description?.[0]}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <h3 className="text-sm font-semibold">
                                Schedule and status
                            </h3>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                When the visit is planned and where the job
                                stands.
                            </p>
                        </div>

                        <div
                            className={cn(
                                'grid gap-4',
                                editing && 'sm:grid-cols-2',
                            )}
                        >
                            <div className="grid gap-2">
                                <Label htmlFor="scheduled_at">
                                    Scheduled date and time
                                </Label>
                                <Input
                                    id="scheduled_at"
                                    type="datetime-local"
                                    value={form.scheduled_at}
                                    onChange={(event) =>
                                        update(
                                            'scheduled_at',
                                            event.target.value,
                                        )
                                    }
                                    className={fieldClassName}
                                />
                                <InputError
                                    message={errors.scheduled_at?.[0]}
                                />
                            </div>

                            {editing && (
                                <div className="grid gap-2">
                                    <Label htmlFor="status">
                                        Status{' '}
                                        <span className="text-rose-600">
                                            *
                                        </span>
                                    </Label>
                                    <Select
                                        value={form.status}
                                        onValueChange={(value) =>
                                            update(
                                                'status',
                                                value as ServiceJobStatus,
                                            )
                                        }
                                    >
                                        <SelectTrigger
                                            id="status"
                                            className={selectTriggerClassName}
                                        >
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {serviceJobStatuses.map(
                                                (status) => (
                                                    <SelectItem
                                                        key={status}
                                                        value={status}
                                                    >
                                                        {
                                                            serviceJobStatusMeta[
                                                                status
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
                                </div>
                            )}
                        </div>
                    </div>

                    {!editing && (
                        <div className="space-y-3 rounded-xl border border-black/5 bg-[#F7F8F4] p-3.5 dark:border-white/5 dark:bg-white/5">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                                <div>
                                    <h3 className="text-sm font-semibold">
                                        Assign technicians (optional)
                                    </h3>
                                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                        Select one or more technicians to
                                        schedule this job. Leave all unchecked
                                        to keep it Pending.
                                    </p>
                                </div>
                                <span className="shrink-0 rounded-full bg-card px-2.5 py-1 text-[10px] font-semibold tracking-wide text-slate-500 uppercase dark:bg-white/5 dark:text-slate-400">
                                    {form.technician_ids.length} selected
                                </span>
                            </div>

                            <TechnicianCheckboxTable
                                technicians={technicians}
                                selectedIds={form.technician_ids}
                                onToggle={toggleTechnician}
                                idPrefix="new_job_technician"
                            />

                            <InputError
                                message={
                                    errors.technician_ids?.[0] ??
                                    errors['technician_ids.0']?.[0]
                                }
                            />

                            {form.technician_ids.length > 0 && (
                                <div className="grid gap-2">
                                    <Label htmlFor="assignment_notes">
                                        Assignment notes
                                    </Label>
                                    <Textarea
                                        id="assignment_notes"
                                        rows={2}
                                        value={form.assignment_notes}
                                        onChange={(event) =>
                                            update(
                                                'assignment_notes',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="Optional instructions for the technician"
                                        className={textareaClassName}
                                    />
                                    <InputError
                                        message={
                                            errors.assignment_notes?.[0]
                                        }
                                    />
                                </div>
                            )}
                        </div>
                    )}

                    {editing && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Technician assignments are managed separately from
                            the job list using Assign or Reassign.
                        </p>
                    )}

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={saving}
                            className="h-11 rounded-lg sm:h-10"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={saving}
                            className="h-11 rounded-lg sm:h-10"
                        >
                            {saving && <Spinner />}
                            {editing ? 'Save changes' : 'Create job'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
