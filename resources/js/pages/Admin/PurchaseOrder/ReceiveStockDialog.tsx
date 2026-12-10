import axios from 'axios';
import { PackageCheck } from 'lucide-react';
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
import type { PurchaseOrder } from '@/types/types';

const fieldClassName =
    'h-10 rounded-lg border-black/10 bg-[#F7F8F4] text-right text-sm tabular-nums shadow-none dark:border-white/10 dark:bg-white/5';

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    order: PurchaseOrder | null;
    onReceived: () => void;
};

export default function ReceiveStockDialog({
    open,
    onOpenChange,
    order,
    onReceived,
}: Props) {
    const [prices, setPrices] = useState<Record<number, string>>({});
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [receiving, setReceiving] = useState(false);

    useEffect(() => {
        if (!open || !order) {
            return;
        }

        const next: Record<number, string> = {};

        for (const item of order.items) {
            next[item.id] = String(item.product?.selling_price ?? '');
        }

        setPrices(next);
        setErrors({});
    }, [open, order]);

    const confirmReceive = async () => {
        if (!order) {
            return;
        }

        const payloadItems = order.items.map((item) => ({
            purchase_order_item_id: item.id,
            selling_price: Number(prices[item.id] ?? ''),
        }));

        const hasInvalidPrice = payloadItems.some(
            (item) =>
                !Number.isFinite(item.selling_price) || item.selling_price < 0,
        );

        if (hasInvalidPrice) {
            toast.error('Enter a selling price for every item.');
            return;
        }

        setErrors({});
        setReceiving(true);

        try {
            const response = await axios.post(
                `/admin/purchase-orders/${order.id}/receive`,
                { items: payloadItems },
            );

            toast.success(response.data.message);
            onOpenChange(false);
            onReceived();
        } catch (error: any) {
            if (error.response?.status === 422) {
                setErrors(error.response.data.errors ?? {});
            }

            toast.error(
                error.response?.data?.message ??
                    'Failed to receive purchase order.',
            );
        } finally {
            setReceiving(false);
        }
    };

    const hasEmptyPrice =
        order?.items.some(
            (item) => prices[item.id] === undefined || prices[item.id] === '',
        ) ?? false;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="dialog-scrollbar max-h-[90vh] overflow-y-auto sm:max-w-3xl">
                <DialogHeader>
                    <div className="flex items-start gap-3 text-left">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300">
                            <PackageCheck className="h-5 w-5" />
                        </span>
                        <div>
                            <DialogTitle>Receive stock</DialogTitle>
                            <DialogDescription>
                                Confirm the selling price for each item. New
                                batches will use these prices.
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                {order && (
                    <div className="space-y-4">
                        <div className="rounded-xl border border-black/5 bg-[#F7F8F4] px-3.5 py-3 text-sm dark:border-white/5 dark:bg-white/5">
                            <p className="font-medium">{order.po_number}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                {order.supplier?.name ?? 'Unknown supplier'} ·{' '}
                                {order.items.length}{' '}
                                {order.items.length === 1 ? 'item' : 'items'}
                            </p>
                        </div>

                        <div className="overflow-x-auto rounded-xl border border-black/5 dark:border-white/5">
                            <Table>
                                <TableHeader>
                                    <TableRow className="border-black/5 bg-[#F7F8F4] hover:bg-[#F7F8F4] dark:border-white/5 dark:bg-white/5 dark:hover:bg-white/5">
                                        <TableHead>Product</TableHead>
                                        <TableHead>Qty</TableHead>
                                        <TableHead>Unit cost</TableHead>
                                        <TableHead>Selling price</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {order.items.map((item) => (
                                        <TableRow
                                            key={item.id}
                                            className="border-black/5 dark:border-white/5"
                                        >
                                            <TableCell>
                                                <p className="text-sm font-medium">
                                                    {item.product?.name ??
                                                        'N/A'}
                                                </p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                                    {item.product?.sku ?? 'N/A'}
                                                </p>
                                            </TableCell>
                                            <TableCell className="text-sm tabular-nums">
                                                {item.quantity}
                                            </TableCell>
                                            <TableCell className="text-sm tabular-nums">
                                                ₱{formatMoney(item.unit_cost)}
                                            </TableCell>
                                            <TableCell>
                                                <Input
                                                    type="number"
                                                    step="0.01"
                                                    min="0"
                                                    value={
                                                        prices[item.id] ?? ''
                                                    }
                                                    onChange={(event) =>
                                                        setPrices(
                                                            (current) => ({
                                                                ...current,
                                                                [item.id]:
                                                                    event.target
                                                                        .value,
                                                            }),
                                                        )
                                                    }
                                                    aria-label={`Selling price for ${item.product?.name ?? 'item'}`}
                                                    className={fieldClassName}
                                                />
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>

                        <InputError
                            message={
                                errors.items?.[0] ??
                                errors['items.0.selling_price']?.[0]
                            }
                        />

                        <DialogFooter className="border-t border-black/5 pt-4 dark:border-white/5">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                                disabled={receiving}
                                className="h-10 rounded-lg"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="button"
                                onClick={() => void confirmReceive()}
                                disabled={receiving || hasEmptyPrice}
                                className="h-10 rounded-lg"
                            >
                                {receiving && <Spinner />}
                                Receive stock
                            </Button>
                        </DialogFooter>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
