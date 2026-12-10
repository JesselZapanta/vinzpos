import { Head } from '@inertiajs/react';
import { ImageIcon } from 'lucide-react';
import type { ChangeEvent, FormEvent } from 'react';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';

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
import InputError from '@/components/input-error';
import { Spinner } from '@/components/ui/spinner';
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';

import {
    Popover,
    PopoverClose,
    PopoverContent,
    PopoverDescription,
    PopoverHeader,
    PopoverTitle,
    PopoverTrigger,
} from '@/components/ui/popover';

import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Brand } from '@/types/types';

const emptyForm = {
    name: '',
    description: '',
    status: '1',
};

const statuses = [
    { value: '1', label: 'Active' },
    { value: '0', label: 'Inactive' },
];

export default function Index() {
    const [brands, setBrands] = useState<Brand[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);

    const [open, setOpen] = useState(false);
    const [editingBrand, setEditingBrand] = useState<Brand | null>(null);
    const [form, setForm] = useState(emptyForm);
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [photoFile, setPhotoFile] = useState<File | null>(null);
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);
    const [removePhoto, setRemovePhoto] = useState(false);

    const getbrand = async (pageNumber = 1, term = search) => {
        setLoading(true);

        try {
            const res = await axios.get('/admin/brands/getdata', {
                params: { page: pageNumber, search: term || undefined },
            });
            setBrands(res.data.brands.data);
            setPage(res.data.brands.current_page);
            setLastPage(res.data.brands.last_page);
            setTotal(res.data.brands.total);
        } catch (error) {
            console.error('Error fetching brands:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timeout = setTimeout(() => getbrand(1, search), 300);

        return () => clearTimeout(timeout);
    }, [search]);

    const openCreate = () => {
        setEditingBrand(null);
        setForm(emptyForm);
        setPhotoFile(null);
        setPhotoPreview(null);
        setRemovePhoto(false);
        setErrors({});
        setOpen(true);
    };

    const openEdit = (brand: Brand) => {
        setEditingBrand(brand);
        setForm({
            name: brand.name ?? '',
            description: brand.description ?? '',
            status: brand.status ? '1' : '0',
        });
        setPhotoFile(null);
        setPhotoPreview(brand.photo_url ?? null);
        setRemovePhoto(false);
        setErrors({});
        setOpen(true);
    };

    const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        setPhotoFile(file);
        setRemovePhoto(false);

        if (file) {
            setPhotoPreview(URL.createObjectURL(file));
        } else {
            setPhotoPreview(null);
        }
    };

    const removeSelectedPhoto = () => {
        setPhotoFile(null);
        setPhotoPreview(null);
        setRemovePhoto(true);
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setErrors({});
        setSaving(true);

        try {
            let res;
            const payload = new FormData();

            for (const [key, value] of Object.entries(form)) {
                payload.append(key, String(value ?? ''));
            }

            if (editingBrand) {
                payload.append('_method', 'PUT');
            }

            if (photoFile) {
                payload.append('photo', photoFile);
            }

            if (removePhoto) {
                payload.append('remove_photo', '1');
            }

            if (editingBrand) {
                res = await axios.post(
                    `/admin/brands/${editingBrand.id}`,
                    payload,
                );
            } else {
                res = await axios.post('/admin/brands', payload);
            }

            toast.success(res.data.message);
            setOpen(false);
            await getbrand(editingBrand ? page : 1, search);
        } catch (error: any) {
            setErrors(error.response?.data?.errors ?? {});
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (brand: Brand) => {
        setDeletingId(brand.id);

        try {
            const res = await axios.delete(`/admin/brands/${brand.id}`);
            toast.success(res.data.message);
            await getbrand(
                brands.length === 1 && page > 1 ? page - 1 : page,
                search,
            );
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ?? 'Failed to delete brand.',
            );
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <>
            <Head title="Brands">
                <meta name="robots" content="noindex, nofollow" />
            </Head>
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between gap-4 rounded-md border border-sidebar-border/70 p-4 dark:border-sidebar-border">
                    <Input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search brand name..."
                        className="max-w-xs"
                        aria-label="Search brands"
                    />
                    <Button variant="default" onClick={openCreate}>
                        Add New
                    </Button>
                </div>
                <div className="rounded-md border border-sidebar-border/70 p-4 dark:border-sidebar-border">
                    <Table>
                        <TableCaption>List of Brands</TableCaption>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[100px]">ID</TableHead>
                                <TableHead>Photo</TableHead>
                                <TableHead>Name</TableHead>
                                <TableHead>Description</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">
                                    Actions
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={6}
                                        className="text-center"
                                    >
                                        <div className="flex justify-center">
                                            <Spinner />
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : brands.length > 0 ? (
                                brands.map((brand) => (
                                    <TableRow key={brand?.id}>
                                        <TableCell className="font-medium">
                                            {brand?.id}
                                        </TableCell>
                                        <TableCell>
                                            {brand.photo_url ? (
                                                <img
                                                    src={brand.photo_url}
                                                    alt={brand.name}
                                                    className="h-10 w-10 rounded-md object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-muted">
                                                    <ImageIcon className="h-4 w-4 text-muted-foreground" />
                                                </div>
                                            )}
                                        </TableCell>
                                        <TableCell>{brand?.name}</TableCell>
                                        <TableCell>
                                            {brand?.description || 'N/A'}
                                        </TableCell>
                                        <TableCell>
                                            {brand?.status ? (
                                                <Badge>Active</Badge>
                                            ) : (
                                                <Badge variant="outline">
                                                    Inactive
                                                </Badge>
                                            )}
                                        </TableCell>
                                        <TableCell className="flex justify-end gap-2 text-right">
                                            <Button
                                                variant="secondary"
                                                onClick={() => openEdit(brand)}
                                            >
                                                Edit
                                            </Button>
                                            <Popover>
                                                <PopoverTrigger asChild>
                                                    <Button
                                                        variant="destructive"
                                                        disabled={
                                                            deletingId ===
                                                            brand.id
                                                        }
                                                    >
                                                        Delete
                                                    </Button>
                                                </PopoverTrigger>
                                                <PopoverContent
                                                    align="end"
                                                    className="w-64"
                                                >
                                                    <PopoverHeader>
                                                        <PopoverTitle>
                                                            Delete brand?
                                                        </PopoverTitle>
                                                        <PopoverDescription>
                                                            {brand.name} will be
                                                            permanently removed.
                                                        </PopoverDescription>
                                                    </PopoverHeader>
                                                    <div className="mt-4 flex justify-end gap-2">
                                                        <PopoverClose asChild>
                                                            <Button
                                                                variant="secondary"
                                                                size="sm"
                                                            >
                                                                Cancel
                                                            </Button>
                                                        </PopoverClose>
                                                        <PopoverClose asChild>
                                                            <Button
                                                                variant="destructive"
                                                                size="sm"
                                                                disabled={
                                                                    deletingId ===
                                                                    brand.id
                                                                }
                                                                onClick={() =>
                                                                    handleDelete(
                                                                        brand,
                                                                    )
                                                                }
                                                            >
                                                                Yes
                                                            </Button>
                                                        </PopoverClose>
                                                    </div>
                                                </PopoverContent>
                                            </Popover>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell
                                        colSpan={6}
                                        className="text-center"
                                    >
                                        No Brands Found
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>

                    <div className="mt-4 flex items-center justify-between">
                        <p className="text-sm text-muted-foreground">
                            Page {page} of {lastPage} · {total} brands
                        </p>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                disabled={page <= 1 || loading}
                                onClick={() => getbrand(page - 1, search)}
                            >
                                Previous
                            </Button>
                            <Button
                                variant="outline"
                                disabled={page >= lastPage || loading}
                                onClick={() => getbrand(page + 1, search)}
                            >
                                Next
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="max-h-[90vh] [scrollbar-width:none] overflow-y-auto [-ms-overflow-style:none] sm:max-w-xl [&::-webkit-scrollbar]:hidden">
                    <DialogHeader>
                        <DialogTitle>
                            {editingBrand ? 'Edit Brand' : 'Add Brand'}
                        </DialogTitle>
                        <DialogDescription>
                            {editingBrand
                                ? "Update the brand's details below."
                                : 'Fill in the details to create a new brand.'}
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Brand Name</Label>
                            <Input
                                id="name"
                                value={form.name}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        name: e.target.value,
                                    })
                                }
                                placeholder="Enter brand name"
                            />
                            <InputError message={errors.name?.[0]} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="photo">Brand Photo</Label>
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                                {photoPreview ? (
                                    <img
                                        src={photoPreview}
                                        alt="Brand preview"
                                        className="h-24 w-24 rounded-md border object-cover"
                                    />
                                ) : (
                                    <div className="flex h-24 w-24 items-center justify-center rounded-md border bg-muted">
                                        <ImageIcon className="h-6 w-6 text-muted-foreground" />
                                    </div>
                                )}
                                <div className="flex-1 space-y-2">
                                    <Input
                                        id="photo"
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={handlePhotoChange}
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        JPG, PNG or WebP, up to 2 MB.
                                    </p>
                                    {photoPreview && (
                                        <Button
                                            type="button"
                                            variant="secondary"
                                            size="sm"
                                            onClick={removeSelectedPhoto}
                                        >
                                            Remove photo
                                        </Button>
                                    )}
                                </div>
                            </div>
                            <InputError message={errors.photo?.[0]} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">
                                Brand Description
                            </Label>
                            <Textarea
                                id="description"
                                rows={3}
                                value={form.description}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        description: e.target.value,
                                    })
                                }
                                placeholder="Enter brand description"
                            />
                            <InputError message={errors.description?.[0]} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="status">Status</Label>
                            <Select
                                value={form.status}
                                onValueChange={(value) =>
                                    setForm({ ...form, status: value })
                                }
                            >
                                <SelectTrigger id="status" className="w-full">
                                    <SelectValue placeholder="Select brand status" />
                                </SelectTrigger>
                                <SelectContent>
                                    {statuses.map((status) => (
                                        <SelectItem
                                            key={status.value}
                                            value={status.value}
                                        >
                                            {status.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <InputError message={errors.status?.[0]} />
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => setOpen(false)}
                                disabled={saving}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={saving}>
                                {editingBrand ? 'Update Brand' : 'Create Brand'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}

Index.layout = {
    breadcrumbs: [
        {
            title: 'List of Brands',
            href: '/admin/brands',
        },
    ],
};
