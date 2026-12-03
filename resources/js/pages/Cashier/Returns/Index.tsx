import { Head } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';

import { SearchableSelect } from '@/components/searchable-select';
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

import { Textarea } from '@/components/ui/textarea';
import { formatMoney } from '@/lib/format-money';
import type { ReturnDocument, ReturnableSale, Sale } from '@/types/types';

const emptyForm = {
    sale_id: '',
    reason: '',
};

const customerName = (sale?: Sale | null) => {
    if (!sale?.customer) {
        return 'N/A';
    }

    const name =
        `${sale.customer.first_name ?? ''} ${sale.customer.last_name ?? ''}`.trim();

    return name || 'N/A';
};

const cashierName = (sale?: Sale | null) => {
    if (!sale?.cashier) {
        return 'N/A';
    }

    return `${sale.cashier.first_name} ${sale.cashier.last_name}`.trim();
};

const dialogClasses =
    'sm:max-w-4xl max-h-[90vh] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]';

type DetailItem = {
    label: string;
    value: ReactNode;
};

function DetailCard({ title, items }: { title: string; items: DetailItem[] }) {
    return (
        <div className="overflow-hidden rounded-lg border bg-card shadow-sm">
            <div className="border-b bg-muted/40 px-4 py-2">
                <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    {title}
                </h3>
            </div>
            <dl className="grid grid-cols-1 gap-px bg-border sm:grid-cols-2">
                {items.map((item) => (
                    <div key={item.label} className="bg-card px-4 py-3">
                        <dt className="text-xs text-muted-foreground">
                            {item.label}
                        </dt>
                        <dd className="mt-1 font-medium break-words">
                            {item.value}
                        </dd>
                    </div>
                ))}
            </dl>
        </div>
    );
}

