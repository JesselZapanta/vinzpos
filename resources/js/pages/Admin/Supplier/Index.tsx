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
import { Supplier } from "@/types/types";

const emptyForm = {
    name: "",
    contact_first_name: "",
    contact_last_name: "",
    phone: "",
    email: "",
    address_line1: "",
    address_line2: "",
    city: "",
    province: "",
    postal_code: "",
    country: "Philippines",
    notes: "",
    status: "1",
};

const statuses = [
    { value: "1", label: "Active" },
    { value: "0", label: "Inactive" },
];

export default function Index() {
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);

    const [open, setOpen] = useState(false);
    const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
    const [form, setForm] = useState(emptyForm);
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState<number | null>(null);

    const getsupplier = async (pageNumber = 1, term = search) => {
        setLoading(true);

        try {
            const res = await axios.get("/admin/suppliers/getdata", {
                params: { page: pageNumber, search: term || undefined },
            });
            setSuppliers(res.data.suppliers.data);
            setPage(res.data.suppliers.current_page);
            setLastPage(res.data.suppliers.last_page);
            setTotal(res.data.suppliers.total);
        } catch (error) {
            console.error("Error fetching suppliers:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timeout = setTimeout(() => getsupplier(1, search), 300);

        return () => clearTimeout(timeout);
    }, [search]);

    const openCreate = () => {
        setEditingSupplier(null);
        setForm(emptyForm);
        setErrors({});
        setOpen(true);
    };

    const openEdit = (supplier: Supplier) => {
        setEditingSupplier(supplier);
        setForm({
            name: supplier.name ?? "",
            contact_first_name: supplier.contact_first_name ?? "",
            contact_last_name: supplier.contact_last_name ?? "",
            phone: supplier.phone ?? "",
            email: supplier.email ?? "",
            address_line1: supplier.address_line1 ?? "",
            address_line2: supplier.address_line2 ?? "",
            city: supplier.city ?? "",
            province: supplier.province ?? "",
            postal_code: supplier.postal_code ?? "",
            country: supplier.country ?? "Philippines",
            notes: supplier.notes ?? "",
            status: supplier.status ? "1" : "0",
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

            if (editingSupplier) {
                res = await axios.put(
                    `/admin/suppliers/${editingSupplier.id}`,
                    form,
                );
            } else {
                res = await axios.post("/admin/suppliers", form);
            }

            toast.success(res.data.message);
            setOpen(false);
            await getsupplier(editingSupplier ? page : 1, search);
        } catch (error: any) {
            setErrors(error.response?.data?.errors ?? {});
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (supplier: Supplier) => {
        setDeletingId(supplier.id);

        try {
            const res = await axios.delete(`/admin/suppliers/${supplier.id}`);
            toast.success(res.data.message);
            await getsupplier(
                suppliers.length === 1 && page > 1 ? page - 1 : page,
                search,
            );
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ?? "Failed to delete supplier.",
            );
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <>
            <Head title="Suppliers">
                <meta name="robots" content="noindex, nofollow" />
            </Head>
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="p-4 rounded-md border border-sidebar-border/70 dark:border-sidebar-border flex items-center justify-between gap-4">
                    <Input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search supplier name..."
                        className="max-w-xs"
                        aria-label="Search suppliers"
                    />
                    <Button variant="default" onClick={openCreate}>
                        Add New
                    </Button>
                </div>
                <div className="p-4 rounded-md border border-sidebar-border/70 dark:border-sidebar-border">
                    <Table>
                        <TableCaption>List of Suppliers</TableCaption>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[100px]">ID</TableHead>
                                <TableHead>Name</TableHead>
                                <TableHead>Contact</TableHead>
                                <TableHead>Phone</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>Address</TableHead>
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
                                        colSpan={8}
                                        className="text-center"
                                    >
                                        <div className="flex justify-center">
                                            <Spinner />
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : suppliers.length > 0 ? (
                                suppliers.map((supplier) => (
                                    <TableRow key={supplier?.id}>
                                        <TableCell className="font-medium">
                                            {supplier?.id}
                                        </TableCell>
                                        <TableCell>{supplier?.name}</TableCell>
                                        <TableCell>
                                            {[
                                                supplier.contact_first_name,
                                                supplier.contact_last_name,
                                            ]
                                                .filter(Boolean)
                                                .join(" ") || "N/A"}
                                        </TableCell>
                                        <TableCell>
                                            {supplier?.phone || "N/A"}
                                        </TableCell>
                                        <TableCell>
                                            {supplier?.email || "N/A"}
                                        </TableCell>
                                        <TableCell>
                                            {[
                                                supplier.address_line1,
                                                supplier.city,
                                                supplier.province,
                                            ]
                                                .filter(Boolean)
                                                .join(", ") || "N/A"}
                                        </TableCell>
                                        <TableCell>
                                            {supplier?.status ? (
                                                <Badge>Active</Badge>
                                            ) : (
                                                <Badge variant="outline">
                                                    Inactive
                                                </Badge>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-right gap-2 flex justify-end">
                                            <Button
                                                variant="secondary"
                                                onClick={() =>
                                                    openEdit(supplier)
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
                                                            supplier.id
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
                                                            Delete supplier?
                                                        </PopoverTitle>
                                                        <PopoverDescription>
                                                            {supplier.name} will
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
                                                                    supplier.id
                                                                }
                                                                onClick={() =>
                                                                    handleDelete(
                                                                        supplier,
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
                                        colSpan={8}
                                        className="text-center"
                                    >
                                        No Suppliers Found
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>

                    <div className="mt-4 flex items-center justify-between">
                        <p className="text-sm text-muted-foreground">
                            Page {page} of {lastPage} · {total} suppliers
                        </p>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                disabled={page <= 1 || loading}
                                onClick={() => getsupplier(page - 1, search)}
                            >
                                Previous
                            </Button>
                            <Button
                                variant="outline"
                                disabled={page >= lastPage || loading}
                                onClick={() => getsupplier(page + 1, search)}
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
                            {editingSupplier ? "Edit Supplier" : "Add Supplier"}
                        </DialogTitle>
                        <DialogDescription>
                            {editingSupplier
                                ? "Update the supplier's details below."
                                : "Fill in the details to create a new supplier."}
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3">
                            <div className="space-y-2 sm:col-span-2">
                                <Label htmlFor="name">Supplier Name</Label>
                                <Input
                                    id="name"
                                    value={form.name}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            name: e.target.value,
                                        })
                                    }
                                    placeholder="Enter supplier name"
                                    required
                                />
                                <InputError message={errors.name?.[0]} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="contact_first_name">
                                    Contact First Name
                                </Label>
                                <Input
                                    id="contact_first_name"
                                    value={form.contact_first_name}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            contact_first_name: e.target.value,
                                        })
                                    }
                                    placeholder="First name"
                                />
                                <InputError
                                    message={errors.contact_first_name?.[0]}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="contact_last_name">
                                    Contact Last Name
                                </Label>
                                <Input
                                    id="contact_last_name"
                                    value={form.contact_last_name}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            contact_last_name: e.target.value,
                                        })
                                    }
                                    placeholder="Last name"
                                />
                                <InputError
                                    message={errors.contact_last_name?.[0]}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="phone">Phone</Label>
                                <Input
                                    id="phone"
                                    value={form.phone}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            phone: e.target.value,
                                        })
                                    }
                                    placeholder="Phone number"
                                />
                                <InputError message={errors.phone?.[0]} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={form.email}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            email: e.target.value,
                                        })
                                    }
                                    placeholder="supplier@example.com"
                                />
                                <InputError message={errors.email?.[0]} />
                            </div>

                            <div className="space-y-2 sm:col-span-2">
                                <Label htmlFor="address_line1">Address Line 1</Label>
                                <Input
                                    id="address_line1"
                                    value={form.address_line1}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            address_line1: e.target.value,
                                        })
                                    }
                                    placeholder="Street address"
                                />
                                <InputError
                                    message={errors.address_line1?.[0]}
                                />
                            </div>

                            <div className="space-y-2 sm:col-span-2">
                                <Label htmlFor="address_line2">Address Line 2</Label>
                                <Input
                                    id="address_line2"
                                    value={form.address_line2}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            address_line2: e.target.value,
                                        })
                                    }
                                    placeholder="Building, unit, etc."
                                />
                                <InputError
                                    message={errors.address_line2?.[0]}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="city">City</Label>
                                <Input
                                    id="city"
                                    value={form.city}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            city: e.target.value,
                                        })
                                    }
                                    placeholder="City"
                                />
                                <InputError message={errors.city?.[0]} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="province">Province</Label>
                                <Input
                                    id="province"
                                    value={form.province}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            province: e.target.value,
                                        })
                                    }
                                    placeholder="Province"
                                />
                                <InputError message={errors.province?.[0]} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="postal_code">Postal Code</Label>
                                <Input
                                    id="postal_code"
                                    value={form.postal_code}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            postal_code: e.target.value,
                                        })
                                    }
                                    placeholder="Postal code"
                                />
                                <InputError message={errors.postal_code?.[0]} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="country">Country</Label>
                                <Input
                                    id="country"
                                    value={form.country}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            country: e.target.value,
                                        })
                                    }
                                    placeholder="Country"
                                />
                                <InputError message={errors.country?.[0]} />
                            </div>

                            <div className="space-y-2 sm:col-span-2">
                                <Label htmlFor="notes">Notes</Label>
                                <Textarea
                                    id="notes"
                                    rows={3}
                                    value={form.notes}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            notes: e.target.value,
                                        })
                                    }
                                    placeholder="Additional notes"
                                />
                                <InputError message={errors.notes?.[0]} />
                            </div>

                            <div className="space-y-2 sm:col-span-2">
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
                                        <SelectValue placeholder="Select supplier status" />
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
                                {editingSupplier
                                    ? "Update Supplier"
                                    : "Create Supplier"}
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
            title: "List of Suppliers",
            href: "/admin/suppliers",
        },
    ],
};
