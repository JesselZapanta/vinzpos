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
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Brand, Category, Product } from '@/types/types';
import { units } from '@/lib/units';
import { formatMoney } from '@/lib/format-money';

const emptyForm = {
    name: '',
    category_id: '',
    brand_id: '',
    description: '',
    unit: 'pc',
    cost_price: '',
    selling_price: '',
    reorder_level: '0',
    status: '1',
    reprice_batches: true,
};

const statuses = [
    { value: '1', label: 'Active' },
    { value: '0', label: 'Inactive' },
];

type OpenBatch = {
    batch_id: number;
    remaining: number;
    unit_cost: number;
    unit_price: number;
    occurred_at: string;
};

export default function Index() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);

    const [open, setOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [form, setForm] = useState(emptyForm);
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [batches, setBatches] = useState<OpenBatch[]>([]);
    const [photoFile, setPhotoFile] = useState<File | null>(null);
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);
    const [removePhoto, setRemovePhoto] = useState(false);

    const [categories, setCategories] = useState<Category[]>([]);
    const [brands, setBrands] = useState<Brand[]>([]);

    const getproduct = async (pageNumber = 1, term = search) => {
        setLoading(true);

        try {
            const res = await axios.get('/admin/products/getdata', {
                params: { page: pageNumber, search: term || undefined },
            });
            setProducts(res.data.products.data);
            setPage(res.data.products.current_page);
            setLastPage(res.data.products.last_page);
            setTotal(res.data.products.total);
            setCategories(res.data.categories);
            setBrands(res.data.brands);
        } catch (error) {
            console.error('Error fetching products:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timeout = setTimeout(() => getproduct(1, search), 300);

        return () => clearTimeout(timeout);
    }, [search]);

    const openCreate = () => {
        setEditingProduct(null);
        setForm(emptyForm);
        setBatches([]);
        setPhotoFile(null);
        setPhotoPreview(null);
        setRemovePhoto(false);
        setErrors({});
        setOpen(true);
    };

    const openEdit = async (product: Product) => {
        setEditingProduct(product);
        setForm({
            name: product.name ?? '',
            category_id: String(product.category_id ?? ''),
            brand_id: product.brand_id ? String(product.brand_id) : '',
            description: product.description ?? '',
            unit: product.unit ?? 'pc',
            cost_price: String(product.cost_price ?? ''),
            selling_price: String(product.selling_price ?? ''),
            reorder_level: String(product.reorder_level ?? '0'),
            status: product.status ? '1' : '0',
            reprice_batches: true,
        });
        setErrors({});
        setBatches([]);
        setPhotoFile(null);
        setPhotoPreview(product.photo_url ?? null);
        setRemovePhoto(false);
        setOpen(true);

        try {
            const res = await axios.get(
                `/admin/products/${product.id}/batches`,
            );
            setBatches(res.data.batches);
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ??
                    'Failed to load product batches.',
            );
        }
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
                if (key === 'reprice_batches') {
                    payload.append(key, value ? '1' : '0');
                } else {
                    payload.append(key, String(value ?? ''));
                }
            }

            if (editingProduct) {
                payload.append('_method', 'PUT');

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

            if (removePhoto) {
                payload.append('remove_photo', '1');
            }

            if (editingProduct) {
                res = await axios.post(
                    `/admin/products/${editingProduct.id}`,
                    payload,
                );
            } else {
                res = await axios.post('/admin/products', payload);
            }

            toast.success(res.data.message);
            setOpen(false);
            await getproduct(editingProduct ? page : 1, search);
        } catch (error: any) {
            setErrors(error.response?.data?.errors ?? {});
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (product: Product) => {
        setDeletingId(product.id);

        try {
            const res = await axios.delete(`/admin/products/${product.id}`);
            toast.success(res.data.message);
            await getproduct(
                products.length === 1 && page > 1 ? page - 1 : page,
                search,
            );
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ?? 'Failed to delete product.',
            );
        } finally {
            setDeletingId(null);
        }
    };

    const categoryName = (id: number) =>
        categories.find((category) => category.id === id)?.name ?? 'N/A';

    const brandName = (id: number | null) =>
        id ? (brands.find((brand) => brand.id === id)?.name ?? 'N/A') : 'N/A';

    return (
        <>
            <Head title="Products">
                <meta name="robots" content="noindex, nofollow" />
            </Head>
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between gap-4 rounded-md border border-sidebar-border/70 p-4 dark:border-sidebar-border">
                    <Input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search product name..."
                        className="max-w-xs"
                        aria-label="Search products"
                    />
                    <Button variant="default" onClick={openCreate}>
                        Add New
                    </Button>
                </div>
                <div className="rounded-md border border-sidebar-border/70 p-4 dark:border-sidebar-border">
                    <Table>
                        <TableCaption>List of Products</TableCaption>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[100px]">ID</TableHead>
                                <TableHead>Photo</TableHead>
                                <TableHead>SKU</TableHead>
                                <TableHead>Name</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead>Brand</TableHead>
                                <TableHead>Cost</TableHead>
                                <TableHead>Price</TableHead>
                                <TableHead>Stock</TableHead>
                                <TableHead>Reorder Level</TableHead>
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
                                        colSpan={12}
                                        className="text-center"
                                    >
                                        <div className="flex justify-center">
                                            <Spinner />
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : products.length > 0 ? (
                                products.map((product) => (
                                    <TableRow key={product?.id}>
                                        <TableCell className="font-medium">
                                            {product?.id}
                                        </TableCell>
                                        <TableCell>
                                            {product.photo_url ? (
                                                <img
                                                    src={product.photo_url}
                                                    alt={product.name}
                                                    className="h-10 w-10 rounded-md object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-muted">
                                                    <ImageIcon className="h-4 w-4 text-muted-foreground" />
                                                </div>
                                            )}
                                        </TableCell>
                                        <TableCell>{product?.sku}</TableCell>
                                        <TableCell>{product?.name}</TableCell>
                                        <TableCell>
                                            {categoryName(product.category_id)}
                                        </TableCell>
                                        <TableCell>
                                            {brandName(product.brand_id)}
                                        </TableCell>
                                        <TableCell>
                                            ₱{formatMoney(product.cost_price)}
                                        </TableCell>
                                        <TableCell>
                                            ₱
                                            {formatMoney(product.selling_price)}
                                        </TableCell>
                                        <TableCell>
                                            {product.on_hand ?? 0}
                                        </TableCell>
                                        <TableCell>
                                            {product?.reorder_level}
                                        </TableCell>
                                        <TableCell>
                                            {product?.status ? (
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
                                                onClick={() =>
                                                    openEdit(product)
                                                }
                                            >
                                                Edit
                                            </Button>
                                            <Popover>
                                                <PopoverTrigger asChild>
                                                    <Button
                                                        variant="destructive"
                                                        disabled={
                                                            deletingId ===
                                                            product.id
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
                                                            Delete product?
                                                        </PopoverTitle>
                                                        <PopoverDescription>
                                                            {product.name} will
                                                            be permanently
                                                            removed.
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
                                                                    product.id
                                                                }
                                                                onClick={() =>
                                                                    handleDelete(
                                                                        product,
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
                                        colSpan={12}
                                        className="text-center"
                                    >
                                        No Products Found
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>

                    <div className="mt-4 flex items-center justify-between">
                        <p className="text-sm text-muted-foreground">
                            Page {page} of {lastPage} · {total} products
                        </p>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                disabled={page <= 1 || loading}
                                onClick={() => getproduct(page - 1, search)}
                            >
                                Previous
                            </Button>
                            <Button
                                variant="outline"
                                disabled={page >= lastPage || loading}
                                onClick={() => getproduct(page + 1, search)}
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
                            {editingProduct ? 'Edit Product' : 'Add Product'}
                        </DialogTitle>
                        <DialogDescription>
                            {editingProduct
                                ? "Update the product's details below."
                                : 'Fill in the details to create a new product.'}
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
                            <div className="space-y-2 sm:col-span-2">
                                <Label htmlFor="name">Product Name</Label>
                                <Input
                                    id="name"
                                    className="w-full"
                                    value={form.name}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            name: e.target.value,
                                        })
                                    }
                                    placeholder="Enter product name"
                                />
                                <InputError message={errors.name?.[0]} />
                            </div>

                            <div className="space-y-2 sm:col-span-2">
                                <Label htmlFor="photo">Product Photo</Label>
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                                    {photoPreview ? (
                                        <img
                                            src={photoPreview}
                                            alt="Product preview"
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
                                <Label htmlFor="unit">Unit</Label>
                                <Select
                                    value={form.unit}
                                    onValueChange={(value) =>
                                        setForm({ ...form, unit: value })
                                    }
                                >
                                    <SelectTrigger id="unit" className="w-full">
                                        <SelectValue placeholder="Select product unit" />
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

                            <div className="space-y-2">
                                <Label htmlFor="category_id">Category</Label>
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
                                        className="w-full"
                                    >
                                        <SelectValue placeholder="Select a category" />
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

                            <div className="space-y-2">
                                <Label htmlFor="brand_id">
                                    Brand (optional)
                                </Label>
                                <Select
                                    value={form.brand_id}
                                    onValueChange={(value) =>
                                        setForm({
                                            ...form,
                                            brand_id: value,
                                        })
                                    }
                                >
                                    <SelectTrigger
                                        id="brand_id"
                                        className="w-full"
                                    >
                                        <SelectValue placeholder="Select a brand" />
                                    </SelectTrigger>
                                    <SelectContent>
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

                            <div className="space-y-2">
                                <Label htmlFor="cost_price">Cost Price</Label>
                                <Input
                                    id="cost_price"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={form.cost_price}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            cost_price: e.target.value,
                                        })
                                    }
                                    placeholder="0.00"
                                />
                                <InputError message={errors.cost_price?.[0]} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="selling_price">
                                    Selling Price
                                </Label>
                                <Input
                                    id="selling_price"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={form.selling_price}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            selling_price: e.target.value,
                                        })
                                    }
                                    placeholder="0.00"
                                />
                                <InputError
                                    message={errors.selling_price?.[0]}
                                />
                            </div>

                            {editingProduct && (
                                <div className="space-y-2 sm:col-span-2">
                                    <div className="flex items-start gap-2">
                                        <Checkbox
                                            id="reprice_batches"
                                            checked={form.reprice_batches}
                                            onCheckedChange={(checked) =>
                                                setForm({
                                                    ...form,
                                                    reprice_batches:
                                                        checked === true,
                                                })
                                            }
                                        />
                                        <div>
                                            <Label htmlFor="reprice_batches">
                                                Update unsold stock price
                                            </Label>
                                            <p className="text-xs text-muted-foreground">
                                                Applies the new selling price to
                                                batches that still have stock
                                                left.
                                            </p>
                                        </div>
                                    </div>
                                    <InputError
                                        message={errors.reprice_batches?.[0]}
                                    />
                                </div>
                            )}

                            {editingProduct && batches.length > 0 && (
                                <div className="space-y-2 sm:col-span-2">
                                    <Label>Open batch prices</Label>
                                    <p className="text-xs text-muted-foreground">
                                        Set the price for each batch that still
                                        has stock. Uncheck the option above to
                                        edit them individually.
                                    </p>
                                    <div className="space-y-2">
                                        {batches.map((batch) => (
                                            <div
                                                key={batch.batch_id}
                                                className="grid grid-cols-1 gap-2 rounded-md border p-3 sm:grid-cols-[1fr_140px] sm:items-center"
                                            >
                                                <div>
                                                    <p className="text-sm font-medium">
                                                        {batch.remaining}{' '}
                                                        remaining
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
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
                                                    onChange={(e) =>
                                                        setBatches((current) =>
                                                            current.map(
                                                                (row) =>
                                                                    row.batch_id ===
                                                                    batch.batch_id
                                                                        ? {
                                                                              ...row,
                                                                              unit_price:
                                                                                  Number(
                                                                                      e
                                                                                          .target
                                                                                          .value,
                                                                                  ),
                                                                          }
                                                                        : row,
                                                            ),
                                                        )
                                                    }
                                                />
                                            </div>
                                        ))}
                                    </div>
                                    <InputError
                                        message={errors['batch_prices']?.[0]}
                                    />
                                </div>
                            )}

                            <div className="space-y-2">
                                <Label htmlFor="reorder_level">
                                    Reorder Level
                                </Label>
                                <Input
                                    id="reorder_level"
                                    type="number"
                                    min="0"
                                    value={form.reorder_level}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            reorder_level: e.target.value,
                                        })
                                    }
                                    placeholder="0"
                                />
                                <InputError
                                    message={errors.reorder_level?.[0]}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="status">Status</Label>
                                <Select
                                    value={form.status}
                                    onValueChange={(value) =>
                                        setForm({ ...form, status: value })
                                    }
                                >
                                    <SelectTrigger
                                        id="status"
                                        className="w-full"
                                    >
                                        <SelectValue placeholder="Select product status" />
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

                            <div className="space-y-2 sm:col-span-2">
                                <Label htmlFor="description">Description</Label>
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
                                    placeholder="Enter product description"
                                />
                                <InputError message={errors.description?.[0]} />
                            </div>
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
                                {editingProduct
                                    ? 'Update Product'
                                    : 'Create Product'}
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
            title: 'List of Products',
            href: '/admin/products',
        },
    ],
};
