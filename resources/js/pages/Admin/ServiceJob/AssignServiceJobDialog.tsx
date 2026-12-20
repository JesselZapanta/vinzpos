import axios from 'axios';
import { UserCheck } from 'lucide-react';
import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import InputError from '@/components/input-error';
import TechnicianCheckboxTable from '@/components/service-jobs/TechnicianCheckboxTable';
import {
    activeTechnicianNames,
    customerName,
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
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import type { ServiceJob, TechnicianSummary } from '@/types/types';

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    job: ServiceJob | null;
    technicians: TechnicianSummary[];
    onAssigned: () => void;
};

export default function AssignServiceJobDialog({
    open,
    onOpenChange,
    job,
    technicians,
    onAssigned,
}: Props) {
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [notes, setNotes] = useState('');
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!open) {
            return;
        }

        setSelectedIds(
            (job?.active_assignments ?? [])
                .filter((assignment) => assignment.released_at == null)
                .map((assignment) => String(assignment.technician_id)),
        );
        setNotes('');
        setErrors({});
    }, [job, open]);

    const reassigning = (job?.active_assignments ?? []).some(
        (assignment) => assignment.released_at == null,
    );

    const toggleTechnician = (id: string) => {
        setSelectedIds((current) =>
            current.includes(id)
                ? current.filter((item) => item !== id)
                : [...current, id],
        );
    };

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();

        if (!job) {
            return;
        }

        setErrors({});
        setSaving(true);

        try {
            const response = await axios.post(
                `/admin/service-jobs/${job.id}/assign`,
                {
                    technician_ids: selectedIds.map(Number),
                    notes: notes.trim() || null,
                },
            );

            toast.success(response.data.message);
            onOpenChange(false);
            onAssigned();
        } catch (error: any) {
            if (error.response?.status === 422) {
                setErrors(error.response.data.errors ?? {});
            } else {
                toast.error(
                    error.response?.data?.message ??
                        'Unable to assign the technician.',
                );
            }
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="dialog-scrollbar max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                <DialogHeader>
                    <div className="flex items-start gap-3 text-left">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                            <UserCheck className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                            <DialogTitle>
                                {reassigning
                                    ? `Reassign ${job?.job_number ?? 'job'}`
                                    : `Assign ${job?.job_number ?? 'job'}`}
                            </DialogTitle>
                            <DialogDescription>
                                {job?.title ??
                                    'Choose technicians for this job.'}
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                {job && (
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="rounded-xl border border-black/5 bg-[#F7F8F4] px-3.5 py-3 text-sm dark:border-white/5 dark:bg-white/5">
                            <p className="font-medium">
                                {customerName(job.customer)}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                {job.service_type?.name ?? 'Service'} ·{' '}
                                {job.priority.charAt(0).toUpperCase() +
                                    job.priority.slice(1)}{' '}
                                priority
                            </p>
                            {reassigning && (
                                <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                                    Currently assigned to{' '}
                                    <span className="font-medium">
                                        {activeTechnicianNames(
                                            job.active_assignments,
                                        )}
                                    </span>
                                </p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <Label>
                                    Technicians{' '}
                                    <span className="text-rose-600">*</span>
                                </Label>
                                <span className="rounded-full bg-muted px-2.5 py-1 text-[10px] font-semibold tracking-wide text-slate-500 uppercase dark:bg-white/5 dark:text-slate-400">
                                    {selectedIds.length} selected
                                </span>
                            </div>

                            <TechnicianCheckboxTable
                                technicians={technicians}
                                selectedIds={selectedIds}
                                onToggle={toggleTechnician}
                                idPrefix="assign_job_technician"
                            />

                            <InputError
                                message={
                                    errors.technician_ids?.[0] ??
                                    errors['technician_ids.0']?.[0]
                                }
                            />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="assign_notes">
                                Assignment notes
                            </Label>
                            <Textarea
                                id="assign_notes"
                                rows={3}
                                value={notes}
                                onChange={(event) =>
                                    setNotes(event.target.value)
                                }
                                placeholder="Optional instructions for the technicians"
                                className="min-h-24 rounded-lg border-black/10 bg-[#F7F8F4] text-sm shadow-none dark:border-white/10 dark:bg-white/5"
                            />
                            <InputError message={errors.notes?.[0]} />
                        </div>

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
                                disabled={saving || selectedIds.length === 0}
                                className="h-11 rounded-lg sm:h-10"
                            >
                                {saving && <Spinner />}
                                {reassigning
                                    ? 'Save technicians'
                                    : 'Assign technicians'}
                            </Button>
                        </DialogFooter>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    );
}
