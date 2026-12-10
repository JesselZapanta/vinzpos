import axios from 'axios';
import { Building2, Truck } from 'lucide-react';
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
import type { Supplier } from '@/types/types';

const emptyForm = {
    name: '',
    contact_first_name: '',
    contact_last_name: '',
    phone: '',
    email: '',
    address_line1: '',
    address_line2: '',
    city: '',
    province: '',
    postal_code: '',
    country: 'Philippines',
    notes: '',
    status: true,
};

type SupplierForm = typeof emptyForm;

const fieldClassName =
    'h-10 rounded-lg border-black/10 bg-[#F7F8F4] text-sm shadow-none dark:border-white/10 dark:bg-white/5';

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    editingSupplier: Supplier | null;
    onSaved: () => void;
};

export default function SupplierFormDialog({
    open,
    onOpenChange,
    editingSupplier,
    onSaved,
}: Props) {
    const [form, setForm] = useState<SupplierForm>({ ...emptyForm });
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!open) {
            return;
        }

        setErrors({});
        setForm(
            editingSupplier
                ? {
                      name: editingSupplier.name ?? '',
                      contact_first_name:
                          editingSupplier.contact_first_name ?? '',
                      contact_last_name:
                          editingSupplier.contact_last_name ?? '',
                      phone: editingSupplier.phone ?? '',
                      email: editingSupplier.email ?? '',
                      address_line1: editingSupplier.address_line1 ?? '',
                      address_line2: editingSupplier.address_line2 ?? '',
                      city: editingSupplier.city ?? '',
                      province: editingSupplier.province ?? '',
                      postal_code: editingSupplier.postal_code ?? '',
                      country: editingSupplier.country ?? '',
                      notes: editingSupplier.notes ?? '',
                      status: editingSupplier.status ?? true,
                  }
                : { ...emptyForm },
        );
    }, [editingSupplier, open]);

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setErrors({});
        setSaving(true);

        try {
            const response = editingSupplier
                ? await axios.put(
                      `/admin/suppliers/${editingSupplier.id}`,
                      form,
                  )
                : await axios.post('/admin/suppliers', form);

            toast.success(response.data.message);
            onOpenChange(false);
            onSaved();
        } catch (error: any) {
            if (error.response?.status === 422) {
                setErrors(error.response.data.errors ?? {});
            } else {
                toast.error(
                    error.response?.data?.message ??
                        'Unable to save the supplier. Please try again.',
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
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFF4C2] text-[#0B1220] dark:bg-[#FFD400]/15 dark:text-[#FFD400]">
                            {editingSupplier ? (
                                <Building2 className="h-5 w-5" />
                            ) : (
                                <Truck className="h-5 w-5" />
                            )}
                        </span>
                        <div>
                            <DialogTitle>
                                {editingSupplier
                                    ? 'Edit supplier'
                                    : 'Add supplier'}
                            </DialogTitle>
                            <DialogDescription>
                                {editingSupplier
                                    ? 'Update contact details and availability.'
                                    : 'Add a supplier for purchase orders and stock receiving.'}
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-4">
                        <div>
                            <h3 className="text-sm font-semibold">
                                Supplier details
                            </h3>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                Company and contact information used on purchase
                                orders.
                            </p>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="name">
                                Supplier name{' '}
                                <span className="text-rose-600">*</span>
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
                                placeholder="e.g. Mindanao Tech Distributors"
                                autoFocus
                                autoComplete="organization"
                                className={fieldClassName}
                            />
                            <InputError message={errors.name?.[0]} />
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-start">
                            <div className="grid gap-2">
                                <Label htmlFor="contact_first_name">
                                    Contact first name
                                </Label>
                                <Input
                                    id="contact_first_name"
                                    value={form.contact_first_name}
                                    onChange={(event) =>
                                        setForm({
                                            ...form,
                                            contact_first_name:
                                                event.target.value,
                                        })
                                    }
                                    placeholder="First name"
                                    autoComplete="given-name"
                                    className={fieldClassName}
                                />
                                <InputError
                                    message={errors.contact_first_name?.[0]}
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="contact_last_name">
                                    Contact last name
                                </Label>
                                <Input
                                    id="contact_last_name"
                                    value={form.contact_last_name}
                                    onChange={(event) =>
                                        setForm({
                                            ...form,
                                            contact_last_name:
                                                event.target.value,
                                        })
                                    }
                                    placeholder="Last name"
                                    autoComplete="family-name"
                                    className={fieldClassName}
                                />
                                <InputError
                                    message={errors.contact_last_name?.[0]}
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="phone">Phone</Label>
                                <Input
                                    id="phone"
                                    type="tel"
                                    value={form.phone}
                                    onChange={(event) =>
                                        setForm({
                                            ...form,
                                            phone: event.target.value,
                                        })
                                    }
                                    placeholder="Phone number"
                                    autoComplete="tel"
                                    className={fieldClassName}
                                />
                                <InputError message={errors.phone?.[0]} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="email">Email</Label>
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
                                    placeholder="supplier@example.com"
                                    autoComplete="email"
                                    className={fieldClassName}
                                />
                                <InputError message={errors.email?.[0]} />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4 border-t border-black/5 pt-5 dark:border-white/5">
                        <div>
                            <h3 className="text-sm font-semibold">Address</h3>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                Used for purchase order delivery details.
                            </p>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="address_line1">
                                Address line 1
                            </Label>
                            <Input
                                id="address_line1"
                                value={form.address_line1}
                                onChange={(event) =>
                                    setForm({
                                        ...form,
                                        address_line1: event.target.value,
                                    })
                                }
                                placeholder="Street address"
                                autoComplete="address-line1"
                                className={fieldClassName}
                            />
                            <InputError message={errors.address_line1?.[0]} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="address_line2">
                                Address line 2
                            </Label>
                            <Input
                                id="address_line2"
                                value={form.address_line2}
                                onChange={(event) =>
                                    setForm({
                                        ...form,
                                        address_line2: event.target.value,
                                    })
                                }
                                placeholder="Building, unit, etc."
                                autoComplete="address-line2"
                                className={fieldClassName}
                            />
                            <InputError message={errors.address_line2?.[0]} />
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-start">
                            <div className="grid gap-2">
                                <Label htmlFor="city">City</Label>
                                <Input
                                    id="city"
                                    value={form.city}
                                    onChange={(event) =>
                                        setForm({
                                            ...form,
                                            city: event.target.value,
                                        })
                                    }
                                    placeholder="City"
                                    autoComplete="address-level2"
                                    className={fieldClassName}
                                />
                                <InputError message={errors.city?.[0]} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="province">Province</Label>
                                <Input
                                    id="province"
                                    value={form.province}
                                    onChange={(event) =>
                                        setForm({
                                            ...form,
                                            province: event.target.value,
                                        })
                                    }
                                    placeholder="Province"
                                    autoComplete="address-level1"
                                    className={fieldClassName}
                                />
                                <InputError message={errors.province?.[0]} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="postal_code">Postal code</Label>
                                <Input
                                    id="postal_code"
                                    value={form.postal_code}
                                    onChange={(event) =>
                                        setForm({
                                            ...form,
                                            postal_code: event.target.value,
                                        })
                                    }
                                    placeholder="Postal code"
                                    autoComplete="postal-code"
                                    className={fieldClassName}
                                />
                                <InputError message={errors.postal_code?.[0]} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="country">Country</Label>
                                <Input
                                    id="country"
                                    value={form.country}
                                    onChange={(event) =>
                                        setForm({
                                            ...form,
                                            country: event.target.value,
                                        })
                                    }
                                    placeholder="Country"
                                    autoComplete="country-name"
                                    className={fieldClassName}
                                />
                                <InputError message={errors.country?.[0]} />
                            </div>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="notes">Notes</Label>
                            <Textarea
                                id="notes"
                                rows={3}
                                value={form.notes}
                                onChange={(event) =>
                                    setForm({
                                        ...form,
                                        notes: event.target.value,
                                    })
                                }
                                placeholder="Lead times, payment terms, or other reminders"
                                className="min-h-20 rounded-lg border-black/10 bg-[#F7F8F4] text-sm shadow-none dark:border-white/10 dark:bg-white/5"
                            />
                            <InputError message={errors.notes?.[0]} />
                        </div>
                    </div>

                    <div className="space-y-4 border-t border-black/5 pt-5 dark:border-white/5">
                        <div>
                            <h3 className="text-sm font-semibold">
                                Visibility
                            </h3>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                Active suppliers are available when creating
                                purchase orders.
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
                                <Label htmlFor="status">Active supplier</Label>
                                <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                    Inactive suppliers stay out of new purchase
                                    orders but keep their history.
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
                            {editingSupplier
                                ? 'Save changes'
                                : 'Create supplier'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
