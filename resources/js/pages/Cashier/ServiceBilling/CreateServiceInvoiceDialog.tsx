import axios from 'axios';
import { Plus, ReceiptText, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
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
import { Textarea } from '@/components/ui/textarea';
import { formatMoney } from '@/lib/format-money';
import { customerName } from '@/components/service-jobs/utils';
import type { ServiceInvoice, ServiceJob } from '@/types/types';

type ItemLine = {
    service_job_item_id: number;
    name: string;
    sku: string | null;
    unit: string;
    usedQuantity: number;
    included: boolean;
    quantity: string;
    unit_price: string;
};

type FeeLine = {
    key: number;
    description: string;
    quantity: string;
    unit_price: string;
};

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    job: ServiceJob | null;
    onCreated: (invoice: ServiceInvoice) => void;
};

const inputClass =
    'h-11 rounded-lg border-black/10 bg-[#F7F8F4] text-sm shadow-none sm:h-10 dark:border-white/10 dark:bg-white/5';

export default function CreateServiceInvoiceDialog({
    open,
    onOpenChange,
    job,
    onCreated,
}: Props) {
    const [itemLines, setItemLines] = useState<ItemLine[]>([]);
    const [fees, setFees] = useState<FeeLine[]>([]);
    const [nextFeeKey, setNextFeeKey] = useState(1);
    const [notes, setNotes] = useState('');
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!open || !job) {
            return;
        }

        setErrors({});
        setNotes('');
        setFees([]);
        setItemLines(
            (job.items ?? []).map((item) => ({
                service_job_item_id: item.id,
                name: item.product?.name ?? 'Product',
                sku: item.product?.sku ?? null,
                unit: item.product?.unit ?? 'pc',
                usedQuantity: item.quantity,
                included: item.quantity > 0,
                quantity: String(item.quantity),
                unit_price: String(Number(item.product?.selling_price ?? 0)),
            })),
        );
    }, [job, open]);

    const updateItemLine = (
        index: number,
        patch: Partial<ItemLine>,
    ) => {
        setItemLines((current) =>
            current.map((line, lineIndex) =>
                lineIndex === index ? { ...line, ...patch } : line,
            ),
        );
    };

    const updateFeeLine = (index: number, patch: Partial<FeeLine>) => {
        setFees((current) =>
            current.map((line, lineIndex) =>
                lineIndex === index ? { ...line, ...patch } : line,
            ),
        );
    };

    const addFeeLine = () => {
        setFees((current) => [
            ...current,
            {
                key: nextFeeKey,
                description: '',
                quantity: '1',
                unit_price: '',
            },
        ]);
        setNextFeeKey((key) => key + 1);
    };

    const total = [
        ...itemLines
            .filter((line) => line.included)
            .map((line) => Number(line.quantity || 0) * Number(line.unit_price || 0)),
        ...fees.map(
            (line) => Number(line.quantity || 0) * Number(line.unit_price || 0),
        ),
    ].reduce((sum, value) => sum + value, 0);

    const firstError =
        Object.values(errors)
            .flat()
            .find(Boolean) ?? null;

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();

        if (!job) {
            return;
        }

        setErrors({});
        setSaving(true);

        try {
            const response = await axios.post('/cashier/service-billing', {
                service_job_id: job.id,
                notes: notes.trim() || null,
                items: itemLines
                    .filter((line) => line.included)
                    .map((line) => ({
                        service_job_item_id: line.service_job_item_id,
                        quantity: Number(line.quantity),
                        unit_price: Number(line.unit_price),
                        discount_amount: 0,
                    })),
                fees: fees.map((line) => ({
                    description: line.description.trim(),
                    quantity: Number(line.quantity),
                    unit_price: Number(line.unit_price),
                    discount_amount: 0,
                })),
            });

            toast.success(response.data.message);
            onCreated(response.data.invoice as ServiceInvoice);
        } catch (error: any) {
            if (error.response?.status === 422) {
                setErrors(error.response.data.errors ?? {});
            } else {
                toast.error(
                    error.response?.data?.message ??
                        'Unable to create the service invoice.',
                );
            }
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="dialog-scrollbar max-h-[90vh] overflow-y-auto sm:max-w-4xl">
                <DialogHeader>
                    <div className="flex items-start gap-3 text-left">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                            <ReceiptText className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                            <DialogTitle>
                                Bill {job?.job_number ?? 'service job'}
                            </DialogTitle>
                            <DialogDescription>
                                {job?.title ?? 'Review items used and add fees.'}
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                {job && (
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="rounded-xl border border-black/5 bg-[#F7F8F4] px-3.5 py-3 text-sm dark:border-white/5 dark:bg-white/5">
                            <p className="font-medium">
                                {customerName(job.customer)}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                {job.service_type?.name ?? 'Service'} ·{' '}
                                {job.status}
                            </p>
                        </div>

                        <section className="space-y-2">
                            <div>
                                <h3 className="text-sm font-semibold">
                                    Items used on job
                                </h3>
                                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                    All items are checked by default. Adjust
                                    quantity or price if needed.
                                </p>
                            </div>

                            {itemLines.length === 0 ? (
                                <p className="rounded-xl border border-dashed border-black/10 px-4 py-4 text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
                                    No items used on this job. Add a service or
                                    labor fee line below.
                                </p>
                            ) : (
                                <ul className="divide-y divide-black/5 overflow-hidden rounded-xl border border-black/5 dark:divide-white/5 dark:border-white/5">
                                    {itemLines.map((line, index) => (
                                        <li
                                            key={line.service_job_item_id}
                                            className="grid grid-cols-1 gap-3 px-3 py-3 sm:grid-cols-[minmax(0,1fr)_110px_130px] sm:items-center"
                                        >
                                            <div className="flex min-w-0 items-start gap-2.5">
                                                <Checkbox
                                                    id={`bill_item_${line.service_job_item_id}`}
                                                    checked={line.included}
                                                    onCheckedChange={(checked) =>
                                                        updateItemLine(index, {
                                                            included:
                                                                Boolean(checked),
                                                        })
                                                    }
                                                    className="mt-0.5 size-5 border-black/20 data-[state=checked]:border-[#0B4EA2] data-[state=checked]:bg-[#0B4EA2] data-[state=checked]:text-white dark:border-white/20"
                                                />
                                                <div className="min-w-0">
                                                    <Label
                                                        htmlFor={`bill_item_${line.service_job_item_id}`}
                                                        className="block truncate text-sm font-medium"
                                                    >
                                                        {line.name}
                                                    </Label>
                                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                                        {line.sku ?? '—'} · Used{' '}
                                                        {line.usedQuantity}{' '}
                                                        {line.unit}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="grid gap-1">
                                                <Label
                                                    htmlFor={`bill_item_qty_${line.service_job_item_id}`}
                                                    className="text-[10px] font-medium tracking-[0.08em] text-slate-500 uppercase dark:text-slate-400"
                                                >
                                                    Qty
                                                </Label>
                                                <Input
                                                    id={`bill_item_qty_${line.service_job_item_id}`}
                                                    type="number"
                                                    min={1}
                                                    max={line.usedQuantity}
                                                    value={line.quantity}
                                                    disabled={!line.included}
                                                    onChange={(event) =>
                                                        updateItemLine(index, {
                                                            quantity:
                                                                event.target
                                                                    .value,
                                                        })
                                                    }
                                                    className={inputClass}
                                                />
                                            </div>

                                            <div className="grid gap-1">
                                                <Label
                                                    htmlFor={`bill_item_price_${line.service_job_item_id}`}
                                                    className="text-[10px] font-medium tracking-[0.08em] text-slate-500 uppercase dark:text-slate-400"
                                                >
                                                    Unit price
                                                </Label>
                                                <Input
                                                    id={`bill_item_price_${line.service_job_item_id}`}
                                                    type="number"
                                                    min={0}
                                                    step="0.01"
                                                    value={line.unit_price}
                                                    disabled={!line.included}
                                                    onChange={(event) =>
                                                        updateItemLine(index, {
                                                            unit_price:
                                                                event.target
                                                                    .value,
                                                        })
                                                    }
                                                    className={inputClass}
                                                />
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>

                        <section className="space-y-2 border-t border-black/5 pt-4 dark:border-white/5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <h3 className="text-sm font-semibold">
                                        Service / labor fees
                                    </h3>
                                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                        Optional manual fee lines.
                                    </p>
                                </div>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={addFeeLine}
                                    className="h-11 rounded-lg px-3 text-xs sm:h-9"
                                >
                                    <Plus className="mr-1.5 h-3.5 w-3.5" />
                                    Add fee line
                                </Button>
                            </div>

                            {fees.length > 0 && (
                                <ul className="space-y-2">
                                    {fees.map((line, index) => (
                                        <li
                                            key={line.key}
                                            className="grid grid-cols-1 gap-3 rounded-xl border border-black/5 p-3 sm:grid-cols-[minmax(0,1fr)_90px_130px_44px] sm:items-end dark:border-white/5"
                                        >
                                            <div className="grid gap-1">
                                                <Label htmlFor={`fee_desc_${line.key}`}>
                                                    Description
                                                </Label>
                                                <Input
                                                    id={`fee_desc_${line.key}`}
                                                    value={line.description}
                                                    onChange={(event) =>
                                                        updateFeeLine(index, {
                                                            description:
                                                                event.target
                                                                    .value,
                                                        })
                                                    }
                                                    placeholder="e.g. Installation labor"
                                                    className={inputClass}
                                                />
                                            </div>
                                            <div className="grid gap-1">
                                                <Label htmlFor={`fee_qty_${line.key}`}>
                                                    Qty
                                                </Label>
                                                <Input
                                                    id={`fee_qty_${line.key}`}
                                                    type="number"
                                                    min={1}
                                                    value={line.quantity}
                                                    onChange={(event) =>
                                                        updateFeeLine(index, {
                                                            quantity:
                                                                event.target
                                                                    .value,
                                                        })
                                                    }
                                                    className={inputClass}
                                                />
                                            </div>
                                            <div className="grid gap-1">
                                                <Label htmlFor={`fee_price_${line.key}`}>
                                                    Unit price
                                                </Label>
                                                <Input
                                                    id={`fee_price_${line.key}`}
                                                    type="number"
                                                    min={0}
                                                    step="0.01"
                                                    value={line.unit_price}
                                                    onChange={(event) =>
                                                        updateFeeLine(index, {
                                                            unit_price:
                                                                event.target
                                                                    .value,
                                                        })
                                                    }
                                                    className={inputClass}
                                                />
                                            </div>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                onClick={() =>
                                                    setFees((current) =>
                                                        current.filter(
                                                            (_, feeIndex) =>
                                                                feeIndex !==
                                                                index,
                                                        ),
                                                    )
                                                }
                                                aria-label="Remove fee line"
                                                title="Remove fee line"
                                                className="h-11 w-11 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600 sm:h-10 sm:w-10 dark:text-slate-400 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>

                        <div className="grid gap-2">
                            <Label htmlFor="billing_notes">Notes</Label>
                            <Textarea
                                id="billing_notes"
                                rows={2}
                                value={notes}
                                onChange={(event) =>
                                    setNotes(event.target.value)
                                }
                                placeholder="Optional billing notes"
                                className="min-h-20 rounded-lg border-black/10 bg-[#F7F8F4] text-sm shadow-none dark:border-white/10 dark:bg-white/5"
                            />
                        </div>

                        <div className="flex items-center justify-between rounded-xl border border-black/5 bg-[#F7F8F4] px-4 py-3 dark:border-white/5 dark:bg-white/5">
                            <span className="text-xs font-medium tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400">
                                Invoice total
                            </span>
                            <span className="text-lg font-semibold tabular-nums">
                                {formatMoney(Math.max(0, total))}
                            </span>
                        </div>

                        {firstError && <InputError message={firstError} />}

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
                                Create invoice
                            </Button>
                        </DialogFooter>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    );
}
