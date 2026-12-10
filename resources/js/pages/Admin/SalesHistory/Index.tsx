import { Head } from '@inertiajs/react';
import axios from 'axios';
import { Eye } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Badge } from '@/components/ui/badge';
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
import { formatMoney } from '@/lib/format-money';
import type { Sale, StoreSetting } from '@/types/types';

type CashierOption = {
    id: number;
    first_name: string;
    last_name: string;
};

const statusVariant = {
    completed: 'default',
    voided: 'destructive',
} as const;

export default function Index() {
    const [sales, setSales] = useState<Sale[]>([]);
    const [cashiers, setCashiers] = useState<CashierOption[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('all');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const [cashierId, setCashierId] = useState('all');

    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);

    const [viewOpen, setViewOpen] = useState(false);
    const [viewing, setViewing] = useState<Sale | null>(null);
    const [store, setStore] = useState<StoreSetting | null>(null);
    const [viewLoading, setViewLoading] = useState(false);

    const getData = async (pageNumber = 1) => {
        setLoading(true);

        const params: Record<string, string | number> = { page: pageNumber };

        if (search) {
            params.search = search;
        }

        if (status !== 'all') {
            params.status = status;
        }

        if (dateFrom) {
            params.date_from = dateFrom;
        }

        if (dateTo) {
            params.date_to = dateTo;
        }

        if (cashierId !== 'all') {
            params.cashier_id = cashierId;
        }

        try {
            const res = await axios.get('/admin/sales-history/getdata', {
                params,
            });
            setSales(res.data.sales.data);
            setPage(res.data.sales.current_page);
            setLastPage(res.data.sales.last_page);
            setTotal(res.data.sales.total);
            setCashiers(res.data.cashiers);
        } catch (error) {
            console.error('Error fetching sales history:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timeout = setTimeout(() => getData(1), 300);

        return () => clearTimeout(timeout);
    }, [search, status, dateFrom, dateTo, cashierId]);

    const viewSale = async (sale: Sale) => {
        setViewLoading(true);

        try {
            const res = await axios.get(`/admin/sales-history/${sale.id}/show`);
            setViewing(res.data.sale);
            setStore(res.data.store);
            setViewOpen(true);
        } catch (error) {
            console.error('Error fetching sale:', error);
        } finally {
            setViewLoading(false);
        }
    };

    const cashierName = (sale: Sale) => {
        if (!sale.cashier) {
            return 'N/A';
        }

        return `${sale.cashier.first_name} ${sale.cashier.last_name}`.trim();
    };

    const customerName = (sale: Sale) => {
        if (!sale.customer) {
            return 'Walk-in';
        }

        const name =
            `${sale.customer.first_name ?? ''} ${sale.customer.last_name ?? ''}`.trim();

        return name || 'Walk-in';
    };

    const taxRate = Number(store?.tax_rate ?? 0);
    const vatLabel = taxRate > 0 ? `VAT (${taxRate}%)` : 'VAT';

    return (
        <>
            <Head title="Sales History">
                <meta name="robots" content="noindex, nofollow" />
            </Head>
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="rounded-md border border-sidebar-border/70 p-4 dark:border-sidebar-border">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                        <div className="space-y-1">
                            <Label htmlFor="sale-search">Search</Label>
                            <Input
                                id="sale-search"
                                type="search"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Invoice, customer or cashier"
                            />
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor="sale-status">Status</Label>
                            <Select value={status} onValueChange={setStatus}>
                                <SelectTrigger id="sale-status">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All</SelectItem>
                                    <SelectItem value="completed">
                                        Completed
                                    </SelectItem>
                                    <SelectItem value="voided">
                                        Voided
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor="sale-from">Date from</Label>
                            <Input
                                id="sale-from"
                                type="date"
                                value={dateFrom}
                                onChange={(e) => setDateFrom(e.target.value)}
                            />
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor="sale-to">Date to</Label>
                            <Input
                                id="sale-to"
                                type="date"
                                value={dateTo}
                                onChange={(e) => setDateTo(e.target.value)}
                            />
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor="sale-cashier">Cashier</Label>
                            <Select
                                value={cashierId}
                                onValueChange={setCashierId}
                            >
                                <SelectTrigger id="sale-cashier">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All</SelectItem>
                                    {cashiers.map((cashier) => (
                                        <SelectItem
                                            key={cashier.id}
                                            value={String(cashier.id)}
                                        >
                                            {cashier.first_name}{' '}
                                            {cashier.last_name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </div>

                <div className="rounded-md border border-sidebar-border/70 p-4 dark:border-sidebar-border">
                    <Table>
                        <TableCaption>List of Sales</TableCaption>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Invoice Number</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Cashier</TableHead>
                                <TableHead>Customer</TableHead>
                                <TableHead>Items</TableHead>
                                <TableHead>Total</TableHead>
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
                            ) : sales.length > 0 ? (
                                sales.map((sale) => (
                                    <TableRow key={sale.id}>
                                        <TableCell className="font-medium">
                                            {sale.invoice_number}
                                        </TableCell>
                                        <TableCell>
                                            {new Date(
                                                sale.sold_at,
                                            ).toLocaleString()}
                                        </TableCell>
                                        <TableCell>
                                            {cashierName(sale)}
                                        </TableCell>
                                        <TableCell>
                                            {customerName(sale)}
                                        </TableCell>
                                        <TableCell>
                                            {sale.items_count ?? 0}
                                        </TableCell>
                                        <TableCell>
                                            ₱{formatMoney(Number(sale.total))}
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant={
                                                    statusVariant[sale.status]
                                                }
                                            >
                                                {sale.status
                                                    .charAt(0)
                                                    .toUpperCase() +
                                                    sale.status.slice(1)}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                disabled={viewLoading}
                                                onClick={() => viewSale(sale)}
                                            >
                                                <Eye className="mr-1 h-4 w-4" />
                                                View
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell
                                        colSpan={8}
                                        className="text-center"
                                    >
                                        No Sales Found
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>

                    <div className="mt-4 flex items-center justify-between">
                        <p className="text-sm text-muted-foreground">
                            Page {page} of {lastPage} · {total} sales
                        </p>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                disabled={page <= 1 || loading}
                                onClick={() => getData(page - 1)}
                            >
                                Previous
                            </Button>
                            <Button
                                variant="outline"
                                disabled={page >= lastPage || loading}
                                onClick={() => getData(page + 1)}
                            >
                                Next
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            <Dialog open={viewOpen} onOpenChange={setViewOpen}>
                <DialogContent className="flex max-h-[90vh] flex-col overflow-hidden max-sm:overflow-y-auto sm:max-w-2xl">
                    <DialogHeader className="shrink-0">
                        <DialogTitle>{viewing?.invoice_number}</DialogTitle>
                        <DialogDescription>
                            Sale details rebuilt from the saved records.
                        </DialogDescription>
                    </DialogHeader>

                    {viewing && (
                        <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="flex min-h-0 flex-col rounded-md border p-4">
                                <div className="flex items-center justify-between gap-2">
                                    <h3 className="text-sm font-semibold">
                                        Sale items
                                    </h3>
                                    <Badge
                                        variant="secondary"
                                        className="shrink-0 tabular-nums"
                                    >
                                        {viewing.items?.length ?? 0} item(s)
                                    </Badge>
                                </div>
                                <div className="scrollbar-gutter:stable mt-3 min-h-0 flex-1 overflow-y-auto pr-4">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Item</TableHead>
                                                <TableHead>Qty</TableHead>
                                                <TableHead className="text-right">
                                                    Amount
                                                </TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {viewing.items?.map((item) => (
                                                <TableRow key={item.id}>
                                                    <TableCell>
                                                        {item.product_name}
                                                        <span className="block text-xs text-muted-foreground">
                                                            {item.sku}
                                                        </span>
                                                    </TableCell>
                                                    <TableCell>
                                                        {item.quantity}
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        ₱
                                                        {formatMoney(
                                                            Number(
                                                                item.line_total,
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
                                <div className="space-y-2 rounded-md border bg-muted/30 p-3 text-sm">
                                    <div className="flex justify-between gap-3">
                                        <span className="text-muted-foreground">
                                            Invoice
                                        </span>
                                        <span className="truncate font-medium">
                                            {viewing.invoice_number}
                                        </span>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <span className="text-muted-foreground">
                                            Date
                                        </span>
                                        <span className="truncate text-right">
                                            {new Date(
                                                viewing.sold_at,
                                            ).toLocaleString()}
                                        </span>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <span className="text-muted-foreground">
                                            Customer
                                        </span>
                                        <span className="truncate font-medium">
                                            {customerName(viewing)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <span className="text-muted-foreground">
                                            Cashier
                                        </span>
                                        <span className="truncate font-medium">
                                            {cashierName(viewing)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <span className="text-muted-foreground">
                                            Status
                                        </span>
                                        <Badge
                                            variant={
                                                statusVariant[viewing.status]
                                            }
                                        >
                                            {viewing.status}
                                        </Badge>
                                    </div>
                                </div>
                                <div className="space-y-2 rounded-md border p-4 text-sm">
                                    <div className="flex justify-between gap-3">
                                        <span className="text-muted-foreground">
                                            Subtotal
                                        </span>
                                        <span className="tabular-nums">
                                            ₱
                                            {formatMoney(
                                                Number(viewing.subtotal),
                                            )}
                                        </span>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <span className="text-muted-foreground">
                                            Discount
                                        </span>
                                        <span className="tabular-nums">
                                            ₱
                                            {formatMoney(
                                                Number(viewing.discount_total),
                                            )}
                                        </span>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <span className="text-muted-foreground">
                                            {vatLabel}
                                        </span>
                                        <span className="tabular-nums">
                                            ₱
                                            {formatMoney(
                                                Number(viewing.tax_total),
                                            )}
                                        </span>
                                    </div>
                                    <div className="flex justify-between gap-3 border-t pt-2 font-semibold">
                                        <span>Total</span>
                                        <span className="tabular-nums">
                                            ₱
                                            {formatMoney(Number(viewing.total))}
                                        </span>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <span className="text-muted-foreground">
                                            Amount Paid
                                        </span>
                                        <span className="font-semibold tabular-nums">
                                            ₱
                                            {formatMoney(
                                                Number(
                                                    viewing.payments?.[0]
                                                        ?.amount ?? 0,
                                                ),
                                            )}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    <DialogFooter className="shrink-0">
                        <Button
                            variant="outline"
                            onClick={() => setViewOpen(false)}
                        >
                            Close
                        </Button>
                        <Button
                            disabled={!viewing}
                            onClick={() => window.print()}
                        >
                            Print Receipt
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {viewing && (
                <div className="print-receipt hidden font-mono text-[11px] leading-tight">
                    <div className="space-y-0.5 text-center">
                        <p className="text-sm font-bold">
                            {store?.store_name ?? 'Store'}
                        </p>
                        {store?.address_line1 && <p>{store.address_line1}</p>}
                        {store?.address_line2 && <p>{store.address_line2}</p>}
                        {(store?.city ||
                            store?.province ||
                            store?.postal_code) && (
                            <p>
                                {[
                                    store?.city,
                                    store?.province,
                                    store?.postal_code,
                                ]
                                    .filter(Boolean)
                                    .join(' ')}
                            </p>
                        )}
                        {store?.country && <p>{store.country}</p>}
                        {store?.tin && <p>TIN: {store.tin}</p>}
                        {(store?.phone || store?.email) && (
                            <p>
                                {[store?.phone, store?.email]
                                    .filter(Boolean)
                                    .join(' · ')}
                            </p>
                        )}
                        <p className="font-semibold">Sales Receipt</p>
                        <p>Invoice Number: {viewing.invoice_number}</p>
                        <p>
                            Date: {new Date(viewing.sold_at).toLocaleString()}
                        </p>
                        <p>Customer: {customerName(viewing)}</p>
                        <p>Cashier: {cashierName(viewing)}</p>
                    </div>
                    <div className="my-2 border-t border-dashed border-foreground" />
                    <div className="mb-1 flex justify-between font-semibold">
                        <span>Item</span>
                        <span>Amount</span>
                    </div>
                    {viewing.items?.map((item) => (
                        <div
                            key={item.id}
                            className="flex justify-between gap-2"
                        >
                            <span className="wrap-break-words min-w-0">
                                {item.product_name} — ₱
                                {formatMoney(Number(item.unit_price))} ×{' '}
                                {item.quantity}
                            </span>
                            <span className="shrink-0 tabular-nums">
                                ₱{formatMoney(Number(item.line_total))}
                            </span>
                        </div>
                    ))}
                    <div className="my-2 border-t border-dashed border-foreground" />
                    <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span>₱{formatMoney(Number(viewing.subtotal))}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Discount</span>
                        <span>
                            ₱{formatMoney(Number(viewing.discount_total))}
                        </span>
                    </div>
                    <div className="flex justify-between">
                        <span>{vatLabel}</span>
                        <span>₱{formatMoney(Number(viewing.tax_total))}</span>
                    </div>
                    <div className="mt-1 flex justify-between text-sm font-bold">
                        <span>Total</span>
                        <span>₱{formatMoney(Number(viewing.total))}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Amount Paid</span>
                        <span>
                            ₱
                            {formatMoney(
                                Number(viewing.payments?.[0]?.amount ?? 0),
                            )}
                        </span>
                    </div>
                    <p className="wrap-break-words mt-3 text-center">
                        {store?.receipt_footer || 'Thank you!'}
                    </p>
                </div>
            )}
        </>
    );
}

Index.layout = {
    breadcrumbs: [
        {
            title: 'Sales History',
            href: '/admin/sales-history',
        },
    ],
};
