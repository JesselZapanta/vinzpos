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
} from "@/components/ui/popover"

import { Role, User } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";


const emptyForm = {
    first_name: "",
    middle_name: "",
    last_name: "",
    suffix: "",
    role_id: "",
    email: "",
    password: "",
    password_confirmation: "",
};

export default function Index() {
    const [users, setUsers] = useState<User[]>([]);
    const [roles, setRoles] = useState<Role[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);

    const [open, setOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [form, setForm] = useState(emptyForm);
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState<number | null>(null);

    const getuser = async (pageNumber = 1, term = search) => {
        setLoading(true);

        try {
            const res = await axios.get("/admin/users/getdata", {
                params: { page: pageNumber, search: term || undefined },
            });
            setRoles(res.data.roles);
            setUsers(res.data.users.data);
            setPage(res.data.users.current_page);
            setLastPage(res.data.users.last_page);
            setTotal(res.data.users.total);
        } catch (error) {
            console.error("Error fetching users:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timeout = setTimeout(() => getuser(1, search), 300);

        return () => clearTimeout(timeout);
    }, [search]);

    const openCreate = () => {
        setEditingUser(null);
        setForm(emptyForm);
        setErrors({});
        setOpen(true);
    };

    const openEdit = (user: User) => {
        setEditingUser(user);
        setForm({
            first_name: user.first_name ?? "",
            middle_name: user.middle_name ?? "",
            last_name: user.last_name ?? "",
            suffix: user.suffix ?? "",
            role_id: String(user.role_id ?? ""),
            email: user.email,
            password: "",
            password_confirmation: "",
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

            if (editingUser) {
                res = await axios.put(`/admin/users/${editingUser.id}`, form);
            } else {
                res = await axios.post("/admin/users", form);
            }

            toast.success(res.data.message);
            setOpen(false);
            await getuser(editingUser ? page : 1, search);
        } catch (error: any) {
            setErrors(error.response?.data?.errors ?? {});
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (user: User) => {
        setDeletingId(user.id);

        try {
            const res = await axios.delete(`/admin/users/${user.id}`);
            toast.success(res.data.message);
            await getuser(
                users.length === 1 && page > 1 ? page - 1 : page,
                search,
            );
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ?? "Failed to delete user.",
            );
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <>
            <Head title="Users">
                <meta name="robots" content="noindex, nofollow" />
            </Head>
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="p-4 rounded-md border border-sidebar-border/70 dark:border-sidebar-border flex items-center justify-between gap-4">
                    <Input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search name or email..."
                        className="max-w-xs"
                        aria-label="Search users"
                    />
                    <Button variant="default" onClick={openCreate}>
                        Add New
                    </Button>
                </div>
                <div className="p-4 rounded-md border border-sidebar-border/70 dark:border-sidebar-border">
                    <Table>
                        <TableCaption>List of Users</TableCaption>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[100px]">ID</TableHead>
                                <TableHead>Firstname</TableHead>
                                <TableHead>Lastname</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>Role</TableHead>
                                <TableHead className="text-right">
                                    Actions
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center">
                                        <div className="flex justify-center">
                                            <Spinner />
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : users.length > 0 ? (
                                users.map((user) => (
                                    <TableRow key={user?.id}>
                                        <TableCell className="font-medium">
                                            {user?.id}
                                        </TableCell>
                                        <TableCell>{user?.first_name}</TableCell>
                                        <TableCell>{user?.last_name}</TableCell>
                                        <TableCell>{user?.email}</TableCell>
                                        <TableCell>
                                            {user?.role_id === 1 ? <Badge variant="default">Admin</Badge> : <Badge variant="secondary">User</Badge>}
                                        </TableCell>
                                        <TableCell className="text-right gap-2 flex justify-end">
                                            <Button
                                                variant="secondary"
                                                onClick={() => openEdit(user)}
                                            >
                                                Edit
                                            </Button>
                                            <Popover>
                                                <PopoverTrigger asChild>
                                                    <Button
                                                        variant="destructive"
                                                        disabled={
                                                            deletingId ===
                                                            user.id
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
                                                            Delete user?
                                                        </PopoverTitle>
                                                        <PopoverDescription>
                                                            {user.first_name} will be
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
                                                                    user.id
                                                                }
                                                                onClick={() =>
                                                                    handleDelete(
                                                                        user,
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
                                    <TableCell colSpan={6} className="text-center">
                                        No Users Found
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>

                    <div className="mt-4 flex items-center justify-between">
                        <p className="text-sm text-muted-foreground">
                            Page {page} of {lastPage} · {total} users
                        </p>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                disabled={page <= 1 || loading}
                                onClick={() => getuser(page - 1, search)}
                            >
                                Previous
                            </Button>
                            <Button
                                variant="outline"
                                disabled={page >= lastPage || loading}
                                onClick={() => getuser(page + 1, search)}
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
                            {editingUser ? "Edit User" : "Add User"}
                        </DialogTitle>
                        <DialogDescription>
                            {editingUser
                                ? "Update the user's details below."
                                : "Fill in the details to create a new user."}
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3">
                        <div className="space-y-2">
                            <Label htmlFor="first_name">First Name</Label>
                            <Input
                                id="first_name"
                                value={form.first_name}
                                onChange={(e) =>
                                    setForm({ ...form, first_name: e.target.value })
                                }
                                placeholder="Enter first name"
                            />
                            <InputError message={errors.first_name?.[0]} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="middle_name">Middle Name</Label>
                            <Input
                                id="middle_name"
                                value={form.middle_name}
                                onChange={(e) =>
                                    setForm({ ...form, middle_name: e.target.value })
                                }
                                placeholder="Enter middle name"
                            />
                            <InputError message={errors.middle_name?.[0]} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="last_name">Last Name</Label>
                            <Input
                                id="last_name"
                                value={form.last_name}
                                onChange={(e) =>
                                    setForm({ ...form, last_name: e.target.value })
                                }
                                placeholder="Enter last name"
                            />
                            <InputError message={errors.last_name?.[0]} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="suffix">Suffix</Label>
                            <Input
                                id="suffix"
                                value={form.suffix}
                                onChange={(e) =>
                                    setForm({ ...form, suffix: e.target.value })
                                }
                                placeholder="Enter suffix (e.g., Jr., Sr., III, N/A)"
                            />
                            <InputError message={errors.suffix?.[0]} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="role_id">Role</Label>
                            <Select
                                value={form.role_id}
                                onValueChange={(value) =>
                                    setForm({ ...form, role_id: value })
                                }
                            >
                                <SelectTrigger id="role_id" className="w-full">
                                    <SelectValue placeholder="Select a role" />
                                </SelectTrigger>
                                <SelectContent>
                                    {roles.map((role) => (
                                        <SelectItem
                                            key={role.id}
                                            value={String(role.id)}
                                        >
                                            {role.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <InputError message={errors.role_id?.[0]} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="email">Email Address</Label>
                            <Input
                                id="email"
                                type="email"
                                value={form.email}
                                onChange={(e) =>
                                    setForm({ ...form, email: e.target.value })
                                }
                                placeholder="Enter your email"
                            />
                            <InputError message={errors.email?.[0]} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password">
                                {editingUser
                                    ? "New Password (leave blank to keep current)"
                                    : "Password"}
                            </Label>
                            <Input
                                id="password"
                                type="password"
                                value={form.password}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        password: e.target.value,
                                    })
                                }
                                placeholder={
                                    editingUser
                                        ? "Leave blank to keep current password"
                                        : "Enter your password"
                                }
                            />
                            <InputError message={errors.password?.[0]} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password_confirmation">
                                Confirm Password
                            </Label>
                            <Input
                                id="password_confirmation"
                                type="password"
                                value={form.password_confirmation}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        password_confirmation: e.target.value,
                                    })
                                }
                                placeholder="Confirm your password"
                            />
                            <InputError
                                message={errors.password_confirmation?.[0]}
                            />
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
                                {editingUser ? "Update User" : "Create User"}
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
            title: "List of Users",
            href: "/admin/users",
        },
    ],
};
