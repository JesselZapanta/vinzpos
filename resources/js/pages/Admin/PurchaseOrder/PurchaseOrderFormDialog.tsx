import axios from 'axios';
import { ClipboardList, Plus, Trash2 } from 'lucide-react';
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
import { Textarea } from '@/components/ui/textarea';
import { formatMoney } from '@/lib/format-money';
import type { Product, PurchaseOrder, Supplier } from '@/types/types';

type FormItem = {
    product_id: string;
    quantity: string;
    unit_cost: string;
};

const emptyForm = {
    supplier_id: '',
    notes: '',
};

const emptyItem: FormItem = {
    product_id: '',
    quantity: '1',
    unit_cost: '0',
};

const fieldClassName =
    'h-10 rounded-lg border-black/10 bg-[#F7F8F4] text-sm shadow-none dark:border-white/10 dark:bg-white/5';

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    editing: PurchaseOrder | null;
    suppliers: Supplier[];
    products: Product[];
    onSaved: () => void;
};

export default function PurchaseOrderFormDialog({
    open,
    onOpenChange,
    editing,
    suppliers,
    products,
    onSaved,
}: Props) {
    const [form, setForm] = useState({ ...emptyForm });
    const [items, setItems] = useState<FormItem[]>([{ ...emptyItem }]);
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!open) {
            return;
        }

        setErrors({});

        if (editing) {
            setForm({
                supplier_id: String(editing.supplier_id),
                notes: editing.notes ?? '',
            });
            setItems(
                editing.items.map((item) => ({
                    product_id: String(item.product_id),
                    quantity: String(item.quantity),
                    unit_cost: String(item.unit_cost),
                })),
            );
        } else {
            setForm({ ...emptyForm });
            setItems([{ ...emptyItem }]);
        }
    }, [editing, open]);

    const updateItem = (
        index: number,
        field: keyof FormItem,
        value: string,
    ) => {
        setItems((current) =>
            current.map((item, i) =>
                i === index ? { ...item, [field]: value } : item,
            ),
        );
    };

    const grandTotal = items.reduce(
        (sum, item) =>
            sum + Number(item.quantity || 0) * Number(item.unit_cost || 0),
        0,
    );

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setErrors({});
        setSaving(true);

        try {
            const payload = {
                supplier_id: form.supplier_id,
                notes: form.notes,
                items: items.map((item) => ({
                    product_id: item.product_id,
                    quantity: Number(item.quantity),
                    unit_cost: Number(item.unit_cost),
                })),
            };

            const response = editing
                ? await axios.put(
                      `/admin/purchase-orders/${editing.id}`,
                      payload,
                  )
                : await axios.post('/admin/purchase-orders', payload);

            toast.success(response.data.message);
            onOpenChange(false);
            onSaved();
        } catch (error: any) {
            if (error.response?.status === 422) {
                setErrors(error.response.data.errors ?? {});
            } else {
                toast.error(
                    error.response?.data?.message ??
                        'Unable to save the purchase order.',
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
                            <ClipboardList className="h-5 w-5" />
                        </span>
                        <div>
                            <DialogTitle>
                                {editing
                                    ? `Edit ${editing.po_number}`
                                    : 'New purchase order'}
                            </DialogTitle>
                            <DialogDescription>
                                {editing
                                    ? 'Update the supplier, notes, and line items.'
                                    : 'Choose a supplier and add the products to order.'}
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-4">
                        <div>
                            <h3 className="text-sm font-semibold">
                                Purchase order
                            </h3>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                Who supplies this order and any delivery notes.
                            </p>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="supplier_id">
                                Supplier{' '}
                                <span className="text-rose-600">*</span>
                            </Label>
                            <SearchableSelect
                                id="supplier_id"
                                value={form.supplier_id}
                                onValueChange={(value) =>
                                    setForm({ ...form, supplier_id: value })
                                }
                                options={suppliers.map((supplier) => ({
                                    value: String(supplier.id),
                                    label: supplier.name,
                                }))}
                                placeholder="Select a supplier"
                                searchPlaceholder="Search suppliers..."
                                emptyText="No suppliers found."
                                className={fieldClassName}
                            />
                            <InputError message={errors.supplier_id?.[0]} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="notes">Notes</Label>
                            <Textarea
                                id="notes"
                                rows={2}
                                value={form.notes}
                                onChange={(event) =>
                                    setForm({
                                        ...form,
                                        notes: event.target.value,
                                    })
                                }
                                placeholder="Optional delivery or payment notes"
                                className="min-h-16 rounded-lg border-black/10 bg-[#F7F8F4] text-sm shadow-none dark:border-white/10 dark:bg-white/5"
                            />
                            <InputError message={errors.notes?.[0]} />
                        </div>
                    </div>

                    <div className="space-y-4 border-t border-black/5 pt-5 dark:border-white/5">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <h3 className="text-sm font-semibold">
                                    Line items
                                </h3>
                                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                    Quantities and unit costs from the supplier.
                                </p>
                            </div>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                    setItems([...items, { ...emptyItem }])
                                }
                                className="h-9 rounded-lg"
                            >
                                <Plus className="mr-1 h-4 w-4" /> Add item
                            </Button>
                        </div>

                        <div className="space-y-3">
                            {items.map((item, index) => (
                                <div
                                    key={index}
                                    className="grid grid-cols-1 items-start gap-3 rounded-xl border border-black/5 bg-[#F7F8F4] p-3 sm:grid-cols-[1fr_90px_110px_auto] dark:border-white/5 dark:bg-white/5"
                                >
                                    <div className="grid gap-1">
                                        <div className="flex h-5 items-center">
                                            <Label>Product</Label>
                                        </div>
                                        <SearchableSelect
                                            value={item.product_id}
                                            onValueChange={(value) =>
                                                updateItem(
                                                    index,
                                                    'product_id',
                                                    value,
                                                )
                                            }
                                            options={products.map(
                                                (product) => ({
                                                    value: String(product.id),
                                                    label: `${product.name} (${product.sku})`,
                                                }),
                                            )}
                                            placeholder="Select product"
                                            searchPlaceholder="Search products..."
                                            emptyText="No products found."
                                            className={fieldClassName}
                                        />
                                        <InputError
                                            message={
                                                errors[
                                                    `items.${index}.product_id`
                                                ]?.[0]
                                            }
                                        />
                                    </div>

                                    <div className="grid gap-1">
                                        <div className="flex h-5 items-center">
                                            <Label>Quantity</Label>
                                        </div>
                                        <Input
                                            type="number"
                                            min="1"
                                            value={item.quantity}
                                            onChange={(event) =>
                                                updateItem(
                                                    index,
                                                    'quantity',
                                                    event.target.value,
                                                )
                                            }
                                            placeholder="Qty"
                                            className={fieldClassName}
                                        />
                                        <InputError
                                            message={
                                                errors[
                                                    `items.${index}.quantity`
                                                ]?.[0]
                                            }
                                        />
                                    </div>

                                    <div className="grid gap-1">
                                        <div className="flex h-5 items-center">
                                            <Label>Unit cost</Label>
                                        </div>
                                        <Input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={item.unit_cost}
                                            onChange={(event) =>
                                                updateItem(
                                                    index,
                                                    'unit_cost',
                                                    event.target.value,
                                                )
                                            }
                                            placeholder="0.00"
                                            className={fieldClassName}
                                        />
                                        <InputError
                                            message={
                                                errors[
                                                    `items.${index}.unit_cost`
                                                ]?.[0]
                                            }
                                        />
                                    </div>

                                    <div className="grid gap-1">
                                        <div className="h-5" />
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="h-10 w-10 rounded-lg text-rose-600 hover:text-rose-700 dark:text-rose-300"
                                            disabled={items.length === 1}
                                            onClick={() =>
                                                setItems(
                                                    items.filter(
                                                        (_, i) => i !== index,
                                                    ),
                                                )
                                            }
                                            aria-label={`Remove item ${index + 1}`}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <InputError message={errors.items?.[0]} />

                        <div className="flex items-center justify-between rounded-xl border border-black/5 bg-[#F7F8F4] px-4 py-3 dark:border-white/5 dark:bg-white/5">
                            <span className="text-xs font-medium tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400">
                                Order total
                            </span>
                            <span className="text-base font-semibold tabular-nums">
                                ₱{formatMoney(grandTotal)}
                            </span>
                        </div>
                    </div>

                    <DialogFooter className="border-t border-black/5 pt-4 dark:border-white/5">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={saving}
                            className="h-10 rounded-lg"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={saving}
                            className="h-10 rounded-lg"
                        >
                            {saving && <Spinner />}
                            {editing ? 'Save changes' : 'Create order'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
