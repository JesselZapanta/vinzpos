import { ReceiptText } from 'lucide-react';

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
import { formatMoney } from '@/lib/format-money';
import { cn } from '@/lib/utils';

import type { ReceiptData, StoreInfo } from './types';

type ReceiptDialogProps = {
    receipt: ReceiptData | null;
    receivedAmount: string;
    canCompleteSale: boolean;
    submitting: boolean;
    cartLabel: string;
    store: StoreInfo | null;
    onReceivedChange: (value: string) => void;
    onCancel: () => void;
    onComplete: () => void;
};

export default function ReceiptDialog({
    receipt,
    receivedAmount,
    canCompleteSale,
    submitting,
    cartLabel,
    store,
    onReceivedChange,
    onCancel,
    onComplete,
}: ReceiptDialogProps) {
    const cityLine = [store?.city, store?.province, store?.postal_code]
        .filter(Boolean)
        .join(' ');
    const addressLines = [
        store?.address_line1,
        store?.address_line2,
        cityLine,
        store?.country,
    ].filter(Boolean);
    const contactLine = [store?.phone, store?.email]
        .filter(Boolean)
        .join(' · ');
    const storeTaxRate = Number(store?.tax_rate ?? 0);
    let vatLabel = 'VAT';

    if (storeTaxRate > 0) {
        vatLabel = `VAT (${storeTaxRate}%)`;
    }

    let completeLabel = 'Complete & Print';

    if (submitting) {
        completeLabel = 'Processing...';
    }

    const received = Number(receivedAmount);
    const change = receipt ? Math.max(received - receipt.total, 0) : 0;
    const isShort =
        receipt !== null && receivedAmount !== '' && received < receipt.total;

    return (
        <>
            <Dialog
                open={receipt !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        onCancel();
                    }
                }}
            >
                <DialogContent className="dialog-scrollbar max-h-[92svh] gap-0 overflow-y-auto p-0 sm:max-w-2xl">
                    <DialogHeader className="gap-0 border-b border-black/5 bg-card px-4 py-4 pr-10 sm:px-6 dark:border-white/5 dark:bg-card">
                        <div className="flex items-start gap-3">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                                <ReceiptText
                                    className="h-5 w-5"
                                    aria-hidden="true"
                                />
                            </span>
                            <div className="min-w-0">
                                <DialogTitle className="text-lg">
                                    Complete sale
                                </DialogTitle>
                                <DialogDescription>
                                    Review the sale and enter the amount
                                    received.
                                </DialogDescription>
                            </div>
                        </div>
                    </DialogHeader>

                    {receipt && (
                        <div className="space-y-3 px-4 py-4 sm:px-6">
                            <div className="relative overflow-hidden rounded-xl border border-black/5 bg-linear-to-br from-[#F7FAFF] via-white to-[#FFFDF5] p-4 dark:border-white/5 dark:bg-card dark:bg-none">
                                <div
                                    className="pointer-events-none absolute -top-12 -right-8 h-32 w-32 rounded-full bg-[#0B4EA2]/10 dark:bg-[#93C5FD]/10"
                                    aria-hidden="true"
                                />
                                <div className="relative flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                                    <div className="min-w-0">
                                        <p className="text-[10px] font-semibold tracking-[0.18em] text-[#0B4EA2] uppercase dark:text-[#93C5FD]">
                                            Amount due
                                        </p>
                                        <p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">
                                            ₱{formatMoney(receipt.total)}
                                        </p>
                                        <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
                                            {receipt.number} · {receipt.date}
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="rounded-full bg-[#EDF3FF] px-2.5 py-1 text-[10px] font-semibold text-[#0B4EA2] tabular-nums dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                                            {cartLabel}
                                        </span>
                                        <span className="rounded-full bg-[#FFF4C2] px-2.5 py-1 text-[10px] font-semibold text-[#0B1220] dark:bg-[#FFD400]/15 dark:text-[#FFD400]">
                                            Cash payment
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div className="order-2 space-y-3 rounded-xl border border-black/5 bg-card p-4 sm:order-1 dark:border-white/5">
                                    <div className="flex items-center justify-between gap-2">
                                        <h3 className="text-sm font-semibold">
                                            Sale items
                                        </h3>
                                        <span className="rounded-full bg-[#F7F8F4] px-2 py-0.5 text-[10px] font-medium text-slate-500 tabular-nums dark:bg-white/5 dark:text-slate-400">
                                            {receipt.items.length}{' '}
                                            {receipt.items.length === 1
                                                ? 'line'
                                                : 'lines'}
                                        </span>
                                    </div>
                                    <div className="max-h-52 space-y-2.5 overflow-y-auto pr-1">
                                        {receipt.items.map((item, index) => (
                                            <div
                                                key={`${item.name}-${item.unitPrice}-${index}`}
                                                className="flex items-start justify-between gap-3 text-sm"
                                            >
                                                <span className="min-w-0 flex-1 break-words">
                                                    {item.name}
                                                    <span className="mt-0.5 block text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                                                        ₱
                                                        {formatMoney(
                                                            item.unitPrice,
                                                        )}{' '}
                                                        × {item.quantity}
                                                    </span>
                                                </span>
                                                <span className="shrink-0 font-medium tabular-nums">
                                                    ₱
                                                    {formatMoney(
                                                        item.lineTotal,
                                                    )}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="space-y-1.5 border-t border-black/5 pt-3 text-sm dark:border-white/5">
                                        <div className="flex justify-between gap-3">
                                            <span className="text-slate-500 dark:text-slate-400">
                                                Subtotal
                                            </span>
                                            <span className="tabular-nums">
                                                ₱{formatMoney(receipt.subtotal)}
                                            </span>
                                        </div>
                                        <div className="flex justify-between gap-3">
                                            <span className="text-slate-500 dark:text-slate-400">
                                                Discount
                                            </span>
                                            <span className="tabular-nums">
                                                ₱{formatMoney(receipt.discount)}
                                            </span>
                                        </div>
                                        <div className="flex justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
                                            <span>VAT included in price</span>
                                            <span className="tabular-nums">
                                                ₱{formatMoney(receipt.tax)}
                                            </span>
                                        </div>
                                        <div className="flex justify-between gap-3 border-t border-black/5 pt-2 text-base font-semibold dark:border-white/5">
                                            <span>Total</span>
                                            <span className="tabular-nums">
                                                ₱{formatMoney(receipt.total)}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="order-1 space-y-3 sm:order-2">
                                    <div className="space-y-2 rounded-xl border border-black/5 bg-[#F7F8F4]/80 p-3 text-xs dark:border-white/5 dark:bg-white/5">
                                        <div className="flex justify-between gap-3">
                                            <span className="text-slate-500 dark:text-slate-400">
                                                Invoice
                                            </span>
                                            <span className="truncate font-medium">
                                                {receipt.number}
                                            </span>
                                        </div>
                                        <div className="flex justify-between gap-3">
                                            <span className="text-slate-500 dark:text-slate-400">
                                                Date
                                            </span>
                                            <span className="truncate text-right">
                                                {receipt.date}
                                            </span>
                                        </div>
                                        <div className="flex justify-between gap-3">
                                            <span className="text-slate-500 dark:text-slate-400">
                                                Customer
                                            </span>
                                            <span className="truncate font-medium">
                                                {receipt.customer}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="space-y-2 rounded-xl border border-black/5 bg-card p-4 dark:border-white/5">
                                        <label
                                            htmlFor="pos-received"
                                            className="text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400"
                                        >
                                            Received
                                        </label>
                                        <Input
                                            id="pos-received"
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            inputMode="decimal"
                                            value={receivedAmount}
                                            onChange={(event) =>
                                                onReceivedChange(
                                                    event.target.value,
                                                )
                                            }
                                            placeholder="0.00"
                                            className="h-12 rounded-lg border-black/10 bg-[#F7F8F4] text-lg font-semibold tabular-nums shadow-none dark:border-white/10 dark:bg-white/5"
                                        />
                                        <div className="flex items-center justify-between gap-3 text-sm">
                                            <span className="text-slate-500 dark:text-slate-400">
                                                Change
                                            </span>
                                            <span
                                                className={cn(
                                                    'rounded-md px-2 py-0.5 font-semibold tabular-nums',
                                                    receivedAmount === '' ||
                                                        isShort
                                                        ? 'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400'
                                                        : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
                                                )}
                                            >
                                                ₱{formatMoney(change)}
                                            </span>
                                        </div>
                                        {isShort && (
                                            <p className="text-xs text-destructive">
                                                Received amount must cover the
                                                total.
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    <DialogFooter className="sticky bottom-0 z-10 flex-col gap-2 border-t border-black/5 bg-card px-4 py-3 sm:flex-row sm:justify-end sm:px-6 dark:border-white/5 dark:bg-card">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onCancel}
                            className="h-11 w-full rounded-lg border-black/10 shadow-sm sm:w-auto dark:border-white/10"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            onClick={onComplete}
                            disabled={!canCompleteSale || submitting}
                            className="h-11 w-full rounded-lg bg-[#0B1220] px-4 text-white shadow-sm hover:bg-[#0B4EA2] sm:w-auto dark:bg-white dark:text-[#0B1220] dark:hover:bg-[#93C5FD]"
                        >
                            <ReceiptText
                                className="mr-2 h-4 w-4"
                                aria-hidden="true"
                            />
                            {completeLabel}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {receipt && (
                <div className="print-receipt hidden font-mono text-[11px] leading-tight">
                    <div className="space-y-0.5 text-center">
                        <p className="text-sm font-bold">
                            {store?.store_name ?? 'Store'}
                        </p>
                        {addressLines.map((line) => (
                            <p key={line}>{line}</p>
                        ))}
                        {store?.tin && <p>TIN: {store.tin}</p>}
                        {contactLine && <p>{contactLine}</p>}
                        <p className="font-semibold">Sales Receipt</p>
                        <p>Invoice Number: {receipt.number}</p>
                        <p>Date: {receipt.date}</p>
                        <p>Customer: {receipt.customer}</p>
                        <p>Cashier: {receipt.cashier}</p>
                    </div>
                    <div className="my-2 border-t border-dashed border-foreground" />
                    <div className="mb-1 flex justify-between gap-2 font-semibold">
                        <span>Item</span>
                        <span>Amount</span>
                    </div>
                    {receipt.items.map((item, index) => (
                        <div
                            key={`${item.name}-${item.unitPrice}-${index}`}
                            className="flex justify-between gap-2"
                        >
                            <span className="min-w-0 break-words">
                                {item.name} — ₱{formatMoney(item.unitPrice)} ×{' '}
                                {item.quantity}
                            </span>
                            <span className="shrink-0 tabular-nums">
                                ₱{formatMoney(item.lineTotal)}
                            </span>
                        </div>
                    ))}
                    <div className="my-2 border-t border-dashed border-foreground" />
                    <div className="flex justify-between gap-2">
                        <span>Subtotal</span>
                        <span className="tabular-nums">
                            ₱{formatMoney(receipt.subtotal)}
                        </span>
                    </div>
                    <div className="flex justify-between gap-2">
                        <span>Discount</span>
                        <span className="tabular-nums">
                            ₱{formatMoney(receipt.discount)}
                        </span>
                    </div>
                    <div className="flex justify-between gap-2">
                        <span>{vatLabel}</span>
                        <span className="tabular-nums">
                            ₱{formatMoney(receipt.tax)}
                        </span>
                    </div>
                    <div className="mt-1 flex justify-between gap-2 text-sm font-bold">
                        <span>Total</span>
                        <span className="tabular-nums">
                            ₱{formatMoney(receipt.total)}
                        </span>
                    </div>
                    <div className="my-2 border-t border-dashed border-foreground" />
                    <div className="flex justify-between gap-2">
                        <span>Received</span>
                        <span className="tabular-nums">
                            ₱{formatMoney(Number(receivedAmount))}
                        </span>
                    </div>
                    <div className="flex justify-between gap-2">
                        <span>Change</span>
                        <span className="tabular-nums">
                            ₱
                            {formatMoney(
                                Math.max(
                                    Number(receivedAmount) - receipt.total,
                                    0,
                                ),
                            )}
                        </span>
                    </div>
                    <p className="mt-3 text-center break-words">
                        {store?.receipt_footer || 'Thank you!'}
                    </p>
                </div>
            )}
        </>
    );
}
