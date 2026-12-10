import axios from 'axios';
import { Search, Undo2 } from 'lucide-react';
import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import InputError from '@/components/input-error';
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
import { Spinner } from '@/components/ui/spinner';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { formatMoney } from '@/lib/format-money';
import type { Sale } from '@/types/types';

import DetailCard from './DetailCard';
import { cashierName, customerName, formatSoldAt } from './utils';

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onVoided: () => void;
};

export default function NewVoidDialog({ open, onOpenChange, onVoided }: Props) {
    const [saleSearch, setSaleSearch] = useState('');
    const [results, setResults] = useState<Sale[]>([]);
    const [searching, setSearching] = useState(false);
    const [loadingSale, setLoadingSale] = useState(false);
    const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!open) {
            return;
        }

        setSaleSearch('');
        setResults([]);
        setSelectedSale(null);
        setErrors({});
        setSearching(false);
    }, [open]);

    useEffect(() => {
        if (!open) {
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
                const response = await axios.get('/admin/void-sales/search', {
                    params: { search: term },
                });
                setResults(response.data.sales);
            } catch (error: any) {
                toast.error(
                    error.response?.data?.message ?? 'Failed to search sales.',
                );
            } finally {
                setSearching(false);
            }
        }, 300);

        return () => clearTimeout(timeout);
    }, [saleSearch, open]);

    const loadSale = async (sale: Sale) => {
        setLoadingSale(true);

        try {
            const response = await axios.get(
                `/admin/void-sales/${sale.id}/show`,
            );
            setSelectedSale(response.data.sale);
            setErrors({});
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ?? 'Failed to load sale.',
            );
        } finally {
            setLoadingSale(false);
        }
    };

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();

        if (!selectedSale) {
            toast.error('Select a sale first.');

            return;
        }

        setErrors({});
        setSaving(true);

        try {
            const response = await axios.post('/admin/void-sales', {
                sale_id: selectedSale.id,
            });

            toast.success(response.data.message);
            onOpenChange(false);
            onVoided();
        } catch (error: any) {
            setErrors(error.response?.data?.errors ?? {});
            toast.error(
                error.response?.data?.message ?? 'Failed to void the sale.',
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="dialog-scrollbar max-h-[90vh] overflow-y-auto sm:max-w-3xl">
                <DialogHeader>
                    <div className="flex items-start gap-3 text-left">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">
                            <Undo2 className="h-5 w-5" />
                        </span>
                        <div>
                            <DialogTitle>Void a sale</DialogTitle>
                            <DialogDescription>
                                Search completed sales by invoice, customer, or
                                product, then confirm the void.
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="space-y-2">
                        <Label htmlFor="void-sale-search">
                            Find a completed sale
                        </Label>
                        <div className="relative">
                            <Search
                                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                                aria-hidden="true"
                            />
                            <Input
                                id="void-sale-search"
                                type="search"
                                value={saleSearch}
                                onChange={(event) =>
                                    setSaleSearch(event.target.value)
                                }
                                placeholder="Invoice, customer, or product"
                                autoFocus
                                className="h-10 rounded-lg border-black/10 bg-[#F7F8F4] pl-9 text-sm shadow-none dark:border-white/10 dark:bg-white/5"
                            />
                        </div>

                        {searching && (
                            <div className="flex items-center gap-2 rounded-xl border border-black/5 bg-[#F7F8F4] px-3.5 py-3 text-xs text-slate-500 dark:border-white/5 dark:bg-white/5 dark:text-slate-400">
                                <Spinner />
                                Searching completed sales…
                            </div>
                        )}

                        {!searching && results.length > 0 && (
                            <div className="max-h-52 space-y-1.5 overflow-y-auto rounded-xl border border-black/5 bg-[#F7F8F4] p-2 dark:border-white/5 dark:bg-white/5">
                                {results.map((sale) => (
                                    <button
                                        key={sale.id}
                                        type="button"
                                        onClick={() => void loadSale(sale)}
                                        disabled={loadingSale}
                                        className="w-full rounded-lg border border-black/5 bg-card px-3 py-2 text-left text-sm transition-colors hover:bg-[#EDF3FF] disabled:opacity-60 dark:border-white/5 dark:hover:bg-white/5"
                                    >
                                        <span className="flex items-center justify-between gap-2">
                                            <span className="truncate font-medium">
                                                {sale.invoice_number}
                                            </span>
                                            <span className="shrink-0 tabular-nums">
                                                ₱
                                                {formatMoney(
                                                    Number(sale.total),
                                                )}
                                            </span>
                                        </span>
                                        <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                                            {customerName(sale)} ·{' '}
                                            {cashierName(sale)}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        )}

                        {!searching &&
                            saleSearch.trim() !== '' &&
                            results.length === 0 && (
                                <div className="flex items-center gap-2 rounded-xl border border-black/5 bg-[#F7F8F4] px-3.5 py-3 text-xs text-slate-500 dark:border-white/5 dark:bg-white/5 dark:text-slate-400">
                                    <ShieldAlertIcon />
                                    No completed sales found.
                                </div>
                            )}

                        <InputError message={errors.sale_id?.[0]} />
                    </div>

                    {loadingSale && (
                        <div className="flex items-center gap-2 rounded-xl border border-black/5 bg-[#F7F8F4] px-3.5 py-3 text-xs text-slate-500 dark:border-white/5 dark:bg-white/5 dark:text-slate-400">
                            <Spinner />
                            Loading sale details…
                        </div>
                    )}

                    {selectedSale && !loadingSale && (
                        <div className="space-y-4">
                            <DetailCard
                                title="Sale details"
                                items={[
                                    {
                                        label: 'Invoice',
                                        value: selectedSale.invoice_number,
                                    },
                                    {
                                        label: 'Date',
                                        value: formatSoldAt(
                                            selectedSale.sold_at,
                                        ),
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
                                        value:
                                            selectedSale.status
                                                .charAt(0)
                                                .toUpperCase() +
                                            selectedSale.status.slice(1),
                                    },
                                ]}
                            />

                            <div className="space-y-2">
                                <h3 className="text-sm font-semibold">
                                    Sale items
                                </h3>
                                <div className="overflow-x-auto rounded-xl border border-black/5 dark:border-white/5">
                                    <Table className="[&_td]:px-2 [&_th]:px-2">
                                        <TableHeader>
                                            <TableRow className="border-black/5 bg-[#F7F8F4] hover:bg-[#F7F8F4] dark:border-white/5 dark:bg-white/5 dark:hover:bg-white/5">
                                                <TableHead>Item</TableHead>
                                                <TableHead>Price</TableHead>
                                                <TableHead>Qty</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {selectedSale.items?.map((item) => (
                                                <TableRow
                                                    key={item.id}
                                                    className="border-black/5 dark:border-white/5"
                                                >
                                                    <TableCell className="whitespace-normal">
                                                        <p className="text-sm font-medium">
                                                            {item.product_name}
                                                        </p>
                                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                                            {item.sku}
                                                        </p>
                                                    </TableCell>
                                                    <TableCell className="text-sm tabular-nums">
                                                        ₱
                                                        {formatMoney(
                                                            Number(
                                                                item.unit_price,
                                                            ),
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="text-sm tabular-nums">
                                                        {item.quantity}
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                                <InputError message={errors.sale?.[0]} />
                            </div>

                            <p className="rounded-xl border border-amber-200/60 bg-amber-50 p-3 text-xs leading-relaxed text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">
                                Voiding restores stock and keeps the sale,
                                payments, and movements for audit. Sales with
                                returns cannot be voided.
                            </p>
                        </div>
                    )}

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
                        {selectedSale && (
                            <Button
                                type="submit"
                                variant="destructive"
                                disabled={
                                    saving ||
                                    selectedSale.status !== 'completed' ||
                                    (selectedSale.returns_count ?? 0) > 0
                                }
                                className="h-10 rounded-lg"
                            >
                                {saving && <Spinner />}
                                Void sale
                            </Button>
                        )}
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function ShieldAlertIcon() {
    return (
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-muted text-muted-foreground">
            <Undo2 className="h-3.5 w-3.5" />
        </span>
    );
}
