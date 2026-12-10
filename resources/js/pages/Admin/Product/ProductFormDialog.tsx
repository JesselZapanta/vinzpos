import axios from 'axios';
import { ImageIcon, PackageOpen, PackagePlus, Trash2 } from 'lucide-react';
import type { ChangeEvent, FormEvent } from 'react';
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { formatMoney } from '@/lib/format-money';
import { units } from '@/lib/units';
import { cn } from '@/lib/utils';
import type { Brand, Category, Product } from '@/types/types';

type OpenBatch = {
    batch_id: number;
    remaining: number;
    unit_cost: number;
    unit_price: number;
    occurred_at: string;
};

const emptyForm = {
    name: '',
    category_id: '',
    brand_id: '',
    description: '',
    unit: 'pc',
    cost_price: '',
    selling_price: '',
    reorder_level: '0',
    status: true,
    reprice_batches: true,
};

type ProductForm = typeof emptyForm;

const fieldClassName =
    'h-10 rounded-lg border-black/10 bg-[#F7F8F4] text-sm shadow-none dark:border-white/10 dark:bg-white/5';

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    editingProduct: Product | null;
    categories: Category[];
    brands: Brand[];
    onSaved: () => void;
};

export default function ProductFormDialog({
    open,
    onOpenChange,
    editingProduct,
    categories,
    brands,
    onSaved,
}: Props) {
    const [form, setForm] = useState<ProductForm>({ ...emptyForm });
    const [batches, setBatches] = useState<OpenBatch[]>([]);
    const [batchesLoading, setBatchesLoading] = useState(false);
    const [photoFile, setPhotoFile] = useState<File | null>(null);
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);
    const [removePhoto, setRemovePhoto] = useState(false);
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!open) {
            return;
        }

        setErrors({});
        setPhotoFile(null);
        setRemovePhoto(false);
        setBatches([]);

        if (!editingProduct) {
            setForm({ ...emptyForm });
            setPhotoPreview(null);
            setBatchesLoading(false);

            return;
        }

        setForm({
            name: editingProduct.name ?? '',
            category_id: String(editingProduct.category_id ?? ''),
            brand_id: editingProduct.brand_id
                ? String(editingProduct.brand_id)
                : '',
            description: editingProduct.description ?? '',
            unit: editingProduct.unit ?? 'pc',
            cost_price: String(editingProduct.cost_price ?? ''),
            selling_price: String(editingProduct.selling_price ?? ''),
            reorder_level: String(editingProduct.reorder_level ?? '0'),
            status: editingProduct.status ?? true,
            reprice_batches: true,
        });
        setPhotoPreview(editingProduct.photo_url ?? null);
        setBatchesLoading(true);

        let cancelled = false;

        axios
            .get(`/admin/products/${editingProduct.id}/batches`)
            .then((response) => {
                if (!cancelled) {
                    setBatches(response.data.batches);
                }
            })
            .catch((error: any) => {
                if (!cancelled) {
                    toast.error(
                        error.response?.data?.message ??
                            'Failed to load product batches.',
                    );
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setBatchesLoading(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [editingProduct, open]);

    const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0] ?? null;

        setPhotoFile(file);
        setRemovePhoto(false);
        setPhotoPreview(file ? URL.createObjectURL(file) : null);
    };

    const removeSelectedPhoto = () => {
        setPhotoFile(null);
        setPhotoPreview(null);
        setRemovePhoto(true);
    };

    const updateBatchPrice = (batchId: number, unitPrice: number) => {
        setBatches((current) =>
            current.map((batch) =>
                batch.batch_id === batchId
                    ? { ...batch, unit_price: unitPrice }
                    : batch,
            ),
        );
    };

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setErrors({});
        setSaving(true);

        try {
            const payload = new FormData();

            payload.append('name', form.name);
            payload.append('category_id', form.category_id);
            payload.append('brand_id', form.brand_id);
            payload.append('description', form.description);
            payload.append('unit', form.unit);
            payload.append('cost_price', form.cost_price);
            payload.append('selling_price', form.selling_price);
            payload.append('reorder_level', form.reorder_level);
            payload.append('status', form.status ? '1' : '0');

            if (editingProduct) {
                payload.append('_method', 'PUT');
                payload.append(
                    'reprice_batches',
                    form.reprice_batches ? '1' : '0',
                );

                batches.forEach((batch, index) => {
                    payload.append(
                        `batch_prices[${index}][batch_id]`,
                        String(batch.batch_id),
                    );
                    payload.append(
                        `batch_prices[${index}][unit_price]`,
                        String(batch.unit_price),
                    );
                });
            }

            if (photoFile) {
                payload.append('photo', photoFile);
            }

            if (editingProduct && removePhoto) {
                payload.append('remove_photo', '1');
            }

            const response = editingProduct
                ? await axios.post(
                      `/admin/products/${editingProduct.id}`,
                      payload,
                  )
                : await axios.post('/admin/products', payload);

            toast.success(response.data.message);
            onOpenChange(false);
            onSaved();
        } catch (error: any) {
            if (error.response?.status === 422) {
                setErrors(error.response.data.errors ?? {});
            } else {
                toast.error(
                    error.response?.data?.message ??
                        'Unable to save the product. Please try again.',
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
                            {editingProduct ? (
                                <PackageOpen className="h-5 w-5" />
                            ) : (
                                <PackagePlus className="h-5 w-5" />
                            )}
                        </span>
                        <div>
                            <DialogTitle>
                                {editingProduct
                                    ? 'Edit product'
                                    : 'Add product'}
                            </DialogTitle>
                            <DialogDescription>
                                {editingProduct
                                    ? 'Update pricing, stock thresholds, and catalog details.'
                                    : 'Add an item to the catalog with pricing and stock settings.'}
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-4">
                        <div>
                            <h3 className="text-sm font-semibold">
                                Product details
                            </h3>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                This is how the item appears in the catalog and
                                POS.
                            </p>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="name">
                                Name <span className="text-rose-600">*</span>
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
                                placeholder="e.g. Wireless mouse"
                                autoFocus
                                autoComplete="off"
                                className={fieldClassName}
                            />
                            <InputError message={errors.name?.[0]} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="photo">Photo</Label>
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                                <span className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-black/5 bg-[#F7F8F4] dark:border-white/5 dark:bg-white/5">
                                    {photoPreview ? (
                                        <img
                                            src={photoPreview}
                                            alt="Product preview"
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <ImageIcon
                                            className="h-7 w-7 text-slate-400 dark:text-slate-500"
                                            aria-hidden="true"
                                        />
                                    )}
                                </span>
                                <div className="min-w-0 flex-1 space-y-2">
                                    <Input
                                        id="photo"
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={handlePhotoChange}
                                        className="h-auto rounded-lg border-black/10 bg-[#F7F8F4] py-2 text-sm shadow-none file:mr-3 file:rounded-md file:border-0 file:bg-[#0B1220] file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-white dark:border-white/10 dark:bg-white/5 dark:file:bg-white dark:file:text-[#0B1220]"
                                    />
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        JPG, PNG, or WebP. Uploads are converted
                                        and stored as WebP up to 2 MB.
                                    </p>
                                    {photoPreview && (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={removeSelectedPhoto}
                                            disabled={saving}
                                            className="rounded-lg text-rose-600 hover:text-rose-700 dark:text-rose-300"
                                        >
                                            <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                                            Remove photo
                                        </Button>
                                    )}
                                </div>
                            </div>
                            <InputError message={errors.photo?.[0]} />
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:items-start">
                            <div className="grid gap-2">
                                <Label htmlFor="unit">
                                    Unit{' '}
                                    <span className="text-rose-600">*</span>
                                </Label>
                                <Select
                                    value={form.unit}
                                    onValueChange={(value) =>
                                        setForm({ ...form, unit: value })
                                    }
                                >
                                    <SelectTrigger
                                        id="unit"
                                        className={cn(
                                            fieldClassName,
                                            'h-10! w-full px-3',
                                        )}
                                    >
                                        <SelectValue placeholder="Select unit" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {units.map((unit) => (
                                            <SelectItem
                                                key={unit.value}
                                                value={unit.value}
                                            >
                                                {unit.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={errors.unit?.[0]} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="category_id">
                                    Category{' '}
                                    <span className="text-rose-600">*</span>
                                </Label>
                                <Select
                                    value={form.category_id}
                                    onValueChange={(value) =>
                                        setForm({
                                            ...form,
                                            category_id: value,
                                        })
                                    }
                                >
                                    <SelectTrigger
                                        id="category_id"
                                        className={cn(
                                            fieldClassName,
                                            'h-10! w-full px-3',
                                        )}
                                    >
                                        <SelectValue placeholder="Select category" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {categories.map((category) => (
                                            <SelectItem
                                                key={category.id}
                                                value={String(category.id)}
                                            >
                                                {category.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={errors.category_id?.[0]} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="brand_id">Brand</Label>
                                <Select
                                    value={form.brand_id || 'none'}
                                    onValueChange={(value) =>
                                        setForm({
                                            ...form,
                                            brand_id:
                                                value === 'none' ? '' : value,
                                        })
                                    }
                                >
                                    <SelectTrigger
                                        id="brand_id"
                                        className={cn(
                                            fieldClassName,
                                            'h-10! w-full px-3',
                                        )}
                                    >
                                        <SelectValue placeholder="No brand" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">
                                            No brand
                                        </SelectItem>
                                        {brands.map((brand) => (
                                            <SelectItem
                                                key={brand.id}
                                                value={String(brand.id)}
                                            >
                                                {brand.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={errors.brand_id?.[0]} />
                            </div>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="description">Description</Label>
                            <Textarea
                                id="description"
                                rows={3}
                                value={form.description}
                                onChange={(event) =>
                                    setForm({
                                        ...form,
                                        description: event.target.value,
                                    })
                                }
                                placeholder="Optional notes shown to staff"
                                className="min-h-20 rounded-lg border-black/10 bg-[#F7F8F4] text-sm shadow-none dark:border-white/10 dark:bg-white/5"
                            />
                            <InputError message={errors.description?.[0]} />
                        </div>
                    </div>

                    <div className="space-y-4 border-t border-black/5 pt-5 dark:border-white/5">
                        <div>
                            <h3 className="text-sm font-semibold">
                                Pricing &amp; stock
                            </h3>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                Set the cost, selling price, and reorder
                                threshold.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:items-start">
                            <div className="grid gap-2">
                                <Label htmlFor="cost_price">
                                    Cost price{' '}
                                    <span className="text-rose-600">*</span>
                                </Label>
                                <Input
                                    id="cost_price"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={form.cost_price}
                                    onChange={(event) =>
                                        setForm({
                                            ...form,
                                            cost_price: event.target.value,
                                        })
                                    }
                                    placeholder="0.00"
                                    className={fieldClassName}
                                />
                                <InputError message={errors.cost_price?.[0]} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="selling_price">
                                    Selling price{' '}
                                    <span className="text-rose-600">*</span>
                                </Label>
                                <Input
                                    id="selling_price"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={form.selling_price}
                                    onChange={(event) =>
                                        setForm({
                                            ...form,
                                            selling_price: event.target.value,
                                        })
                                    }
                                    placeholder="0.00"
                                    className={fieldClassName}
                                />
                                <InputError
                                    message={errors.selling_price?.[0]}
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="reorder_level">
                                    Reorder level{' '}
                                    <span className="text-rose-600">*</span>
                                </Label>
                                <Input
                                    id="reorder_level"
                                    type="number"
                                    min="0"
                                    value={form.reorder_level}
                                    onChange={(event) =>
                                        setForm({
                                            ...form,
                                            reorder_level: event.target.value,
                                        })
                                    }
                                    placeholder="0"
                                    className={fieldClassName}
                                />
                                <InputError
                                    message={errors.reorder_level?.[0]}
                                />
                            </div>
                        </div>

                        {editingProduct && (
                            <div className="flex items-start gap-3 rounded-xl border border-black/5 bg-[#F7F8F4] p-3.5 dark:border-white/5 dark:bg-white/5">
                                <Checkbox
                                    id="reprice_batches"
                                    checked={form.reprice_batches}
                                    onCheckedChange={(checked) =>
                                        setForm({
                                            ...form,
                                            reprice_batches: checked === true,
                                        })
                                    }
                                    className="mt-0.5 border-black/20 data-[state=checked]:border-[#0B1220] data-[state=checked]:bg-[#0B1220]"
                                />
                                <div>
                                    <Label htmlFor="reprice_batches">
                                        Update unsold stock price
                                    </Label>
                                    <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                        Applies the new selling price to batches
                                        that still have stock. Uncheck to set a
                                        price per batch.
                                    </p>
                                    <InputError
                                        message={errors.reprice_batches?.[0]}
                                    />
                                </div>
                            </div>
                        )}

                        {editingProduct &&
                            (batchesLoading || batches.length > 0) && (
                                <div className="space-y-2">
                                    <Label>Open batch prices</Label>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        Only batches with remaining stock can be
                                        repriced.
                                    </p>

                                    {batchesLoading ? (
                                        <div className="flex items-center gap-2 rounded-xl border border-black/5 bg-[#F7F8F4] px-3.5 py-3 text-xs text-slate-500 dark:border-white/5 dark:bg-white/5 dark:text-slate-400">
                                            <Spinner />
                                            Loading open batches…
                                        </div>
                                    ) : (
                                        <div className="space-y-2">
                                            {batches.map((batch) => (
                                                <div
                                                    key={batch.batch_id}
                                                    className="grid grid-cols-1 gap-2 rounded-xl border border-black/5 bg-[#F7F8F4] p-3 sm:grid-cols-[1fr_140px] sm:items-center dark:border-white/5 dark:bg-white/5"
                                                >
                                                    <div>
                                                        <p className="text-sm font-medium">
                                                            {batch.remaining}{' '}
                                                            remaining
                                                        </p>
                                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                                            Cost ₱
                                                            {formatMoney(
                                                                batch.unit_cost,
                                                            )}{' '}
                                                            · received{' '}
                                                            {new Date(
                                                                batch.occurred_at,
                                                            ).toLocaleString()}
                                                        </p>
                                                    </div>
                                                    <Input
                                                        type="number"
                                                        step="0.01"
                                                        min="0"
                                                        value={batch.unit_price}
                                                        disabled={
                                                            form.reprice_batches
                                                        }
                                                        aria-label={`Price for batch ${batch.batch_id}`}
                                                        onChange={(event) =>
                                                            updateBatchPrice(
                                                                batch.batch_id,
                                                                Number(
                                                                    event.target
                                                                        .value,
                                                                ),
                                                            )
                                                        }
                                                        className={cn(
                                                            fieldClassName,
                                                            'text-right tabular-nums',
                                                        )}
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    <InputError
                                        message={errors['batch_prices']?.[0]}
                                    />
                                </div>
                            )}
                    </div>

                    <div className="space-y-4 border-t border-black/5 pt-5 dark:border-white/5">
                        <div>
                            <h3 className="text-sm font-semibold">
                                Visibility
                            </h3>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                Active products are available in the POS and
                                product pickers.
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
                                className="mt-0.5 border-black/20 data-[state=checked]:border-[#0B1220] data-[state=checked]:bg-[#0B1220]"
                            />
                            <div>
                                <Label htmlFor="status">Active product</Label>
                                <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                    Inactive products stay out of the POS but
                                    keep their sales and stock history.
                                </p>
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
                            {editingProduct ? 'Save changes' : 'Create product'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
