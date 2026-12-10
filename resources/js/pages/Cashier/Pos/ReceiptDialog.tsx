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
import { formatMoney } from '@/lib/format-money';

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
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Complete Sale</DialogTitle>
                        <DialogDescription>
                            Review the sale and enter the amount received.
                        </DialogDescription>
                    </DialogHeader>

                    {receipt && (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="space-y-3 rounded-lg border p-4">
                                <div className="flex items-center justify-between gap-2">
                                    <h3 className="text-sm font-semibold">
                                        Sale items
                                    </h3>
                                    <Badge
                                        variant="secondary"
                                        className="shrink-0 tabular-nums"
                                    >
                                        {cartLabel}
                                    </Badge>
                                </div>
                                <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
                                    {receipt.items.map((item, index) => (
                                        <div
                                            key={`${item.name}-${item.unitPrice}-${index}`}
                                            className="flex items-start justify-between gap-3 text-sm"
                                        >
                                            <span className="min-w-0 flex-1 break-words">
                                                {item.name}
                                                <span className="ml-1 text-xs text-muted-foreground tabular-nums">
                                                    ₱
                                                    {formatMoney(
                                                        item.unitPrice,
                                                    )}{' '}
                                                    × {item.quantity}
                                                </span>
                                            </span>
                                            <span className="shrink-0 font-medium tabular-nums">
                                                ₱{formatMoney(item.lineTotal)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                                <div className="space-y-1.5 border-t pt-3 text-sm">
                                    <div className="flex justify-between gap-3">
                                        <span className="text-muted-foreground">
                                            Subtotal
                                        </span>
                                        <span className="tabular-nums">
                                            ₱{formatMoney(receipt.subtotal)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <span className="text-muted-foreground">
                                            Discount
                                        </span>
                                        <span className="tabular-nums">
                                            ₱{formatMoney(receipt.discount)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between gap-3 text-xs text-muted-foreground">
                                        <span>VAT included in price</span>
                                        <span className="tabular-nums">
                                            ₱{formatMoney(receipt.tax)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between gap-3 border-t pt-2 text-base font-semibold">
                                        <span>Total</span>
                                        <span className="tabular-nums">
                                            ₱{formatMoney(receipt.total)}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div className="space-y-2 rounded-lg border bg-muted/30 p-3 text-xs">
                                    <div className="flex justify-between gap-3">
                                        <span className="text-muted-foreground">
                                            Invoice
                                        </span>
                                        <span className="truncate font-medium">
                                            {receipt.number}
                                        </span>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <span className="text-muted-foreground">
                                            Date
                                        </span>
                                        <span className="truncate text-right">
                                            {receipt.date}
                                        </span>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <span className="text-muted-foreground">
                                            Customer
                                        </span>
                                        <span className="truncate font-medium">
                                            {receipt.customer}
                                        </span>
                                    </div>
                                </div>

                                <div className="space-y-2 rounded-lg border p-4">
                                    <label
                                        htmlFor="pos-received"
                                        className="text-sm font-medium"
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
                                            onReceivedChange(event.target.value)
                                        }
                                        placeholder="0.00"
                                        className="h-11 text-base tabular-nums"
                                    />
                                    <div className="flex justify-between gap-3 text-sm">
                                        <span className="text-muted-foreground">
                                            Change
                                        </span>
                                        <span className="font-semibold tabular-nums">
                                            ₱
                                            {formatMoney(
                                                Math.max(
                                                    Number(receivedAmount) -
                                                        receipt.total,
                                                    0,
                                                ),
                                            )}
                                        </span>
                                    </div>
                                    {Number(receivedAmount) < receipt.total && (
                                        <p className="text-xs text-destructive">
                                            Received amount must cover the
                                            total.
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    <DialogFooter className="gap-2 sm:justify-end">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onCancel}
                            className="min-h-11"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            onClick={onComplete}
                            disabled={!canCompleteSale || submitting}
                            className="min-h-11"
                        >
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
