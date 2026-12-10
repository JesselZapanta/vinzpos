import { RotateCcw, Undo2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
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
    sale: Sale | null;
    mode: 'view' | 'reverse';
    busy: boolean;
    onReverse: () => void;
};

export default function VoidSaleDetailDialog({
    open,
    onOpenChange,
    sale,
    mode,
    busy,
    onReverse,
}: Props) {
    const returns = sale?.returns_count ?? 0;
    const canReverse = returns === 0 && sale?.status === 'voided';
    const isReverse = mode === 'reverse';

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="dialog-scrollbar max-h-[90vh] overflow-y-auto sm:max-w-3xl">
                <DialogHeader>
                    <div className="flex items-start gap-3 text-left">
                        <span
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                                isReverse
                                    ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300'
                                    : 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300'
                            }`}
                        >
                            {isReverse ? (
                                <RotateCcw className="h-5 w-5" />
                            ) : (
                                <Undo2 className="h-5 w-5" />
                            )}
                        </span>
                        <div className="min-w-0">
                            <DialogTitle>
                                {isReverse
                                    ? 'Reverse void'
                                    : (sale?.invoice_number ?? 'Void sale')}
                            </DialogTitle>
                            <DialogDescription>
                                {isReverse
                                    ? 'Confirm to restore this sale to completed and deduct the stock that the void restored.'
                                    : 'Sale details from the saved records.'}
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                {sale && (
                    <div className="space-y-4">
                        <DetailCard
                            title="Sale details"
                            items={[
                                {
                                    label: 'Invoice',
                                    value: sale.invoice_number,
                                },
                                {
                                    label: 'Date',
                                    value: formatSoldAt(sale.sold_at),
                                },
                                {
                                    label: 'Customer',
                                    value: customerName(sale),
                                },
                                {
                                    label: 'Cashier',
                                    value: cashierName(sale),
                                },
                                {
                                    label: 'Items',
                                    value: sale.items?.length ?? 0,
                                },
                                {
                                    label: 'Total',
                                    value: `₱${formatMoney(Number(sale.total))}`,
                                },
                                {
                                    label: 'Returns',
                                    value: returns > 0 ? 'Has returns' : 'None',
                                },
                                {
                                    label: 'Status',
                                    value:
                                        sale.status.charAt(0).toUpperCase() +
                                        sale.status.slice(1),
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
                                        {sale.items?.map((item) => (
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
                                                        Number(item.unit_price),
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
                        </div>

                        {isReverse ? (
                            <p className="rounded-xl border border-amber-200/60 bg-amber-50 p-3 text-xs leading-relaxed text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">
                                Reversing restores the sale to completed and
                                deducts the stock that the void added. Sales
                                with returns cannot be reversed.
                            </p>
                        ) : (
                            <p className="rounded-xl border border-rose-200/60 bg-rose-50 p-3 text-xs leading-relaxed text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-200">
                                This sale is voided. Stock and audit records are
                                preserved; reversing is only available while
                                there are no returns.
                            </p>
                        )}
                    </div>
                )}

                <DialogFooter className="border-t border-black/5 pt-4 dark:border-white/5">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        disabled={busy}
                        className="h-10 rounded-lg"
                    >
                        {isReverse ? 'Cancel' : 'Close'}
                    </Button>
                    {isReverse && (
                        <Button
                            type="button"
                            onClick={onReverse}
                            disabled={busy || !canReverse}
                            className="h-10 rounded-lg"
                        >
                            {busy && <Spinner />}
                            Reverse void
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
