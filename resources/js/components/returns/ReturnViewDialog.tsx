import { Undo2 } from 'lucide-react';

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
import type { ReturnDocument } from '@/types/types';

import DetailCard from './DetailCard';
import { customerName, formatReturnedAt, processedBy } from './utils';

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    record: ReturnDocument | null;
};

export default function ReturnViewDialog({
    open,
    onOpenChange,
    record,
}: Props) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="dialog-scrollbar max-h-[90vh] overflow-y-auto sm:max-w-3xl">
                <DialogHeader>
                    <div className="flex items-start gap-3 text-left">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                            <Undo2 className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                            <DialogTitle>
                                {record?.return_number ?? 'Return details'}
                            </DialogTitle>
                            <DialogDescription>
                                Return details rebuilt from the saved record.
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                {record && (
                    <div className="space-y-4">
                        <div className="space-y-3 rounded-xl border border-black/5 p-4 dark:border-white/5">
                            <div className="flex items-center justify-between gap-2">
                                <h3 className="text-sm font-semibold">
                                    Returned items
                                </h3>
                                <span className="inline-flex shrink-0 items-center rounded-full bg-muted px-2.5 py-1 text-[10px] font-semibold text-slate-600 tabular-nums dark:bg-white/5 dark:text-slate-300">
                                    {record.items?.length ?? 0} item(s)
                                </span>
                            </div>
                            <div className="overflow-x-auto">
                                <Table className="[&_td]:px-2 [&_th]:px-2">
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
                                        {record.items?.map((item) => (
                                            <TableRow key={item.id}>
                                                <TableCell className="whitespace-normal">
                                                    {item.sale_item
                                                        ?.product_name ??
                                                        'Item'}
                                                    <span className="block text-xs text-slate-500 dark:text-slate-400">
                                                        {item.sale_item?.sku ??
                                                            ''}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="tabular-nums">
                                                    {item.quantity}
                                                </TableCell>
                                                <TableCell className="text-right tabular-nums">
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

                        <DetailCard
                            title="Return details"
                            items={[
                                {
                                    label: 'Return number',
                                    value: record.return_number,
                                },
                                {
                                    label: 'Invoice',
                                    value: record.sale?.invoice_number ?? 'N/A',
                                },
                                {
                                    label: 'Date',
                                    value: formatReturnedAt(record.returned_at),
                                },
                                {
                                    label: 'Customer',
                                    value: customerName(record.sale),
                                },
                                {
                                    label: 'Processed by',
                                    value: processedBy(record.user),
                                },
                                {
                                    label: 'Reason',
                                    value: record.reason,
                                },
                            ]}
                        />

                        <div className="flex items-center justify-between rounded-xl border border-black/5 bg-[#F7F8F4] px-4 py-3 dark:border-white/5 dark:bg-white/5">
                            <span className="text-xs font-medium tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400">
                                Total refund
                            </span>
                            <span className="text-base font-semibold tabular-nums">
                                ₱{formatMoney(Number(record.total_refund))}
                            </span>
                        </div>
                    </div>
                )}

                <DialogFooter className="border-t border-black/5 pt-4 dark:border-white/5">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        className="h-11 rounded-lg sm:h-10"
                    >
                        Close
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
