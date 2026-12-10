import axios from 'axios';
import { UserCog, UserPlus } from 'lucide-react';
import type { FormEvent } from 'react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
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
import { cn } from '@/lib/utils';
import type { Role, User } from '@/types';

const emptyForm = {
    first_name: '',
    middle_name: '',
    last_name: '',
    suffix: '',
    role_id: '',
    email: '',
    password: '',
    password_confirmation: '',
    status: true,
};

type UserForm = typeof emptyForm;

const fieldClassName =
    'h-10 rounded-lg border-black/10 bg-[#F7F8F4] text-sm shadow-none dark:border-white/10 dark:bg-white/5';

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    editingUser: User | null;
    roles: Role[];
    onSaved: () => void;
};

export default function UserFormDialog({
    open,
    onOpenChange,
    editingUser,
    roles,
    onSaved,
}: Props) {
    const [form, setForm] = useState<UserForm>({ ...emptyForm });
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!open) {
            return;
        }

        setErrors({});
        setForm(
            editingUser
                ? {
                      first_name: editingUser.first_name ?? '',
                      middle_name: editingUser.middle_name ?? '',
                      last_name: editingUser.last_name ?? '',
                      suffix: editingUser.suffix ?? '',
                      role_id: String(editingUser.role_id ?? ''),
                      email: editingUser.email,
                      password: '',
                      password_confirmation: '',
                      status: editingUser.status ?? true,
                  }
                : { ...emptyForm },
        );
    }, [editingUser, open]);

    const selectedRole = useMemo(
        () => roles.find((role) => String(role.id) === form.role_id),
        [form.role_id, roles],
    );

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setErrors({});
        setSaving(true);

        try {
            const response = editingUser
                ? await axios.put(`/admin/users/${editingUser.id}`, form)
                : await axios.post('/admin/users', form);

            toast.success(response.data.message);
            onOpenChange(false);
            onSaved();
        } catch (error: any) {
            if (error.response?.status === 422) {
                setErrors(error.response.data.errors ?? {});
            } else {
                toast.error(
                    error.response?.data?.message ??
                        'Unable to save the user. Please try again.',
                );
            }
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="dialog-scrollbar max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                <DialogHeader>
                    <div className="flex items-start gap-3 text-left">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                            {editingUser ? (
                                <UserCog className="h-5 w-5" />
                            ) : (
                                <UserPlus className="h-5 w-5" />
                            )}
                        </span>
                        <div>
                            <DialogTitle>
                                {editingUser ? 'Edit user' : 'Add user'}
                            </DialogTitle>
                            <DialogDescription>
                                {editingUser
                                    ? 'Update the account details and access settings.'
                                    : 'Create a staff account and choose what they can access.'}
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-4">
                        <div>
                            <h3 className="text-sm font-semibold">
                                Personal details
                            </h3>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                This is how the user appears across the system.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-start">
                            <div className="grid gap-2">
                                <Label htmlFor="first_name">
                                    First name{' '}
                                    <span className="text-rose-600">*</span>
                                </Label>
                                <Input
                                    id="first_name"
                                    value={form.first_name}
                                    onChange={(event) =>
                                        setForm({
                                            ...form,
                                            first_name: event.target.value,
                                        })
                                    }
                                    placeholder="First name"
                                    autoFocus
                                    autoComplete="given-name"
                                    className={fieldClassName}
                                />
                                <InputError message={errors.first_name?.[0]} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="middle_name">Middle name</Label>
                                <Input
                                    id="middle_name"
                                    value={form.middle_name}
                                    onChange={(event) =>
                                        setForm({
                                            ...form,
                                            middle_name: event.target.value,
                                        })
                                    }
                                    placeholder="Middle name"
                                    autoComplete="additional-name"
                                    className={fieldClassName}
                                />
                                <InputError message={errors.middle_name?.[0]} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="last_name">
                                    Last name{' '}
                                    <span className="text-rose-600">*</span>
                                </Label>
                                <Input
                                    id="last_name"
                                    value={form.last_name}
                                    onChange={(event) =>
                                        setForm({
                                            ...form,
                                            last_name: event.target.value,
                                        })
                                    }
                                    placeholder="Last name"
                                    autoComplete="family-name"
                                    className={fieldClassName}
                                />
                                <InputError message={errors.last_name?.[0]} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="suffix">Suffix</Label>
                                <Input
                                    id="suffix"
                                    value={form.suffix}
                                    onChange={(event) =>
                                        setForm({
                                            ...form,
                                            suffix: event.target.value,
                                        })
                                    }
                                    placeholder="Jr., Sr., III"
                                    autoComplete="honorific-suffix"
                                    className={fieldClassName}
                                />
                                <InputError message={errors.suffix?.[0]} />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4 border-t border-black/5 pt-5 dark:border-white/5">
                        <div>
                            <h3 className="text-sm font-semibold">
                                Account access
                            </h3>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                Set the login credentials and permission level.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-start">
                            <div className="grid gap-2">
                                <Label htmlFor="email">
                                    Email address{' '}
                                    <span className="text-rose-600">*</span>
                                </Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={form.email}
                                    onChange={(event) =>
                                        setForm({
                                            ...form,
                                            email: event.target.value,
                                        })
                                    }
                                    placeholder="name@example.com"
                                    autoComplete="email"
                                    className={fieldClassName}
                                />
                                <InputError message={errors.email?.[0]} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="role_id">
                                    Role{' '}
                                    <span className="text-rose-600">*</span>
                                </Label>
                                <Select
                                    value={form.role_id}
                                    onValueChange={(value) =>
                                        setForm({
                                            ...form,
                                            role_id: value,
                                        })
                                    }
                                >
                                    <SelectTrigger
                                        id="role_id"
                                        className={cn(
                                            fieldClassName,
                                            'h-10! w-full px-3',
                                        )}
                                    >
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
                                {selectedRole?.description && (
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        {selectedRole.description}
                                    </p>
                                )}
                                <InputError message={errors.role_id?.[0]} />
                            </div>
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
                                <Label htmlFor="status">Active account</Label>
                                <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                    Inactive users keep their history but cannot
                                    sign in.
                                </p>
                                <InputError message={errors.status?.[0]} />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
                            <div className="grid gap-2">
                                <Label htmlFor="password">
                                    {editingUser ? 'New password' : 'Password'}{' '}
                                    {!editingUser && (
                                        <span className="text-rose-600">*</span>
                                    )}
                                </Label>
                                <PasswordInput
                                    id="password"
                                    value={form.password}
                                    onChange={(event) =>
                                        setForm({
                                            ...form,
                                            password: event.target.value,
                                        })
                                    }
                                    placeholder={
                                        editingUser
                                            ? 'Leave blank to keep current'
                                            : 'At least 8 characters'
                                    }
                                    autoComplete="new-password"
                                    className={fieldClassName}
                                />
                                <InputError message={errors.password?.[0]} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="password_confirmation">
                                    Confirm password{' '}
                                    {!editingUser && (
                                        <span className="text-rose-600">*</span>
                                    )}
                                </Label>
                                <PasswordInput
                                    id="password_confirmation"
                                    value={form.password_confirmation}
                                    onChange={(event) =>
                                        setForm({
                                            ...form,
                                            password_confirmation:
                                                event.target.value,
                                        })
                                    }
                                    placeholder="Repeat password"
                                    autoComplete="new-password"
                                    className={fieldClassName}
                                />
                                <InputError
                                    message={errors.password_confirmation?.[0]}
                                />
                            </div>
                        </div>

                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {editingUser
                                ? 'Leave both password fields blank to keep the current password.'
                                : 'Use at least 8 characters.'}
                        </p>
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
                            {editingUser ? 'Save changes' : 'Create user'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
