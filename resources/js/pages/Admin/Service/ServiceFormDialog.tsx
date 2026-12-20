import axios from 'axios';
import { ClipboardList, Wrench } from 'lucide-react';
import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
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
import { Spinner } from '@/components/ui/spinner';
import type { ServiceType } from '@/types/types';

const emptyForm = {
    name: '',
    status: true,
};

type ServiceForm = typeof emptyForm;

const fieldClassName =
    'h-11 rounded-lg border-black/10 bg-[#F7F8F4] text-sm shadow-none sm:h-10 dark:border-white/10 dark:bg-white/5';

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    editingService: ServiceType | null;
    onSaved: () => void;
};

export default function ServiceFormDialog({
    open,
    onOpenChange,
    editingService,
    onSaved,
}: Props) {
    const [form, setForm] = useState<ServiceForm>({ ...emptyForm });
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!open) {
            return;
        }

        setErrors({});
        setForm(
            editingService
                ? {
                      name: editingService.name ?? '',
                      status: editingService.status ?? true,
                  }
                : { ...emptyForm },
        );
    }, [editingService, open]);

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setErrors({});
        setSaving(true);

        try {
            const payload = {
                name: form.name.trim(),
                status: form.status,
            };

            const response = editingService
                ? await axios.put(
                      `/admin/services/${editingService.id}`,
                      payload,
                  )
                : await axios.post('/admin/services', payload);

            toast.success(response.data.message);
            onOpenChange(false);
            onSaved();
        } catch (error: any) {
            if (error.response?.status === 422) {
                setErrors(error.response.data.errors ?? {});
            } else {
                toast.error(
                    error.response?.data?.message ??
                        'Unable to save the service. Please try again.',
                );
            }
        } finally {
            setSaving(false);
        }
    };

    const jobCount = editingService?.service_jobs_count ?? 0;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="dialog-scrollbar max-h-[90vh] overflow-y-auto sm:max-w-xl">
                <DialogHeader>
                    <div className="flex items-start gap-3 text-left">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                            <Wrench className="h-5 w-5" />
                        </span>
                        <div>
                            <DialogTitle>
                                {editingService
                                    ? 'Edit service'
                                    : 'New service'}
                            </DialogTitle>
                            <DialogDescription>
                                {editingService
                                    ? 'Update the service name and availability.'
                                    : 'Add a service detail that can be selected for service jobs.'}
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-4">
                        <div>
                            <h3 className="text-sm font-semibold">
                                Service details
                            </h3>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                This name appears in service job forms and job
                                records.
                            </p>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="name">
                                Service name{' '}
                                <span className="text-rose-600">*</span>
                            </Label>
                            <Input
                                id="name"
                                value={form.name}
                                onChange={(event) =>
                                    setForm({
                                        ...form,
                                        name: event.target.value,
                                    })
                                }
                                placeholder="e.g. CCTV Installation"
                                autoFocus
                                autoComplete="off"
                                className={fieldClassName}
                            />
                            <InputError message={errors.name?.[0]} />
                        </div>
                    </div>

                    <div className="space-y-4 border-t border-black/5 pt-5 dark:border-white/5">
                        <div>
                            <h3 className="text-sm font-semibold">
                                Visibility
                            </h3>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                Active services are available when creating
                                service jobs.
                            </p>
                        </div>

                        <div className="flex items-start gap-3 rounded-xl border border-black/5 bg-[#F7F8F4] p-3.5 dark:border-white/5 dark:bg-white/5">
                            <Checkbox
                                id="status"
                                checked={form.status}
                                onCheckedChange={(checked) =>
                                    setForm({
                                        ...form,
                                        status: Boolean(checked),
                                    })
                                }
                                className="mt-0.5 size-5 border-black/20 data-[state=checked]:border-[#0B4EA2] data-[state=checked]:bg-[#0B4EA2] data-[state=checked]:text-white dark:border-white/20"
                            />
                            <div className="min-w-0">
                                <Label htmlFor="status">
                                    Active service
                                </Label>
                                <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                    Inactive services stay hidden when creating
                                    or editing service jobs.
                                </p>
                                {editingService && (
                                    <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                        <ClipboardList
                                            className="h-3 w-3"
                                            aria-hidden="true"
                                        />
                                        {jobCount}{' '}
                                        {jobCount === 1
                                            ? 'service job uses'
                                            : 'service jobs use'}{' '}
                                        this service
                                    </p>
                                )}
                                <InputError message={errors.status?.[0]} />
                            </div>
                        </div>
                    </div>

                    <DialogFooter className="border-t border-black/5 pt-4 dark:border-white/5">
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
                            {editingService ? 'Save changes' : 'Create service'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
