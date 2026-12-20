import {
    ArrowDownToLine,
    ArrowLeftRight,
    ArrowUpFromLine,
    Ban,
    Banknote,
    Boxes,
    CalendarDays,
    CircleCheck,
    ClipboardList,
    Clock,
    Package,
    ReceiptText,
    Scale,
    TrendingUp,
    TriangleAlert,
    Undo2,
    Users,
    Wrench,
} from 'lucide-react';

import { formatMoney } from '@/lib/format-money';
import type { ReportResult } from '@/types/types';

import type { ReportKpi } from './ReportKpis';

export function kpisFor(result: ReportResult | null): ReportKpi[] {
    if (!result?.totals) {
        return [];
    }

    const totals = result.totals;
    const value = (key: string) => Number(totals[key] ?? 0);
    const money = (key: string) => `₱${formatMoney(value(key))}`;
    const count = (key: string) => value(key).toLocaleString('en-PH');

    switch (result.report) {
        case 'products':
            return [
                {
                    label: 'Gross sales',
                    value: money('gross'),
                    icon: Banknote,
                    tone: 'bg-[#FFF4C2] text-[#0B1220] dark:bg-[#FFD400]/15 dark:text-[#FFD400]',
                },
                {
                    label: 'Refunds',
                    value: money('refunds'),
                    icon: Undo2,
                    tone: 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300',
                },
                {
                    label: 'Net sales',
                    value: money('net'),
                    icon: TrendingUp,
                    tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300',
                },
                {
                    label: 'Margin',
                    value: money('margin'),
                    icon: Scale,
                    tone: 'bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]',
                },
            ];
        case 'cashiers': {
            const transactions = value('transactions');
            const gross = value('gross');

            return [
                {
                    label: 'Cashiers',
                    value: count('cashiers'),
                    icon: Users,
                    tone: 'bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]',
                },
                {
                    label: 'Transactions',
                    value: count('transactions'),
                    icon: ReceiptText,
                    tone: 'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400',
                },
                {
                    label: 'Gross sales',
                    value: money('gross'),
                    icon: Banknote,
                    tone: 'bg-[#FFF4C2] text-[#0B1220] dark:bg-[#FFD400]/15 dark:text-[#FFD400]',
                },
                {
                    label: 'Avg per sale',
                    value: `₱${formatMoney(transactions > 0 ? gross / transactions : 0)}`,
                    icon: TrendingUp,
                    tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300',
                },
            ];
        }
        case 'service_jobs':
            return [
                {
                    label: 'Service jobs',
                    value: count('jobs'),
                    icon: Wrench,
                    tone: 'bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]',
                },
                {
                    label: 'Open jobs',
                    value: count('open'),
                    icon: ClipboardList,
                    tone: 'bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300',
                },
                {
                    label: 'Completed',
                    value: count('completed'),
                    icon: CircleCheck,
                    tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300',
                },
                {
                    label: 'Unassigned',
                    value: count('unassigned'),
                    icon: Users,
                    tone: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300',
                },
            ];
        case 'service_invoices':
            return [
                {
                    label: 'Invoices',
                    value: count('invoices'),
                    icon: ReceiptText,
                    tone: 'bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]',
                },
                {
                    label: 'Issued total',
                    value: money('issued_total'),
                    icon: Banknote,
                    tone: 'bg-[#FFF4C2] text-[#0B1220] dark:bg-[#FFD400]/15 dark:text-[#FFD400]',
                },
                {
                    label: 'Voided invoices',
                    value: count('voided'),
                    icon: Ban,
                    tone: 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300',
                },
                {
                    label: 'Voided total',
                    value: money('void_total'),
                    icon: TrendingUp,
                    tone: 'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400',
                },
            ];
        case 'my_jobs':
            return [
                {
                    label: 'Assigned jobs',
                    value: count('jobs'),
                    icon: ClipboardList,
                    tone: 'bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]',
                },
                {
                    label: 'Open jobs',
                    value: count('open'),
                    icon: Wrench,
                    tone: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300',
                },
                {
                    label: 'In progress',
                    value: count('in_progress'),
                    icon: Clock,
                    tone: 'bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300',
                },
                {
                    label: 'Completed',
                    value: count('completed'),
                    icon: CircleCheck,
                    tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300',
                },
            ];
        case 'used_items':
            return [
                {
                    label: 'Item lines',
                    value: count('items'),
                    icon: ClipboardList,
                    tone: 'bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]',
                },
                {
                    label: 'Units used',
                    value: count('units'),
                    icon: Boxes,
                    tone: 'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400',
                },
                {
                    label: 'Jobs',
                    value: count('jobs'),
                    icon: Wrench,
                    tone: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300',
                },
                {
                    label: 'Products',
                    value: count('products'),
                    icon: Package,
                    tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300',
                },
            ];
        case 'inventory':
            return [
                {
                    label: 'Products',
                    value: count('products'),
                    icon: Package,
                    tone: 'bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]',
                },
                {
                    label: 'Units on hand',
                    value: count('units'),
                    icon: Boxes,
                    tone: 'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400',
                },
                {
                    label: 'Cost value',
                    value: money('cost_value'),
                    icon: Banknote,
                    tone: 'bg-[#FFF4C2] text-[#0B1220] dark:bg-[#FFD400]/15 dark:text-[#FFD400]',
                },
                {
                    label: 'Selling value',
                    value: money('selling_value'),
                    icon: TrendingUp,
                    tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300',
                },
            ];
        case 'low_stock':
            return [
                {
                    label: 'Low stock items',
                    value: count('items'),
                    icon: TriangleAlert,
                    tone: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300',
                },
                {
                    label: 'Units on hand',
                    value: count('units'),
                    icon: Package,
                    tone: 'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400',
                },
            ];
        case 'movements':
            return [
                {
                    label: 'Movements',
                    value: count('count'),
                    icon: ArrowLeftRight,
                    tone: 'bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]',
                },
                {
                    label: 'Inbound units',
                    value: count('in'),
                    icon: ArrowDownToLine,
                    tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300',
                },
                {
                    label: 'Outbound units',
                    value: count('out'),
                    icon: ArrowUpFromLine,
                    tone: 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300',
                },
                {
                    label: 'Net change',
                    value: count('net'),
                    icon: Scale,
                    tone: 'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400',
                },
            ];
        case 'returns':
            return [
                {
                    label: 'Returns',
                    value: count('returns_count'),
                    icon: Undo2,
                    tone: 'bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]',
                },
                {
                    label: 'Refunds',
                    value: money('refunds'),
                    icon: Banknote,
                    tone: 'bg-[#FFF4C2] text-[#0B1220] dark:bg-[#FFD400]/15 dark:text-[#FFD400]',
                },
                {
                    label: 'Active days',
                    value: count('days'),
                    icon: CalendarDays,
                    tone: 'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400',
                },
                {
                    label: 'Avg refund',
                    value: money('average_refund'),
                    icon: TrendingUp,
                    tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300',
                },
            ];
        default:
            return [
                {
                    label: 'Gross sales',
                    value: money('gross'),
                    icon: Banknote,
                    tone: 'bg-[#FFF4C2] text-[#0B1220] dark:bg-[#FFD400]/15 dark:text-[#FFD400]',
                },
                {
                    label: 'Refunds',
                    value: money('refunds'),
                    icon: Undo2,
                    tone: 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300',
                },
                {
                    label: 'Net sales',
                    value: money('net'),
                    icon: TrendingUp,
                    tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300',
                },
                {
                    label: 'Avg sale',
                    value: money('average'),
                    icon: ReceiptText,
                    tone: 'bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]',
                },
            ];
    }
}
