import { Head } from "@inertiajs/react";
import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import InputError from "@/components/input-error";
import { Spinner } from "@/components/ui/spinner";
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

import {
    Popover,
    PopoverClose,
    PopoverContent,
    PopoverDescription,
    PopoverHeader,
    PopoverTitle,
    PopoverTrigger,
} from "@/components/ui/popover";

import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Brand } from "@/types/types";

const emptyForm = {
    name: "",
    description: "",
    status: "1",
};

const statuses = [
    { value: "1", label: "Active" },
    { value: "0", label: "Inactive" },
];

export default function Index() {
    const [brands, setBrands] = useState<Brand[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);

    const [open, setOpen] = useState(false);
    const [editingBrand, setEditingBrand] = useState<Brand | null>(
        null,
    );
    const [form, setForm] = useState(emptyForm);
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState<number | null>(null);

    const getbrand = async (pageNumber = 1, term = search) => {
        setLoading(true);

        try {
            const res = await axios.get("/admin/brands/getdata", {
                params: { page: pageNumber, search: term || undefined },
            });
            setBrands(res.data.brands.data);
            setPage(res.data.brands.current_page);
            setLastPage(res.data.brands.last_page);
            setTotal(res.data.brands.total);
        } catch (error) {
            console.error("Error fetching brands:", error);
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
        setErrors({});
        setOpen(true);
    };

    const openEdit = (brand: Brand) => {
        setEditingBrand(brand);
        setForm({
            name: brand.name ?? "",
            description: brand.description ?? "",
            status: brand.status ? "1" : "0",
        });
        setErrors({});
        setOpen(true);
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setErrors({});
        setSaving(true);

        try {
            let res;

            if (editingBrand) {
                res = await axios.put(
                    `/admin/brands/${editingBrand.id}`,
                    form,
                );
            } else {
                res = await axios.post("/admin/brands", form);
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
                error.response?.data?.message ?? "Failed to delete brand.",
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
                <div className="p-4 rounded-md border border-sidebar-border/70 dark:border-sidebar-border flex items-center justify-between gap-4">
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
                <div className="p-4 rounded-md border border-sidebar-border/70 dark:border-sidebar-border">
                    <Table>
                        <TableCaption>List of Brands</TableCaption>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[100px]">ID</TableHead>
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
                                        colSpan={5}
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
                                            {brand?.name}
                                        </TableCell>
                                        <TableCell>
                                            {brand?.description || "N/A"}
                                        </TableCell>
                                        <TableCell>
                                            {brand?.status ? <Badge>Active</Badge> : <Badge variant="outline" >Inactive</Badge>}
                                        </TableCell>
                                        <TableCell className="text-right gap-2 flex justify-end">
                                            <Button
                                                variant="secondary"
                                                onClick={() =>
                                                    openEdit(brand)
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
                                                            {
                                                                brand.name
                                                            }{" "}
                                                            will be permanently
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
                                        colSpan={5}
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
                <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                    <DialogHeader>
                        <DialogTitle>
                            {editingBrand ? "Edit Brand" : "Add Brand"}
                        </DialogTitle>
                        <DialogDescription>
                            {editingBrand
                                ? "Update the brand's details below."
                                : "Fill in the details to create a new brand."}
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
                            <Label htmlFor="description">Brand Description</Label>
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
                                {editingBrand
                                    ? "Update Brand"
                                    : "Create Brand"}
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
            title: "List of Brands",
            href: "/admin/brands",
        },
    ],
};