export default function Index() {
    const [returns, setReturns] = useState<ReturnDocument[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);

    const [open, setOpen] = useState(false);
    const [form, setForm] = useState(emptyForm);
    const [selectedSale, setSelectedSale] = useState<ReturnableSale | null>(
        null,
    );
    const [quantities, setQuantities] = useState<Record<number, string>>({});
    const [sales, setSales] = useState<Sale[]>([]);
    const [loadingSale, setLoadingSale] = useState(false);
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [saving, setSaving] = useState(false);

    const [viewOpen, setViewOpen] = useState(false);
    const [viewing, setViewing] = useState<ReturnDocument | null>(null);

    const getreturns = async (pageNumber = 1, term = search) => {
        setLoading(true);

        try {
            const res = await axios.get('/cashier/returns/getdata', {
                params: { page: pageNumber, search: term || undefined },
            });
            setReturns(res.data.returns.data);
            setPage(res.data.returns.current_page);
            setLastPage(res.data.returns.last_page);
            setTotal(res.data.returns.total);
        } catch (error) {
            console.error('Error fetching returns:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timeout = setTimeout(() => getreturns(1, search), 300);

        return () => clearTimeout(timeout);
    }, [search]);

    const loadSales = async () => {
        try {
            const res = await axios.get('/cashier/returns/sales');
            setSales(res.data.sales);
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ?? 'Failed to load sales.',
            );
        }
    };

    const openCreate = () => {
        setForm(emptyForm);
        setSelectedSale(null);
        setQuantities({});
        setErrors({});
        setOpen(true);
        void loadSales();
    };

    const handleSaleChange = (value: string) => {
        setForm({ ...form, sale_id: value });

        const sale = sales.find((item) => String(item.id) === value);

        if (!sale) {
            setSelectedSale(null);
            return;
        }

        void selectSale(sale);
    };

    const selectSale = async (sale: Sale) => {
        setLoadingSale(true);

        try {
            const res = await axios.get(`/cashier/returns/sales/${sale.id}`);
            const full = res.data.sale as ReturnableSale;
            const initialQuantities: Record<number, string> = {};

            for (const item of full.items) {
                initialQuantities[item.id] = '0';
            }

            setSelectedSale(full);
            setQuantities(initialQuantities);
            setForm({ ...form, sale_id: String(sale.id) });
            setErrors({});
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ?? 'Failed to load sale items.',
            );
        } finally {
            setLoadingSale(false);
        }
    };

    const viewReturn = async (record: ReturnDocument) => {
        try {
            const res = await axios.get(`/cashier/returns/${record.id}/show`);
            setViewing(res.data.return);
            setViewOpen(true);
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ?? 'Failed to load return.',
            );
        }
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();

        if (!selectedSale) {
            toast.error('Select a sale first.');
            return;
        }

        const items = selectedSale.items
            .filter((item) => Number(quantities[item.id] ?? 0) > 0)
            .map((item) => ({
                sale_item_id: item.id,
                quantity: Number(quantities[item.id]),
            }));

        if (items.length === 0) {
            toast.error('Enter a quantity for at least one item.');
            return;
        }

        setErrors({});
        setSaving(true);

        try {
            const res = await axios.post('/cashier/returns', {
                ...form,
                items,
            });

            toast.success(res.data.message);
            setOpen(false);
            await getreturns(1, search);
        } catch (error: any) {
            setErrors(error.response?.data?.errors ?? {});
        } finally {
            setSaving(false);
        }
    };

    let totalRefund = 0;

    if (selectedSale) {
        for (const item of selectedSale.items) {
            totalRefund +=
                Number(item.unit_price) * Number(quantities[item.id] ?? 0);
        }
    }

    totalRefund = Math.round(totalRefund * 100) / 100;

    return (
        <>
            <Head title="Returns & Refunds">
                <meta name="robots" content="noindex, nofollow" />
            </Head>
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between gap-4 rounded-md border border-sidebar-border/70 p-4 dark:border-sidebar-border">
                    <Input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search return or invoice number..."
                        className="max-w-xs"
                        aria-label="Search returns"
                    />
                    <Button variant="default" onClick={openCreate}>
                        Add New
                    </Button>
                </div>
                <div className="rounded-md border border-sidebar-border/70 p-4 dark:border-sidebar-border">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableCaption>List of Returns</TableCaption>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[100px]">
                                        ID
                                    </TableHead>
                                    <TableHead>Return Number</TableHead>
                                    <TableHead>Sale Invoice</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Total Refund</TableHead>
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
                                ) : returns.length > 0 ? (
                                    returns.map((record) => (
                                        <TableRow key={record.id}>
                                            <TableCell className="font-medium">
                                                {record.id}
                                            </TableCell>
                                            <TableCell>
                                                {record.return_number}
                                            </TableCell>
                                            <TableCell>
                                                {record.sale?.invoice_number ??
                                                    'N/A'}
                                            </TableCell>
                                            <TableCell>
                                                {new Date(
                                                    record.returned_at,
                                                ).toLocaleString()}
                                            </TableCell>
                                            <TableCell>
                                                ₱
                                                {formatMoney(
                                                    Number(record.total_refund),
                                                )}
                                            </TableCell>
                                            <TableCell className="flex justify-end gap-2 text-right">
                                                <Button
                                                    variant="secondary"
                                                    onClick={() =>
                                                        viewReturn(record)
                                                    }
                                                >
                                                    View
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell
                                            colSpan={6}
                                            className="text-center"
                                        >
                                            No Returns Found
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>

                        <div className="mt-4 flex items-center justify-between">
                            <p className="text-sm text-muted-foreground">
                                Page {page} of {lastPage} · {total} returns
                            </p>
                            <div className="flex gap-2">
                                <Button
                                    variant="outline"
                                    disabled={page <= 1 || loading}
                                    onClick={() => getreturns(page - 1, search)}
                                >
                                    Previous
                                </Button>
                                <Button
                                    variant="outline"
                                    disabled={page >= lastPage || loading}
                                    onClick={() => getreturns(page + 1, search)}
                                >
                                    Next
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <Dialog open={viewOpen} onOpenChange={setViewOpen}>
                <DialogContent className={dialogClasses}>
                    <DialogHeader>
                        <DialogTitle>Return Details</DialogTitle>
                        <DialogDescription>
                            Return details rebuilt from the saved record.
                        </DialogDescription>
                    </DialogHeader>
                    {viewing && (
                        <div className="space-y-4">
                            <div className="space-y-2 rounded-md border p-4">
                                <h3 className="text-sm font-semibold">
                                    Returned Items
                                </h3>
                                <div className="max-h-72 [scrollbar-gutter:stable] overflow-y-auto pr-4">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Item</TableHead>
                                                <TableHead>Qty</TableHead>
                                                <TableHead className="text-right">
                                                    Refund
                                                </TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {viewing.items?.map((item) => (
                                                <TableRow key={item.id}>
                                                    <TableCell>
                                                        {item.sale_item
                                                            ?.product_name ??
                                                            'Item'}
                                                        <span className="block text-xs text-muted-foreground">
                                                            {item.sale_item
                                                                ?.sku ?? ''}
                                                        </span>
                                                    </TableCell>
                                                    <TableCell>
                                                        {item.quantity}
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        ₱
                                                        {formatMoney(
                                                            Number(
                                                                item.line_refund,
                                                            ),
                                                        )}
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            </div>
                            <div className="space-y-4">
                                <DetailCard
                                    title="Return details"
                                    items={[
                                        {
                                            label: 'Return Number',
                                            value: viewing.return_number,
                                        },
                                        {
                                            label: 'Invoice',
                                            value:
                                                viewing.sale?.invoice_number ??
                                                'N/A',
                                        },
                                        {
                                            label: 'Date',
                                            value: new Date(
                                                viewing.returned_at,
                                            ).toLocaleString(),
                                        },
                                        {
                                            label: 'Customer',
                                            value: customerName(viewing.sale),
                                        },
                                        {
                                            label: 'Processed By',
                                            value: viewing.user
                                                ? `${viewing.user.first_name} ${viewing.user.last_name}`.trim()
                                                : 'N/A',
                                        },
                                        {
                                            label: 'Reason',
                                            value: viewing.reason,
                                        },
                                    ]}
                                />
                                <div className="flex justify-between border-t pt-2 font-semibold">
                                    <span>Total Refund</span>
                                    <span className="tabular-nums">
                                        ₱
                                        {formatMoney(
                                            Number(viewing.total_refund),
                                        )}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setViewOpen(false)}
                        >
                            Close
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className={dialogClasses}>
                    <DialogHeader>
                        <DialogTitle>Add Return</DialogTitle>
                        <DialogDescription>
                            Fill in the details to record a return.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-4">
                            <div className="space-y-3">
                                <div className="space-y-2">
                                    <Label>Sale</Label>
                                    <SearchableSelect
                                        value={form.sale_id}
                                        onValueChange={handleSaleChange}
                                        options={sales.map((sale) => ({
                                            value: String(sale.id),
                                            label: `${sale.invoice_number} (${customerName(sale)})`,
                                        }))}
                                        placeholder="Select sale"
                                        searchPlaceholder="Search invoice number..."
                                        emptyText="No sales found."
                                    />
                                    <InputError message={errors.sale_id?.[0]} />
                                </div>

                                {loadingSale && (
                                    <div className="flex justify-center py-4">
                                        <Spinner />
                                    </div>
                                )}

                                {selectedSale && !loadingSale && (
                                    <>
                                        <DetailCard
                                            title="Sale details"
                                            items={[
                                                {
                                                    label: 'Invoice',
                                                    value: selectedSale.invoice_number,
                                                },
                                                {
                                                    label: 'Date',
                                                    value: new Date(
                                                        selectedSale.sold_at,
                                                    ).toLocaleString(),
                                                },
                                                {
                                                    label: 'Customer',
                                                    value: customerName(
                                                        selectedSale,
                                                    ),
                                                },
                                                {
                                                    label: 'Cashier',
                                                    value: cashierName(
                                                        selectedSale,
                                                    ),
                                                },
                                            ]}
                                        />

                                        <div className="space-y-2">
                                            <h3 className="text-sm font-semibold">
                                                Items to Return
                                            </h3>
                                            <div className="overflow-x-auto">
                                                <Table>
                                                    <TableHeader>
                                                        <TableRow>
                                                            <TableHead>
                                                                Item
                                                            </TableHead>
                                                            <TableHead>
                                                                Price
                                                            </TableHead>
                                                            <TableHead>
                                                                Sold
                                                            </TableHead>
                                                            <TableHead>
                                                                Remaining
                                                            </TableHead>
                                                            <TableHead>
                                                                Qty
                                                            </TableHead>
                                                        </TableRow>
                                                    </TableHeader>
                                                    <TableBody>
                                                        {selectedSale.items.map(
                                                            (item) => (
                                                                <TableRow
                                                                    key={
                                                                        item.id
                                                                    }
                                                                >
                                                                    <TableCell>
                                                                        {
                                                                            item.product_name
                                                                        }
                                                                        <span className="block text-xs text-muted-foreground">
                                                                            {
                                                                                item.sku
                                                                            }
                                                                        </span>
                                                                    </TableCell>
                                                                    <TableCell className="tabular-nums">
                                                                        ₱
                                                                        {formatMoney(
                                                                            Number(
                                                                                item.unit_price,
                                                                            ),
                                                                        )}
                                                                    </TableCell>
                                                                    <TableCell>
                                                                        {
                                                                            item.quantity
                                                                        }
                                                                    </TableCell>
                                                                    <TableCell>
                                                                        {
                                                                            item.remaining_quantity
                                                                        }
                                                                    </TableCell>
                                                                    <TableCell>
                                                                        <Input
                                                                            type="number"
                                                                            min="0"
                                                                            max={
                                                                                item.remaining_quantity
                                                                            }
                                                                            value={
                                                                                quantities[
                                                                                    item
                                                                                        .id
                                                                                ] ??
                                                                                '0'
                                                                            }
                                                                            onChange={(
                                                                                e,
                                                                            ) =>
                                                                                setQuantities(
                                                                                    (
                                                                                        current,
                                                                                    ) => ({
                                                                                        ...current,
                                                                                        [item.id]:
                                                                                            e
                                                                                                .target
                                                                                                .value,
                                                                                    }),
                                                                                )
                                                                            }
                                                                            className="w-20"
                                                                        />
                                                                    </TableCell>
                                                                </TableRow>
                                                            ),
                                                        )}
                                                    </TableBody>
                                                </Table>
                                            </div>
                                            <InputError
                                                message={errors.items?.[0]}
                                            />
                                        </div>
                                    </>
                                )}
                            </div>

                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="reason">Reason</Label>
                                    <Textarea
                                        id="reason"
                                        rows={4}
                                        value={form.reason}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                reason: e.target.value,
                                            })
                                        }
                                        placeholder="Enter return reason"
                                    />
                                    <InputError message={errors.reason?.[0]} />
                                </div>
                                <div className="space-y-2 rounded-md border bg-muted/30 p-4 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">
                                            Sale Total
                                        </span>
                                        <span className="tabular-nums">
                                            ₱
                                            {formatMoney(
                                                Number(
                                                    selectedSale?.total ?? 0,
                                                ),
                                            )}
                                        </span>
                                    </div>
                                    <div className="flex justify-between border-t pt-2 font-semibold">
                                        <span>Total Refund</span>
                                        <span className="tabular-nums">
                                            ₱{formatMoney(totalRefund)}
                                        </span>
                                    </div>
                                </div>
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
                                Create Return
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
            title: 'List of Returns',
            href: '/cashier/returns',
        },
    ],
};
