import axios from 'axios';
import { Undo2 } from 'lucide-react';
import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import InputError from '@/components/input-error';
import { SearchableSelect } from '@/components/searchable-select';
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
import { Spinner } from '@/components/ui/spinner';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { formatMoney } from '@/lib/format-money';
import type { ReturnableSale, Sale } from '@/types/types';

import DetailCard from './DetailCard';
import { cashierName, customerName, formatReturnedAt } from './utils';

const emptyForm = {
    sale_id: '',
    reason: '',
};

const fieldClassName =
    'h-11 rounded-lg border-black/10 bg-[#F7F8F4] px-3 text-sm shadow-none sm:h-10 dark:border-white/10 dark:bg-white/5';

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onCreated: () => void;
    baseUrl?: string;
};

export default function CreateReturnDialog({
    open,
    onOpenChange,
    onCreated,
    baseUrl = '/admin/returns',
}: Props) {
    const [form, setForm] = useState({ ...emptyForm });
    const [sales, setSales] = useState<Sale[]>([]);
    const [selectedSale, setSelectedSale] = useState<ReturnableSale | null>(
        null,
    );
    const [quantities, setQuantities] = useState<Record<number, string>>({});
    const [loadingSales, setLoadingSales] = useState(false);
    const [loadingSale, setLoadingSale] = useState(false);
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!open) {
            return;
        }

        setForm({ ...emptyForm });
        setSelectedSale(null);
        setQuantities({});
        setErrors({});
        setLoadingSales(true);

        axios
            .get(`${baseUrl}/sales`)
            .then((response) => setSales(response.data.sales))
            .catch((error: any) => {
                toast.error(
                    error.response?.data?.message ?? 'Failed to load sales.',
                );
            })
            .finally(() => setLoadingSales(false));
    }, [baseUrl, open]);

    const selectSale = async (sale: Sale) => {
        setLoadingSale(true);

        try {
            const response = await axios.get(`${baseUrl}/sales/${sale.id}`);
            const full = response.data.sale as ReturnableSale;
            const initialQuantities: Record<number, string> = {};

            for (const item of full.items) {
                initialQuantities[item.id] = '0';
            }

            setSelectedSale(full);
            setQuantities(initialQuantities);
            setForm((current) => ({
                ...current,
                sale_id: String(sale.id),
            }));
            setErrors({});
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ?? 'Failed to load sale items.',
            );
        } finally {
            setLoadingSale(false);
        }
    };

    const handleSaleChange = (value: string) => {
        setForm((current) => ({ ...current, sale_id: value }));

        const sale = sales.find((item) => String(item.id) === value);

        if (!sale) {
            setSelectedSale(null);

            return;
        }

        void selectSale(sale);
    };

    let totalRefund = 0;

    if (selectedSale) {
        for (const item of selectedSale.items) {
            totalRefund +=
                Number(item.unit_price) * Number(quantities[item.id] ?? 0);
        }
    }

    totalRefund = Math.round(totalRefund * 100) / 100;

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();

        if (!selectedSale) {
            toast.error('Select a sale first.');

            return;
        }

        const items = selectedSale.items
            .filter((item) => Number(quantities[item.id] ?? 0) > 0)
            .map((item) => ({
                sale_item_id: item.id,
                quantity: Number(quantities[item.id]),
            }));

        if (items.length === 0) {
            toast.error('Enter a quantity for at least one item.');

            return;
        }

        setErrors({});
        setSaving(true);

        try {
            const response = await axios.post(baseUrl, {
                ...form,
                items,
            });

            toast.success(response.data.message);
            onOpenChange(false);
            onCreated();
        } catch (error: any) {
            if (error.response?.status === 422) {
                setErrors(error.response.data.errors ?? {});
            } else {
                toast.error(
                    error.response?.data?.message ??
                        'Unable to record the return.',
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
                            <Undo2 className="h-5 w-5" />
                        </span>
                        <div>
                            <DialogTitle>New return</DialogTitle>
                            <DialogDescription>
                                Choose a completed sale, then record the items
                                coming back and the refund.
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-4">
                        <div>
                            <h3 className="text-sm font-semibold">Sale</h3>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                Only completed sales can be returned.
                            </p>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="sale_id">
                                Sale <span className="text-rose-600">*</span>
                            </Label>
                            <SearchableSelect
                                id="sale_id"
                                value={form.sale_id}
                                onValueChange={handleSaleChange}
                                options={sales.map((sale) => ({
                                    value: String(sale.id),
                                    label: `${sale.invoice_number} (${customerName(sale)})`,
                                }))}
                                placeholder={
                                    loadingSales
                                        ? 'Loading sales…'
                                        : 'Select sale'
                                }
                                searchPlaceholder="Search invoice number..."
                                emptyText="No sales found."
                                disabled={loadingSales || loadingSale}
                                className={fieldClassName}
                            />
                            <InputError message={errors.sale_id?.[0]} />
                        </div>

                        {loadingSale && (
                            <div className="flex items-center gap-2 rounded-xl border border-black/5 bg-[#F7F8F4] px-3.5 py-3 text-xs text-slate-500 dark:border-white/5 dark:bg-white/5 dark:text-slate-400">
                                <Spinner />
                                Loading sale items…
                            </div>
                        )}

                        {selectedSale && !loadingSale && (
                            <DetailCard
                                title="Sale details"
                                items={[
                                    {
                                        label: 'Invoice',
                                        value: selectedSale.invoice_number,
                                    },
                                    {
                                        label: 'Date',
                                        value: formatReturnedAt(
                                            selectedSale.sold_at,
                                        ),
                                    },
                                    {
                                        label: 'Customer',
                                        value: customerName(selectedSale),
                                    },
                                    {
                                        label: 'Cashier',
                                        value: cashierName(selectedSale),
                                    },
                                ]}
                            />
                        )}
                    </div>

                    {selectedSale && !loadingSale && (
                        <div className="space-y-4 border-t border-black/5 pt-5 dark:border-white/5">
                            <div>
                                <h3 className="text-sm font-semibold">
                                    Items to return
                                </h3>
                                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                    Enter a quantity for each item coming back.
                                </p>
                            </div>

                            <div className="overflow-x-auto rounded-xl border border-black/5 dark:border-white/5">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="border-black/5 bg-[#F7F8F4] hover:bg-[#F7F8F4] dark:border-white/5 dark:bg-white/5 dark:hover:bg-white/5">
                                            <TableHead>Item</TableHead>
                                            <TableHead>Price</TableHead>
                                            <TableHead>Sold</TableHead>
                                            <TableHead>Remaining</TableHead>
                                            <TableHead>Return qty</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {selectedSale.items.map((item) => (
                                            <TableRow
                                                key={item.id}
                                                className="border-black/5 dark:border-white/5"
                                            >
                                                <TableCell className="whitespace-normal">
                                                    <p className="text-sm font-medium">
                                                        {item.product_name}
                                                    </p>
                                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                                        {item.sku}
                                                    </p>
                                                </TableCell>
                                                <TableCell className="text-sm tabular-nums">
                                                    ₱
                                                    {formatMoney(
                                                        Number(item.unit_price),
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-sm tabular-nums">
                                                    {item.quantity}
                                                </TableCell>
                                                <TableCell className="text-sm tabular-nums">
                                                    {item.remaining_quantity}
                                                </TableCell>
                                                <TableCell>
                                                    <Input
                                                        type="number"
                                                        min="0"
                                                        max={
                                                            item.remaining_quantity
                                                        }
                                                        value={
                                                            quantities[
                                                                item.id
                                                            ] ?? '0'
                                                        }
                                                        onChange={(event) =>
                                                            setQuantities(
                                                                (current) => ({
                                                                    ...current,
                                                                    [item.id]:
                                                                        event
                                                                            .target
                                                                            .value,
                                                                }),
                                                            )
                                                        }
                                                        aria-label={`Return quantity for ${item.product_name}`}
                                                        className="h-11 w-20 rounded-lg border-black/10 bg-[#F7F8F4] text-sm shadow-none sm:h-10 dark:border-white/10 dark:bg-white/5"
                                                    />
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                            <InputError message={errors.items?.[0]} />
                        </div>
                    )}

                    <div className="space-y-4 border-t border-black/5 pt-5 dark:border-white/5">
                        <div>
                            <h3 className="text-sm font-semibold">
                                Return details
                            </h3>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                Explain the reason and confirm the refund.
                            </p>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="reason">
                                Reason <span className="text-rose-600">*</span>
                            </Label>
                            <Textarea
                                id="reason"
                                rows={3}
                                value={form.reason}
                                onChange={(event) =>
                                    setForm({
                                        ...form,
                                        reason: event.target.value,
                                    })
                                }
                                placeholder="e.g. Damaged item, wrong item, customer request"
                                className="min-h-20 rounded-lg border-black/10 bg-[#F7F8F4] text-sm shadow-none dark:border-white/10 dark:bg-white/5"
                            />
                            <InputError message={errors.reason?.[0]} />
                        </div>

                        <div className="space-y-2 rounded-xl border border-black/5 bg-[#F7F8F4] p-4 text-sm dark:border-white/5 dark:bg-white/5">
                            <div className="flex justify-between gap-3">
                                <span className="text-slate-500 dark:text-slate-400">
                                    Sale total
                                </span>
                                <span className="tabular-nums">
                                    ₱
                                    {formatMoney(
                                        Number(selectedSale?.total ?? 0),
                                    )}
                                </span>
                            </div>
                            <div className="flex justify-between gap-3 border-t border-black/5 pt-2 font-semibold dark:border-white/5">
                                <span>Total refund</span>
                                <span className="tabular-nums">
                                    ₱{formatMoney(totalRefund)}
                                </span>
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
                            disabled={saving || !selectedSale}
                            className="h-11 rounded-lg sm:h-10"
                        >
                            {saving && <Spinner />}
                            Create return
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
