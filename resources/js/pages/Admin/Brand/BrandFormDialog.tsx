import axios from 'axios';
import { BadgeCheck, ImageIcon, Trash2 } from 'lucide-react';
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
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import type { Brand } from '@/types/types';

const emptyForm = {
    name: '',
    description: '',
    status: true,
};

type BrandForm = typeof emptyForm;

const fieldClassName =
    'h-10 rounded-lg border-black/10 bg-[#F7F8F4] text-sm shadow-none dark:border-white/10 dark:bg-white/5';

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    editingBrand: Brand | null;
    onSaved: () => void;
};

export default function BrandFormDialog({
    open,
    onOpenChange,
    editingBrand,
    onSaved,
}: Props) {
    const [form, setForm] = useState<BrandForm>({ ...emptyForm });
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

        if (editingBrand) {
            setForm({
                name: editingBrand.name ?? '',
                description: editingBrand.description ?? '',
                status: editingBrand.status ?? true,
            });
            setPhotoPreview(editingBrand.photo_url ?? null);
        } else {
            setForm({ ...emptyForm });
            setPhotoPreview(null);
        }
    }, [editingBrand, open]);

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

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setErrors({});
        setSaving(true);

        try {
            const payload = new FormData();

            payload.append('name', form.name);
            payload.append('description', form.description);
            payload.append('status', form.status ? '1' : '0');

            if (editingBrand) {
                payload.append('_method', 'PUT');
            }

            if (photoFile) {
                payload.append('photo', photoFile);
            }

            if (editingBrand && removePhoto) {
                payload.append('remove_photo', '1');
            }

            const response = editingBrand
                ? await axios.post(`/admin/brands/${editingBrand.id}`, payload)
                : await axios.post('/admin/brands', payload);

            toast.success(response.data.message);
            onOpenChange(false);
            onSaved();
        } catch (error: any) {
            if (error.response?.status === 422) {
                setErrors(error.response.data.errors ?? {});
            } else {
                toast.error(
                    error.response?.data?.message ??
                        'Unable to save the brand. Please try again.',
                );
            }
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="dialog-scrollbar max-h-[90vh] overflow-y-auto sm:max-w-xl">
                <DialogHeader>
                    <div className="flex items-start gap-3 text-left">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFF4C2] text-[#0B1220] dark:bg-[#FFD400]/15 dark:text-[#FFD400]">
                            <BadgeCheck className="h-5 w-5" />
                        </span>
                        <div>
                            <DialogTitle>
                                {editingBrand ? 'Edit brand' : 'Add brand'}
                            </DialogTitle>
                            <DialogDescription>
                                {editingBrand
                                    ? 'Update the name, photo, and availability.'
                                    : 'Create a brand so products can be grouped by maker.'}
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-4">
                        <div>
                            <h3 className="text-sm font-semibold">
                                Brand details
                            </h3>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                This is how the brand appears in product forms
                                and reports.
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
                                placeholder="e.g. Asus"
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
                                placeholder="What is this brand known for?"
                                className="min-h-24 rounded-lg border-black/10 bg-[#F7F8F4] text-sm shadow-none dark:border-white/10 dark:bg-white/5"
                            />
                            <InputError message={errors.description?.[0]} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="photo">Photo</Label>
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                                <span className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-black/5 bg-[#F7F8F4] dark:border-white/5 dark:bg-white/5">
                                    {photoPreview ? (
                                        <img
                                            src={photoPreview}
                                            alt="Brand preview"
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
                    </div>

                    <div className="space-y-4 border-t border-black/5 pt-5 dark:border-white/5">
                        <div>
                            <h3 className="text-sm font-semibold">
                                Visibility
                            </h3>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                Active brands are available when adding or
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
                                <Label htmlFor="status">Active brand</Label>
                                <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                    Inactive brands stay hidden when adding or
                                    editing products.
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
                            {editingBrand ? 'Save changes' : 'Create brand'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
