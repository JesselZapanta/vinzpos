import axios from 'axios';
import { Package, Tag, Tags } from 'lucide-react';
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
import { Textarea } from '@/components/ui/textarea';
import type { Category } from '@/types/types';

const emptyForm = {
    name: '',
    description: '',
    status: true,
};

type CategoryForm = typeof emptyForm;

const fieldClassName =
    'h-10 rounded-lg border-black/10 bg-[#F7F8F4] text-sm shadow-none dark:border-white/10 dark:bg-white/5';

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    editingCategory: Category | null;
    onSaved: () => void;
};

export default function CategoryFormDialog({
    open,
    onOpenChange,
    editingCategory,
    onSaved,
}: Props) {
    const [form, setForm] = useState<CategoryForm>({ ...emptyForm });
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!open) {
            return;
        }

        setErrors({});
        setForm(
            editingCategory
                ? {
                      name: editingCategory.name ?? '',
                      description: editingCategory.description ?? '',
                      status: editingCategory.status ?? true,
                  }
                : { ...emptyForm },
        );
    }, [editingCategory, open]);

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setErrors({});
        setSaving(true);

        try {
            const response = editingCategory
                ? await axios.put(
                      `/admin/categories/${editingCategory.id}`,
                      form,
                  )
                : await axios.post('/admin/categories', form);

            toast.success(response.data.message);
            onOpenChange(false);
            onSaved();
        } catch (error: any) {
            if (error.response?.status === 422) {
                setErrors(error.response.data.errors ?? {});
            } else {
                toast.error(
                    error.response?.data?.message ??
                        'Unable to save the category. Please try again.',
                );
            }
        } finally {
            setSaving(false);
        }
    };

    const productCount = editingCategory?.products_count ?? 0;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="dialog-scrollbar max-h-[90vh] overflow-y-auto sm:max-w-xl">
                <DialogHeader>
                    <div className="flex items-start gap-3 text-left">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFF4C2] text-[#0B1220] dark:bg-[#FFD400]/15 dark:text-[#FFD400]">
                            {editingCategory ? (
                                <Tag className="h-5 w-5" />
                            ) : (
                                <Tags className="h-5 w-5" />
                            )}
                        </span>
                        <div>
                            <DialogTitle>
                                {editingCategory
                                    ? 'Edit category'
                                    : 'Add category'}
                            </DialogTitle>
                            <DialogDescription>
                                {editingCategory
                                    ? 'Update the name, description, and availability.'
                                    : 'Group products so staff can find and filter them quickly.'}
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-4">
                        <div>
                            <h3 className="text-sm font-semibold">
                                Category details
                            </h3>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                This is how the category appears in product
                                forms and reports.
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
                                placeholder="e.g. Power tools"
                                autoFocus
                                autoComplete="off"
                                className={fieldClassName}
                            />
                            <InputError message={errors.name?.[0]} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="description">Description</Label>
                            <Textarea
                                id="description"
                                rows={4}
                                value={form.description}
                                onChange={(event) =>
                                    setForm({
                                        ...form,
                                        description: event.target.value,
                                    })
                                }
                                placeholder="What belongs in this category?"
                                className="min-h-24 rounded-lg border-black/10 bg-[#F7F8F4] text-sm shadow-none dark:border-white/10 dark:bg-white/5"
                            />
                            <InputError message={errors.description?.[0]} />
                        </div>
                    </div>

                    <div className="space-y-4 border-t border-black/5 pt-5 dark:border-white/5">
                        <div>
                            <h3 className="text-sm font-semibold">
                                Visibility
                            </h3>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                Active categories are available when adding or
                                editing products.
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
                                <Label htmlFor="status">Active category</Label>
                                <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                    Inactive categories stay hidden when adding
                                    or editing products.
                                </p>
                                {editingCategory && (
                                    <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                        <Package className="h-3 w-3" />
                                        {productCount}{' '}
                                        {productCount === 1
                                            ? 'product uses'
                                            : 'products use'}{' '}
                                        this category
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
                            {editingCategory
                                ? 'Save changes'
                                : 'Create category'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
