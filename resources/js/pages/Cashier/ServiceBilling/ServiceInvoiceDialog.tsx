import axios from 'axios';
import { Ban, Printer, ReceiptText } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import {
    customerName,
    formatDateTime,
    personName,
} from '@/components/service-jobs/utils';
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
import { formatMoney } from '@/lib/format-money';
import { cn } from '@/lib/utils';
import type { ServiceInvoice, StoreSetting } from '@/types/types';

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    invoice: ServiceInvoice | null;
    store: StoreSetting | null;
    onChanged?: () => void;
};

export default function ServiceInvoiceDialog({
    open,
    onOpenChange,
    invoice,
    store,
    onChanged,
}: Props) {
    const [current, setCurrent] = useState<ServiceInvoice | null>(invoice);
    const [voiding, setVoiding] = useState(false);
    const [confirmingVoid, setConfirmingVoid] = useState(false);

    useEffect(() => {
        if (!open) {
            return;
        }

        setCurrent(invoice);
        setConfirmingVoid(false);
    }, [invoice, open]);

    const isIssued = current?.status === 'issued';
    const items = current?.items ?? [];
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

    const handleVoid = async () => {
        if (!current) {
            return;
        }

        setVoiding(true);

        try {
            const response = await axios.post(
                `/cashier/service-billing/${current.id}/void`,
            );
            setCurrent(response.data.invoice as ServiceInvoice);
            setConfirmingVoid(false);
            toast.success(response.data.message);
            onChanged?.();
        } catch (error: any) {
            if (error.response?.status === 422) {
                toast.error(
                    error.response?.data?.errors?.invoice?.[0] ??
                        error.response?.data?.message ??
                        'Unable to void the invoice.',
                );
            } else {
                toast.error(
                    error.response?.data?.message ??
                        'Unable to void the invoice.',
                );
            }
        } finally {
            setVoiding(false);
        }
    };

    return (
        <>
            <Dialog open={open} onOpenChange={onOpenChange}>
                <DialogContent className="dialog-scrollbar max-h-[90vh] overflow-y-auto sm:max-w-3xl">
                    <DialogHeader>
                        <div className="flex items-start gap-3 text-left">
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                                <ReceiptText className="h-5 w-5" />
                            </span>
                            <div className="min-w-0">
                                <DialogTitle className="flex flex-wrap items-center gap-2">
                                    {current?.invoice_number ??
                                        'Service invoice'}
                                    {current && (
                                        <span
                                            className={cn(
                                                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-wide uppercase',
                                                isIssued
                                                    ? 'bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]'
                                                    : 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300',
                                            )}
                                        >
                                            {isIssued ? 'Issued' : 'Void'}
                                        </span>
                                    )}
                                </DialogTitle>
                                <DialogDescription>
                                    {current?.service_job
                                        ? `${current.service_job.job_number} · ${current.service_job.title}`
                                        : 'Service billing invoice'}
                                </DialogDescription>
                            </div>
                        </div>
                    </DialogHeader>

                    {current && (
                        <div className="space-y-4">
                            <dl className="grid grid-cols-1 gap-3 rounded-xl border border-black/5 bg-[#F7F8F4] p-3.5 text-xs sm:grid-cols-2 lg:grid-cols-4 dark:border-white/5 dark:bg-white/5">
                                <div className="min-w-0">
                                    <dt className="font-medium tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400">
                                        Customer
                                    </dt>
                                    <dd className="mt-1 text-sm font-medium">
                                        {customerName(
                                            current.service_job?.customer,
                                        )}
                                    </dd>
                                </div>
                                <div className="min-w-0">
                                    <dt className="font-medium tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400">
                                        Cashier
                                    </dt>
                                    <dd className="mt-1 text-sm font-medium">
                                        {personName(current.cashier)}
                                    </dd>
                                </div>
                                <div className="min-w-0">
                                    <dt className="font-medium tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400">
                                        Billed
                                    </dt>
                                    <dd className="mt-1 text-sm">
                                        {formatDateTime(current.billed_at)}
                                    </dd>
                                </div>
                                <div className="min-w-0">
                                    <dt className="font-medium tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400">
                                        Service
                                    </dt>
                                    <dd className="mt-1 text-sm">
                                        {current.service_job?.service_type
                                            ?.name ?? '—'}
                                    </dd>
                                </div>
                            </dl>

                            {!isIssued && current.voided_at && (
                                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300">
                                    Voided {formatDateTime(current.voided_at)}
                                    {current.voided_by_user
                                        ? ` by ${personName(current.voided_by_user)}`
                                        : ''}
                                </div>
                            )}

                            <section className="overflow-hidden rounded-xl border border-black/5 dark:border-white/5">
                                <header className="border-b border-black/5 bg-[#F7F8F4] px-4 py-2.5 dark:border-white/5 dark:bg-white/5">
                                    <h3 className="text-sm font-semibold">
                                        Invoice lines
                                    </h3>
                                </header>
                                <ul className="divide-y divide-black/5 dark:divide-white/5">
                                    {items.map((line) => (
                                        <li
                                            key={line.id}
                                            className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-start sm:justify-between sm:gap-3"
                                        >
                                            <div className="min-w-0">
                                                <p className="text-sm font-medium">
                                                    {line.job_item?.product
                                                        ?.name ??
                                                        line.description ??
                                                        'Line item'}
                                                </p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                                    {line.job_item?.product?.sku
                                                        ? `${line.job_item.product.sku} · `
                                                        : ''}
                                                    {line.quantity} ×{' '}
                                                    {formatMoney(
                                                        line.unit_price,
                                                    )}
                                                    {Number(
                                                        line.discount_amount,
                                                    ) > 0
                                                        ? ` − ${formatMoney(line.discount_amount)}`
                                                        : ''}
                                                </p>
                                            </div>
                                            <span className="shrink-0 text-sm font-semibold tabular-nums">
                                                {formatMoney(line.line_total)}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </section>

                            <div className="ml-auto w-full max-w-sm rounded-xl border border-black/5 bg-[#F7F8F4] px-4 py-3 text-sm dark:border-white/5 dark:bg-white/5">
                                <div className="flex justify-between gap-4 text-base font-semibold">
                                    <span>Total</span>
                                    <span className="tabular-nums">
                                        {formatMoney(current.total ?? 0)}
                                    </span>
                                </div>
                            </div>

                            {current.notes && (
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Notes: {current.notes}
                                </p>
                            )}

                            <DialogFooter className="flex-col-reverse gap-2 border-t border-black/5 pt-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/5">
                                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                                    {isIssued &&
                                        (!confirmingVoid ? (
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={() =>
                                                    setConfirmingVoid(true)
                                                }
                                                disabled={voiding}
                                                className="h-11 rounded-lg text-rose-600 sm:h-10 dark:text-rose-300"
                                            >
                                                <Ban className="mr-1.5 h-4 w-4" />
                                                Void invoice
                                            </Button>
                                        ) : (
                                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                                                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                                                    Void this invoice?
                                                </span>
                                                <div className="flex gap-2">
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        onClick={() =>
                                                            setConfirmingVoid(
                                                                false,
                                                            )
                                                        }
                                                        disabled={voiding}
                                                        className="h-11 flex-1 rounded-lg sm:h-10 sm:flex-none"
                                                    >
                                                        Keep
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="destructive"
                                                        onClick={() =>
                                                            void handleVoid()
                                                        }
                                                        disabled={voiding}
                                                        className="h-11 flex-1 rounded-lg sm:h-10 sm:flex-none"
                                                    >
                                                        {voiding && <Spinner />}
                                                        Confirm void
                                                    </Button>
                                                </div>
                                            </div>
                                        ))}
                                </div>
                                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => onOpenChange(false)}
                                        disabled={voiding}
                                        className="h-11 rounded-lg sm:h-10"
                                    >
                                        Close
                                    </Button>
                                    <Button
                                        type="button"
                                        onClick={() => window.print()}
                                        disabled={!current || voiding}
                                        className="h-11 rounded-lg sm:h-10"
                                    >
                                        <Printer
                                            className="mr-1.5 h-4 w-4"
                                            aria-hidden="true"
                                        />
                                        Print invoice
                                    </Button>
                                </div>
                            </DialogFooter>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {current && (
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
                        <p className="font-semibold">Service Invoice</p>
                        {!isIssued && (
                            <p className="font-semibold">VOID</p>
                        )}
                        <p>Invoice Number: {current.invoice_number}</p>
                        <p>Date: {formatDateTime(current.billed_at)}</p>
                        <p>
                            Job: {current.service_job?.job_number ?? '—'}
                        </p>
                        <p>
                            Customer:{' '}
                            {customerName(current.service_job?.customer)}
                        </p>
                        {current.service_job?.customer?.tin && (
                            <p>TIN: {current.service_job.customer.tin}</p>
                        )}
                        <p>
                            Service:{' '}
                            {current.service_job?.service_type?.name ?? '—'}
                        </p>
                        <p>Cashier: {personName(current.cashier)}</p>
                    </div>
                    <div className="my-2 border-t border-dashed border-foreground" />
                    <div className="mb-1 flex justify-between gap-2 font-semibold">
                        <span>Item</span>
                        <span>Amount</span>
                    </div>
                    {items.map((line) => (
                        <div
                            key={line.id}
                            className="flex justify-between gap-2"
                        >
                            <span className="min-w-0 break-words">
                                {line.job_item?.product?.name ??
                                    line.description ??
                                    'Line item'}{' '}
                                — ₱{formatMoney(Number(line.unit_price))} ×{' '}
                                {line.quantity}
                                {Number(line.discount_amount) > 0
                                    ? ` (-₱${formatMoney(Number(line.discount_amount))})`
                                    : ''}
                            </span>
                            <span className="shrink-0 tabular-nums">
                                ₱{formatMoney(line.line_total)}
                            </span>
                        </div>
                    ))}
                    <div className="my-2 border-t border-dashed border-foreground" />
                    <div className="mt-1 flex justify-between gap-2 text-sm font-bold">
                        <span>Total</span>
                        <span className="tabular-nums">
                            ₱{formatMoney(current.total ?? 0)}
                        </span>
                    </div>
                    {current.notes && (
                        <>
                            <div className="my-2 border-t border-dashed border-foreground" />
                            <p className="break-words">
                                Notes: {current.notes}
                            </p>
                        </>
                    )}
                    <p className="mt-3 text-center break-words">
                        {store?.receipt_footer || 'Thank you!'}
                    </p>
                </div>
            )}
        </>
    );
}
