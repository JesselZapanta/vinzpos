import { Printer, ReceiptText } from 'lucide-react';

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
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { formatMoney } from '@/lib/format-money';
import type { Sale, StoreSetting } from '@/types/types';

import { cashierName, customerName, formatSoldAt, statusMeta } from './utils';

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    sale: Sale | null;
    store: StoreSetting | null;
};

export default function SaleViewDialog({
    open,
    onOpenChange,
    sale,
    store,
}: Props) {
    const taxRate = Number(store?.tax_rate ?? 0);
    const vatLabel = taxRate > 0 ? `VAT (${taxRate}%)` : 'VAT';

    return (
        <>
            <Dialog open={open} onOpenChange={onOpenChange}>
                <DialogContent className="dialog-scrollbar flex max-h-[90vh] flex-col overflow-hidden max-sm:overflow-y-auto sm:max-w-2xl">
                    <DialogHeader className="shrink-0">
                        <div className="flex items-start gap-3 text-left">
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                                <ReceiptText className="h-5 w-5" />
                            </span>
                            <div className="min-w-0">
                                <DialogTitle className="flex flex-wrap items-center gap-2">
                                    {sale?.invoice_number ?? 'Sale details'}
                                    {sale && (
                                        <span
                                            className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-wide uppercase ${statusMeta[sale.status].tone}`}
                                        >
                                            {statusMeta[sale.status].label}
                                        </span>
                                    )}
                                </DialogTitle>
                                <DialogDescription>
                                    Sale details rebuilt from the saved records.
                                </DialogDescription>
                            </div>
                        </div>
                    </DialogHeader>

                    {sale && (
                        <div className="grid grid-cols-1 gap-4 sm:min-h-0 sm:flex-1 sm:grid-cols-2">
                            <div className="flex min-h-0 flex-col rounded-xl border border-black/5 p-4 dark:border-white/5">
                                <div className="flex items-center justify-between gap-2">
                                    <h3 className="text-sm font-semibold">
                                        Sale items
                                    </h3>
                                    <Badge
                                        variant="secondary"
                                        className="shrink-0 tabular-nums"
                                    >
                                        {sale.items?.length ?? 0} item(s)
                                    </Badge>
                                </div>
                                <div className="mt-3 sm:min-h-0 sm:flex-1 sm:overflow-y-auto sm:pr-2">
                                    <Table className="[&_td]:px-2 [&_th]:px-2">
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
                                            {sale.items?.map((item) => (
                                                <TableRow key={item.id}>
                                                    <TableCell className="whitespace-normal">
                                                        {item.product_name}
                                                        <span className="block text-xs text-slate-500 dark:text-slate-400">
                                                            {item.sku}
                                                        </span>
                                                    </TableCell>
                                                    <TableCell>
                                                        {item.quantity}
                                                    </TableCell>
                                                    <TableCell className="text-right tabular-nums">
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
                                <div className="space-y-2 rounded-xl border border-black/5 bg-[#F7F8F4] p-3 text-sm dark:border-white/5 dark:bg-white/5">
                                    <div className="flex justify-between gap-3">
                                        <span className="text-slate-500 dark:text-slate-400">
                                            Invoice
                                        </span>
                                        <span className="truncate font-medium">
                                            {sale.invoice_number}
                                        </span>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <span className="text-slate-500 dark:text-slate-400">
                                            Date
                                        </span>
                                        <span className="truncate text-right">
                                            {formatSoldAt(sale.sold_at)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <span className="text-slate-500 dark:text-slate-400">
                                            Customer
                                        </span>
                                        <span className="truncate font-medium">
                                            {customerName(sale)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <span className="text-slate-500 dark:text-slate-400">
                                            Cashier
                                        </span>
                                        <span className="truncate font-medium">
                                            {cashierName(sale)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <span className="text-slate-500 dark:text-slate-400">
                                            Status
                                        </span>
                                        <span
                                            className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-wide uppercase ${statusMeta[sale.status].tone}`}
                                        >
                                            {statusMeta[sale.status].label}
                                        </span>
                                    </div>
                                </div>

                                <div className="space-y-2 rounded-xl border border-black/5 p-4 text-sm dark:border-white/5">
                                    <div className="flex justify-between gap-3">
                                        <span className="text-slate-500 dark:text-slate-400">
                                            Subtotal
                                        </span>
                                        <span className="tabular-nums">
                                            ₱
                                            {formatMoney(Number(sale.subtotal))}
                                        </span>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <span className="text-slate-500 dark:text-slate-400">
                                            Discount
                                        </span>
                                        <span className="tabular-nums">
                                            ₱
                                            {formatMoney(
                                                Number(sale.discount_total),
                                            )}
                                        </span>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <span className="text-slate-500 dark:text-slate-400">
                                            {vatLabel}
                                        </span>
                                        <span className="tabular-nums">
                                            ₱
                                            {formatMoney(
                                                Number(sale.tax_total),
                                            )}
                                        </span>
                                    </div>
                                    <div className="flex justify-between gap-3 border-t border-black/5 pt-2 font-semibold dark:border-white/5">
                                        <span>Total</span>
                                        <span className="tabular-nums">
                                            ₱{formatMoney(Number(sale.total))}
                                        </span>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <span className="text-slate-500 dark:text-slate-400">
                                            Amount paid
                                        </span>
                                        <span className="font-semibold tabular-nums">
                                            ₱
                                            {formatMoney(
                                                Number(
                                                    sale.payments?.[0]
                                                        ?.amount ?? 0,
                                                ),
                                            )}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    <DialogFooter className="shrink-0 border-t border-black/5 pt-4 dark:border-white/5">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            className="h-11 rounded-lg sm:h-10"
                        >
                            Close
                        </Button>
                        <Button
                            type="button"
                            disabled={!sale}
                            onClick={() => window.print()}
                            className="h-11 rounded-lg sm:h-10"
                        >
                            <Printer className="mr-1.5 h-4 w-4" />
                            Print receipt
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {sale && (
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
                        <p>Invoice Number: {sale.invoice_number}</p>
                        <p>Date: {formatSoldAt(sale.sold_at)}</p>
                        <p>Customer: {customerName(sale)}</p>
                        <p>Cashier: {cashierName(sale)}</p>
                    </div>
                    <div className="my-2 border-t border-dashed border-foreground" />
                    <div className="mb-1 flex justify-between font-semibold">
                        <span>Item</span>
                        <span>Amount</span>
                    </div>
                    {sale.items?.map((item) => (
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
                        <span>₱{formatMoney(Number(sale.subtotal))}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Discount</span>
                        <span>₱{formatMoney(Number(sale.discount_total))}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>{vatLabel}</span>
                        <span>₱{formatMoney(Number(sale.tax_total))}</span>
                    </div>
                    <div className="mt-1 flex justify-between text-sm font-bold">
                        <span>Total</span>
                        <span>₱{formatMoney(Number(sale.total))}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Amount Paid</span>
                        <span>
                            ₱
                            {formatMoney(
                                Number(sale.payments?.[0]?.amount ?? 0),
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
