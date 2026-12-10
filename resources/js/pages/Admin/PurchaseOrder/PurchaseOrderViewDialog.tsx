import axios from 'axios';
import { ClipboardList } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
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
import { cn } from '@/lib/utils';
import type { PurchaseOrder } from '@/types/types';

const statusMeta = {
    draft: {
        label: 'Draft',
        tone: 'bg-slate-100 text-slate-600 dark:bg-white/5 dark:text-slate-300',
    },
    ordered: {
        label: 'Ordered',
        tone: 'bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]',
    },
    received: {
        label: 'Received',
        tone: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
    },
    cancelled: {
        label: 'Cancelled',
        tone: 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300',
    },
} as const;

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    order: PurchaseOrder | null;
    busyId: number | null;
    onCancelled: () => void;
    onReceive: (order: PurchaseOrder) => void;
};

export default function PurchaseOrderViewDialog({
    open,
    onOpenChange,
    order,
    busyId,
    onCancelled,
    onReceive,
}: Props) {
    const [cancelling, setCancelling] = useState(false);

    const handleCancel = async () => {
        if (!order) {
            return;
        }

        setCancelling(true);

        try {
            await axios.post(`/admin/purchase-orders/${order.id}/cancel`);
            toast.success('Purchase order cancelled');
            onOpenChange(false);
            onCancelled();
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ??
                    'Failed to cancel the purchase order.',
            );
        } finally {
            setCancelling(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="dialog-scrollbar max-h-[90vh] overflow-y-auto sm:max-w-3xl">
                <DialogHeader>
                    <div className="flex items-start gap-3 text-left">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                            <ClipboardList className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                            <DialogTitle className="flex flex-wrap items-center gap-2">
                                {order?.po_number ?? 'Purchase order'}
                                {order && (
                                    <span
                                        className={cn(
                                            'inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-wide uppercase',
                                            statusMeta[order.status].tone,
                                        )}
                                    >
                                        {statusMeta[order.status].label}
                                    </span>
                                )}
                            </DialogTitle>
                            <DialogDescription>
                                {order?.supplier?.name ?? 'Unknown supplier'}
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                {order && (
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 gap-3 rounded-xl border border-black/5 bg-[#F7F8F4] p-3.5 text-xs sm:grid-cols-3 dark:border-white/5 dark:bg-white/5">
                            <div>
                                <p className="font-medium tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400">
                                    Created
                                </p>
                                <p className="mt-1 text-sm">
                                    {new Date(
                                        order.created_at,
                                    ).toLocaleDateString()}
                                </p>
                            </div>
                            <div>
                                <p className="font-medium tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400">
                                    Ordered
                                </p>
                                <p className="mt-1 text-sm">
                                    {order.ordered_at
                                        ? new Date(
                                              order.ordered_at,
                                          ).toLocaleDateString()
                                        : '—'}
                                </p>
                            </div>
                            <div>
                                <p className="font-medium tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400">
                                    Received
                                </p>
                                <p className="mt-1 text-sm">
                                    {order.received_at
                                        ? new Date(
                                              order.received_at,
                                          ).toLocaleDateString()
                                        : '—'}
                                </p>
                            </div>
                        </div>

                        <div className="overflow-x-auto rounded-xl border border-black/5 dark:border-white/5">
                            <Table>
                                <TableHeader>
                                    <TableRow className="border-black/5 bg-[#F7F8F4] hover:bg-[#F7F8F4] dark:border-white/5 dark:bg-white/5 dark:hover:bg-white/5">
                                        <TableHead>Product</TableHead>
                                        <TableHead>Qty</TableHead>
                                        <TableHead>Unit cost</TableHead>
                                        <TableHead className="text-right">
                                            Line total
                                        </TableHead>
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
                                            <TableCell className="text-right text-sm font-medium tabular-nums">
                                                ₱
                                                {formatMoney(
                                                    item.quantity *
                                                        Number(item.unit_cost),
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>

                        <div className="flex items-center justify-between rounded-xl border border-black/5 bg-[#F7F8F4] px-4 py-3 dark:border-white/5 dark:bg-white/5">
                            <span className="text-xs font-medium tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400">
                                Order total
                            </span>
                            <span className="text-base font-semibold tabular-nums">
                                ₱{formatMoney(order.total)}
                            </span>
                        </div>

                        {order.notes && (
                            <div className="space-y-1">
                                <Label>Notes</Label>
                                <p className="text-sm text-slate-600 dark:text-slate-400">
                                    {order.notes}
                                </p>
                            </div>
                        )}

                        {order.status !== 'received' &&
                            order.status !== 'cancelled' && (
                                <DialogFooter className="border-t border-black/5 pt-4 dark:border-white/5">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => void handleCancel()}
                                        disabled={
                                            cancelling || busyId === order.id
                                        }
                                        className="h-10 rounded-lg"
                                    >
                                        {cancelling && <Spinner />}
                                        Cancel PO
                                    </Button>
                                    <Button
                                        type="button"
                                        onClick={() => onReceive(order)}
                                        disabled={busyId === order.id}
                                        className="h-10 rounded-lg"
                                    >
                                        Receive stock
                                    </Button>
                                </DialogFooter>
                            )}
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
