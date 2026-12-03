import { Head } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { MoreHorizontal } from 'lucide-react';
import { toast } from 'sonner';

import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import type { Sale } from '@/types/types';

type DetailItem = {
    label: string;
    value: ReactNode;
};

const dialogClasses =
    'sm:max-w-4xl max-h-[90vh] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]';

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

const customerName = (sale?: Sale | null) => {
    if (!sale?.customer) {
        return 'Walk-in';
    }

    const name =
        `${sale.customer.first_name ?? ''} ${sale.customer.last_name ?? ''}`.trim();

    return name || 'Walk-in';
};

const cashierName = (sale?: Sale | null) => {
    if (!sale?.cashier) {
        return 'N/A';
    }

    return `${sale.cashier.first_name} ${sale.cashier.last_name}`.trim();
};

export default function Index() {
    const [sales, setSales] = useState<Sale[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);

    const [open, setOpen] = useState(false);
    const [mode, setMode] = useState<'void' | 'view' | 'reverse'>('void');
    const [saleSearch, setSaleSearch] = useState('');
    const [results, setResults] = useState<Sale[]>([]);
    const [searching, setSearching] = useState(false);
    const [loadingSale, setLoadingSale] = useState(false);
    const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [saving, setSaving] = useState(false);

    const getdata = async (pageNumber = 1, term = search) => {
        setLoading(true);

        try {
            const res = await axios.get('/admin/void-sales/getdata', {
                params: { page: pageNumber, search: term || undefined },
            });
            setSales(res.data.sales.data);
            setPage(res.data.sales.current_page);
            setLastPage(res.data.sales.last_page);
            setTotal(res.data.sales.total);
        } catch (error) {
            console.error('Error fetching sales:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timeout = setTimeout(() => getdata(1, search), 300);

        return () => clearTimeout(timeout);
    }, [search]);

    useEffect(() => {
        if (!open || mode !== 'void') {
            return;
        }

        const term = saleSearch.trim();

        if (term === '') {
            setResults([]);
            return;
        }

        const timeout = setTimeout(async () => {
            setSearching(true);

            try {
                const res = await axios.get('/admin/void-sales/search', {
                    params: { search: term },
                });
                setResults(res.data.sales);
            } catch (error: any) {
                toast.error(
                    error.response?.data?.message ?? 'Failed to search sales.',
                );
            } finally {
                setSearching(false);
            }
        }, 300);

        return () => clearTimeout(timeout);
    }, [saleSearch, open, mode]);

    const loadSale = async (
        sale: Sale,
        nextMode: 'void' | 'view' | 'reverse',
    ) => {
        setLoadingSale(true);

        try {
            const res = await axios.get(`/admin/void-sales/${sale.id}/show`);
            setSelectedSale(res.data.sale);
            setMode(nextMode);
            setErrors({});
            setOpen(true);
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ?? 'Failed to load sale.',
            );
        } finally {
            setLoadingSale(false);
        }
    };

    const openCreate = () => {
        setSelectedSale(null);
        setSaleSearch('');
        setResults([]);
        setMode('void');
        setErrors({});
        setOpen(true);
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();

        if (!selectedSale) {
            toast.error('Select a sale first.');
            return;
        }

        setErrors({});
        setSaving(true);

        try {
            let res;

            if (mode === 'reverse') {
                res = await axios.post(
                    `/admin/void-sales/${selectedSale.id}/reverse`,
                );
            } else {
                res = await axios.post('/admin/void-sales', {
                    sale_id: selectedSale.id,
                });
            }

            toast.success(res.data.message);
            setOpen(false);
            await getdata(1, search);
        } catch (error: any) {
            setErrors(error.response?.data?.errors ?? {});
            toast.error(
                error.response?.data?.message ?? 'Failed to update sale.',
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <>
            <Head title="Void Sales">
                <meta name="robots" content="noindex, nofollow" />
            </Head>
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between gap-4 rounded-md border border-sidebar-border/70 p-4 dark:border-sidebar-border">
                    <Input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search invoice, customer or product..."
                        className="max-w-xs"
                        aria-label="Search sales"
                    />
                    <Button variant="default" onClick={openCreate}>
                        Add New
                    </Button>
                </div>
                <div className="rounded-md border border-sidebar-border/70 p-4 dark:border-sidebar-border">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableCaption>List of Voided Sales</TableCaption>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[100px]">
                                        ID
                                    </TableHead>
                                    <TableHead>Invoice Number</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Customer</TableHead>
                                    <TableHead>Cashier</TableHead>
                                    <TableHead>Items</TableHead>
                                    <TableHead>Total</TableHead>
                                    <TableHead>Returns</TableHead>
                                    <TableHead className="text-right">
                                        Actions
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={9}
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
                                                {sale.id}
                                            </TableCell>
                                            <TableCell>
                                                {sale.invoice_number}
                                            </TableCell>
                                            <TableCell>
                                                {new Date(
                                                    sale.sold_at,
                                                ).toLocaleString()}
                                            </TableCell>
                                            <TableCell>
                                                {customerName(sale)}
                                            </TableCell>
                                            <TableCell>
                                                {cashierName(sale)}
                                            </TableCell>
                                            <TableCell>
                                                {sale.items_count ?? 0}
                                            </TableCell>
                                            <TableCell>
                                                ₱
                                                {formatMoney(
                                                    Number(sale.total),
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                {(sale.returns_count ?? 0) >
                                                0 ? (
                                                    <Badge variant="destructive">
                                                        Has returns
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="outline">
                                                        None
                                                    </Badge>
                                                )}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger
                                                        asChild
                                                    >
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-9 w-9"
                                                            aria-label={`Actions for ${sale.invoice_number}`}
                                                        >
                                                            <MoreHorizontal className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem
                                                            onSelect={() =>
                                                                loadSale(
                                                                    sale,
                                                                    'view',
                                                                )
                                                            }
                                                        >
                                                            View
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            disabled={
                                                                sale.status !==
                                                                    'voided' ||
                                                                (sale.returns_count ??
                                                                    0) > 0 ||
                                                                loadingSale
                                                            }
                                                            onSelect={() =>
                                                                loadSale(
                                                                    sale,
                                                                    'reverse',
                                                                )
                                                            }
                                                        >
                                                            Reverse
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell
                                            colSpan={9}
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
                                    onClick={() => getdata(page - 1, search)}
                                >
                                    Previous
                                </Button>
                                <Button
                                    variant="outline"
                                    disabled={page >= lastPage || loading}
                                    onClick={() => getdata(page + 1, search)}
                                >
                                    Next
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className={dialogClasses}>
                    <DialogHeader>
                        <DialogTitle>
                            {mode === 'reverse'
                                ? 'Reverse Void'
                                : mode === 'view'
                                  ? 'Sale Details'
                                  : 'Void Sale'}
                        </DialogTitle>
                        <DialogDescription>
                            {mode === 'reverse'
                                ? 'Confirm to restore this sale to completed and reverse the stock.'
                                : mode === 'view'
                                  ? 'Sale details from the saved records.'
                                  : 'Search for a sale by invoice, customer or product, then confirm the void.'}
                        </DialogDescription>
                    </DialogHeader>
                    {mode === 'void' && (
                        <div className="space-y-2">
                            <Label htmlFor="void-sale-search">
                                Search Sale
                            </Label>
                            <Input
                                id="void-sale-search"
                                type="search"
                                value={saleSearch}
                                onChange={(e) => setSaleSearch(e.target.value)}
                                placeholder="Invoice, customer or product..."
                            />
                            {searching && (
                                <div className="flex justify-center py-4">
                                    <Spinner />
                                </div>
                            )}
                            {!searching && results.length > 0 && (
                                <div className="max-h-48 space-y-2 overflow-y-auto rounded-md border p-2">
                                    {results.map((sale) => (
                                        <button
                                            key={sale.id}
                                            type="button"
                                            onClick={() =>
                                                loadSale(sale, 'void')
                                            }
                                            className="w-full rounded-md border px-3 py-2 text-left text-sm transition-colors hover:bg-accent"
                                        >
                                            <span className="block truncate font-medium">
                                                {sale.invoice_number}
                                            </span>
                                            <span className="block truncate text-xs text-muted-foreground">
                                                {customerName(sale)} ·{' '}
                                                {cashierName(sale)} · ₱
                                                {formatMoney(
                                                    Number(sale.total),
                                                )}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            )}
                            {!searching &&
                                saleSearch.trim() !== '' &&
                                results.length === 0 && (
                                    <p className="py-4 text-center text-sm text-muted-foreground">
                                        No completed sales found.
                                    </p>
                                )}
                            <InputError message={errors.sale_id?.[0]} />
                        </div>
                    )}

                    {loadingSale && (
                        <div className="flex justify-center py-4">
                            <Spinner />
                        </div>
                    )}

                    {selectedSale && !loadingSale && (
                        <form onSubmit={handleSubmit} className="space-y-4">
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
                                        value: customerName(selectedSale),
                                    },
                                    {
                                        label: 'Cashier',
                                        value: cashierName(selectedSale),
                                    },
                                    {
                                        label: 'Items',
                                        value: selectedSale.items?.length ?? 0,
                                    },
                                    {
                                        label: 'Total',
                                        value: `₱${formatMoney(Number(selectedSale.total))}`,
                                    },
                                    {
                                        label: 'Returns',
                                        value:
                                            (selectedSale.returns_count ?? 0) >
                                            0
                                                ? 'Has returns'
                                                : 'None',
                                    },
                                    {
                                        label: 'Status',
                                        value: selectedSale.status,
                                    },
                                ]}
                            />

                            <div className="space-y-2">
                                <h3 className="text-sm font-semibold">
                                    Sale Items
                                </h3>
                                <div className="overflow-x-auto">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Item</TableHead>
                                                <TableHead>Price</TableHead>
                                                <TableHead>Qty</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {selectedSale.items?.map((item) => (
                                                <TableRow key={item.id}>
                                                    <TableCell>
                                                        {item.product_name}
                                                        <span className="block text-xs text-muted-foreground">
                                                            {item.sku}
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
                                                        {item.quantity}
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                                <InputError message={errors.sale?.[0]} />
                            </div>

                            {mode !== 'view' && (
                                <p className="rounded-md border bg-muted/30 p-3 text-sm text-muted-foreground">
                                    {mode === 'reverse'
                                        ? 'Reversing restores the sale to completed and deducts the stock that was returned by the void.'
                                        : 'Voiding restores stock and keeps the sale, payments and movements for audit. Sales with returns cannot be voided.'}
                                </p>
                            )}

                            <DialogFooter>
                                <Button
                                    type="button"
                                    variant="secondary"
                                    onClick={() => setOpen(false)}
                                    disabled={saving}
                                >
                                    {mode === 'view' ? 'Close' : 'Cancel'}
                                </Button>
                                {mode !== 'view' && (
                                    <Button
                                        type="submit"
                                        variant={
                                            mode === 'reverse'
                                                ? 'default'
                                                : 'destructive'
                                        }
                                        disabled={
                                            saving ||
                                            (mode === 'reverse'
                                                ? selectedSale.status !==
                                                  'voided'
                                                : selectedSale.status !==
                                                  'completed') ||
                                            (selectedSale.returns_count ?? 0) >
                                                0
                                        }
                                    >
                                        {mode === 'reverse'
                                            ? 'Reverse Void'
                                            : 'Void Sale'}
                                    </Button>
                                )}
                            </DialogFooter>
                        </form>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}

Index.layout = {
    breadcrumbs: [
        {
            title: 'List of Voided Sales',
            href: '/admin/void-sales',
        },
    ],
};
