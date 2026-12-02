import { Form, Head } from "@inertiajs/react";
import StoreSettingController from "@/actions/App/Http/Controllers/Settings/StoreSettingController";
import Heading from "@/components/heading";
import InputError from "@/components/input-error";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { edit as editStore } from "@/routes/store";
import type { StoreSetting } from "@/types/types";

export default function Store({ storeSetting }: { storeSetting: StoreSetting }) {
    return (
        <>
            <Head title="Store settings" />

            <h1 className="sr-only">Store settings</h1>

            <div className="space-y-6">
                <Heading
                    variant="small"
                    title="Store"
                    description="Manage your store information, tax, and receipt settings"
                />

                <Form
                    {...StoreSettingController.update.form()}
                    options={{ preserveScroll: true }}
                    className="space-y-6"
                >
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-2">
                                <Label htmlFor="store_name">Store name</Label>
                                <Input
                                    id="store_name"
                                    defaultValue={storeSetting.store_name}
                                    required
                                    autoFocus
                                    name="store_name"
                                    placeholder="Store name"
                                />
                                <InputError message={errors.store_name} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="address_line1">Address line 1</Label>
                                <Input
                                    id="address_line1"
                                    defaultValue={storeSetting.address_line1 ?? ""}
                                    name="address_line1"
                                    placeholder="Street address"
                                />
                                <InputError message={errors.address_line1} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="address_line2">Address line 2</Label>
                                <Input
                                    id="address_line2"
                                    defaultValue={storeSetting.address_line2 ?? ""}
                                    name="address_line2"
                                    placeholder="Building, unit, etc."
                                />
                                <InputError message={errors.address_line2} />
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="grid gap-2">
                                    <Label htmlFor="city">City</Label>
                                    <Input
                                        id="city"
                                        defaultValue={storeSetting.city ?? ""}
                                        name="city"
                                        placeholder="City"
                                    />
                                    <InputError message={errors.city} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="province">Province</Label>
                                    <Input
                                        id="province"
                                        defaultValue={storeSetting.province ?? ""}
                                        name="province"
                                        placeholder="Province"
                                    />
                                    <InputError message={errors.province} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="postal_code">Postal code</Label>
                                    <Input
                                        id="postal_code"
                                        defaultValue={storeSetting.postal_code ?? ""}
                                        name="postal_code"
                                        placeholder="Postal code"
                                    />
                                    <InputError message={errors.postal_code} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="country">Country</Label>
                                    <Input
                                        id="country"
                                        defaultValue={storeSetting.country ?? ""}
                                        name="country"
                                        placeholder="Country"
                                    />
                                    <InputError message={errors.country} />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="grid gap-2">
                                    <Label htmlFor="phone">Phone</Label>
                                    <Input
                                        id="phone"
                                        defaultValue={storeSetting.phone ?? ""}
                                        name="phone"
                                        placeholder="Phone number"
                                    />
                                    <InputError message={errors.phone} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        defaultValue={storeSetting.email ?? ""}
                                        name="email"
                                        placeholder="store@example.com"
                                    />
                                    <InputError message={errors.email} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="tin">TIN</Label>
                                    <Input
                                        id="tin"
                                        defaultValue={storeSetting.tin ?? ""}
                                        name="tin"
                                        placeholder="Tax identification number"
                                    />
                                    <InputError message={errors.tin} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="currency">Currency</Label>
                                    <Input
                                        id="currency"
                                        defaultValue={storeSetting.currency}
                                        required
                                        maxLength={3}
                                        name="currency"
                                        placeholder="PHP"
                                    />
                                    <InputError message={errors.currency} />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="grid gap-2">
                                    <Label htmlFor="tax_rate">Tax rate (%)</Label>
                                    <Input
                                        id="tax_rate"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        max="100"
                                        defaultValue={String(storeSetting.tax_rate)}
                                        required
                                        name="tax_rate"
                                        placeholder="12.00"
                                    />
                                    <InputError message={errors.tax_rate} />
                                </div>

                                <div className="flex items-end gap-2 pb-2">
                                    <input
                                        type="hidden"
                                        name="prices_include_tax"
                                        value="0"
                                    />
                                    <Checkbox
                                        id="prices_include_tax"
                                        name="prices_include_tax"
                                        value="1"
                                        defaultChecked={storeSetting.prices_include_tax}
                                    />
                                    <Label htmlFor="prices_include_tax">
                                        Prices include tax
                                    </Label>
                                    <InputError message={errors.prices_include_tax} />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="grid gap-2">
                                    <Label htmlFor="invoice_prefix">Invoice prefix</Label>
                                    <Input
                                        id="invoice_prefix"
                                        defaultValue={storeSetting.invoice_prefix}
                                        required
                                        maxLength={10}
                                        name="invoice_prefix"
                                        placeholder="INV"
                                    />
                                    <InputError message={errors.invoice_prefix} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="return_prefix">Return prefix</Label>
                                    <Input
                                        id="return_prefix"
                                        defaultValue={storeSetting.return_prefix}
                                        required
                                        maxLength={10}
                                        name="return_prefix"
                                        placeholder="RET"
                                    />
                                    <InputError message={errors.return_prefix} />
                                </div>
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="receipt_footer">Receipt footer</Label>
                                <Textarea
                                    id="receipt_footer"
                                    rows={3}
                                    defaultValue={storeSetting.receipt_footer ?? ""}
                                    name="receipt_footer"
                                    placeholder="Thank you for shopping with us!"
                                />
                                <InputError message={errors.receipt_footer} />
                            </div>

                            <div className="flex items-center gap-4">
                                <Button disabled={processing} data-test="update-store-button">
                                    Save
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            </div>
        </>
    );
}

Store.layout = {
    breadcrumbs: [
        {
            title: "Store settings",
            href: editStore(),
        },
    ],
};
