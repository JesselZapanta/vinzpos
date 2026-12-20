import { Head, Link } from '@inertiajs/react';
import {
    ArrowUpRight,
    Banknote,
    BarChart3,
    Minus,
    ReceiptText,
    RotateCcw,
    ShoppingCart,
    TrendingDown,
    TrendingUp,
    TriangleAlert,
    Undo2,
    Wallet,
    type LucideIcon,
} from 'lucide-react';
import { useId, useMemo, useState, type ReactNode } from 'react';

import { Button } from '@/components/ui/button';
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
import {
    dashboard,
    pos,
    reports,
    returns,
    salesHistory,
    serviceBilling as cashierServiceBilling,
} from '@/routes/cashier';
import type { CashierDashboardData } from '@/types/types';

type TrendPoint = CashierDashboardData['trend'][number];
type SalesPeriod = 7 | 30 | 90;

type Totals = {
    gross: number;
    discounts: number;
    tax: number;
    refunds: number;
    net: number;
    transactions: number;
    returns_count: number;
};

const periods: Array<{ days: SalesPeriod; label: string }> = [
    { days: 7, label: '7 Days' },
    { days: 30, label: '30 Days' },
    { days: 90, label: '90 Days' },
];

const emptyTotals: Totals = {
    gross: 0,
    discounts: 0,
    tax: 0,
    refunds: 0,
    net: 0,
    transactions: 0,
    returns_count: 0,
};

const compactNumber = new Intl.NumberFormat('en-PH', {
    notation: 'compact',
    maximumFractionDigits: 1,
});

function currency(value: number): string {
    return `₱${formatMoney(value)}`;
}

function compactCurrency(value: number): string {
    if (value <= 0) {
        return '₱0';
    }

    return `₱${compactNumber.format(value)}`;
}

function sumTrend(points: TrendPoint[]): Totals {
    return points.reduce<Totals>(
        (totals, point) => ({
            gross: totals.gross + Number(point.gross),
            discounts: totals.discounts + Number(point.discounts),
            tax: totals.tax + Number(point.tax),
            refunds: totals.refunds + Number(point.refunds),
            net: totals.net + Number(point.net),
            transactions: totals.transactions + Number(point.transactions),
            returns_count: totals.returns_count + Number(point.returns_count),
        }),
        { ...emptyTotals },
    );
}

function pctChange(current: number, previous: number): number | null {
    if (previous === 0) {
        return current === 0 ? 0 : null;
    }

    return ((current - previous) / previous) * 100;
}

function shortDate(value: string): string {
    const date = new Date(`${value}T00:00:00`);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return date.toLocaleDateString('en-PH', {
        month: 'short',
        day: 'numeric',
    });
}

function relativeDay(value: string): string {
    const date = new Date(value.replace(' ', 'T'));

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    const today = new Date();
    const todayStart = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate(),
    );
    const targetStart = new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate(),
    );
    const days = Math.round(
        (todayStart.getTime() - targetStart.getTime()) / 86_400_000,
    );

    if (days <= 0) {
        return 'Today';
    }

    if (days === 1) {
        return 'Yesterday';
    }

    if (days < 7) {
        return `${days} days ago`;
    }

    return shortDate(value.slice(0, 10));
}

function customerInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);

    if (parts.length === 0) {
        return 'WI';
    }

    return parts
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}

function ChangeBadge({ value }: { value: number | null }) {
    if (value === null) {
        return (
            <span className="text-[10px] font-medium text-slate-400">—</span>
        );
    }

    const positive = value > 0;
    const negative = value < 0;
    const Icon = positive ? TrendingUp : negative ? TrendingDown : Minus;

    return (
        <span
            className={cn(
                'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold',
                positive &&
                    'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
                negative &&
                    'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300',
                !positive &&
                    !negative &&
                    'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-300',
            )}
        >
            <Icon className="h-3 w-3" aria-hidden="true" />
            {value === 0
                ? '0.0%'
                : `${positive ? '+' : ''}${value.toFixed(1)}%`}
        </span>
    );
}

function TrendChart({
    values,
    tone,
    labels,
}: {
    values: number[];
    tone: 'emerald' | 'rose';
    labels: [string, string, string];
}) {
    const gradientId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
    const safeValues = values.length > 0 ? values : [0];
    const width = 640;
    const height = 220;
    const paddingX = 6;
    const paddingY = 12;
    const maxValue = Math.max(...safeValues, 1);
    const points = safeValues.map((value, index) => {
        const x =
            paddingX +
            (index / Math.max(safeValues.length - 1, 1)) *
                (width - paddingX * 2);
        const y =
            height -
            paddingY -
            (Math.max(0, value) / maxValue) * (height - paddingY * 2);

        return { x, y };
    });
    const linePath = points
        .map(
            (point, index) =>
                `${index === 0 ? 'M' : 'L'} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`,
        )
        .join(' ');
    const lastPoint = points[points.length - 1];
    const firstPoint = points[0];
    const areaPath = `${linePath} L ${lastPoint.x.toFixed(2)} ${height - paddingY} L ${firstPoint.x.toFixed(2)} ${height - paddingY} Z`;
    const color = tone === 'emerald' ? '#10b981' : '#f43f5e';
    const hasData = safeValues.some((value) => value > 0);

    return (
        <div className="mt-5">
            <div className="flex gap-3">
                <div className="flex h-52 w-11 shrink-0 flex-col justify-between pb-5 text-right text-[10px] text-slate-400 sm:h-60">
                    <span>{compactCurrency(maxValue)}</span>
                    <span>{compactCurrency(maxValue / 2)}</span>
                    <span>₱0</span>
                </div>

                <div className="min-w-0 flex-1">
                    <div className="relative h-52 sm:h-60">
                        <svg
                            viewBox={`0 0 ${width} ${height}`}
                            preserveAspectRatio="none"
                            className="h-full w-full"
                            aria-hidden="true"
                        >
                            <defs>
                                <linearGradient
                                    id={gradientId}
                                    x1="0"
                                    x2="0"
                                    y1="0"
                                    y2="1"
                                >
                                    <stop
                                        offset="0%"
                                        stopColor={color}
                                        stopOpacity="0.28"
                                    />
                                    <stop
                                        offset="100%"
                                        stopColor={color}
                                        stopOpacity="0"
                                    />
                                </linearGradient>
                            </defs>

                            {[0.25, 0.5, 0.75].map((ratio) => (
                                <line
                                    key={ratio}
                                    x1="0"
                                    x2={width}
                                    y1={height * ratio}
                                    y2={height * ratio}
                                    stroke="currentColor"
                                    strokeDasharray="4 6"
                                    strokeOpacity="0.18"
                                    className="text-slate-400"
                                />
                            ))}

                            <path d={areaPath} fill={`url(#${gradientId})`} />
                            <path
                                d={linePath}
                                fill="none"
                                stroke={color}
                                strokeWidth="2.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                vectorEffect="non-scaling-stroke"
                            />
                        </svg>

                        {!hasData && (
                            <div className="absolute inset-0 flex items-center justify-center">
                                <span className="rounded-full border border-black/5 bg-card px-3 py-1 text-[11px] font-medium text-slate-500 shadow-sm dark:border-white/5 dark:text-slate-400">
                                    No activity in this period
                                </span>
                            </div>
                        )}
                    </div>

                    <div className="mt-2 flex justify-between text-[10px] text-slate-400">
                        {labels.map((label, index) => (
                            <span key={`${label}-${index}`}>{label}</span>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

function ChartCard({
    title,
    value,
    change,
    action,
    children,
}: {
    title: string;
    value: string;
    change: number | null;
    action?: ReactNode;
    children: ReactNode;
}) {
    return (
        <section className="min-w-0 rounded-2xl border border-black/5 bg-card p-5 shadow-sm dark:border-white/5">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <h2 className="text-sm font-medium text-slate-500 dark:text-slate-400">
                        {title}
                    </h2>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                        <p className="text-2xl font-semibold tracking-tight tabular-nums">
                            {value}
                        </p>
                        <ChangeBadge value={change} />
                    </div>
                </div>
                {action}
            </div>

            {children}
        </section>
    );
}

function HeroStat({
    icon: Icon,
    label,
    previous,
    value,
    change,
    tone,
}: {
    icon: LucideIcon;
    label: string;
    previous: string;
    value: string;
    change: number | null;
    tone: string;
}) {
    return (
        <div className="bg-card p-4 sm:p-5">
            <div className="flex items-center gap-2">
                <span
                    className={cn(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                        tone,
                    )}
                >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <dt className="text-[10px] leading-tight font-medium tracking-[0.08em] text-slate-500 uppercase sm:tracking-[0.12em] dark:text-slate-400">
                    {label}
                </dt>
            </div>
            <dd className="mt-2 flex flex-wrap items-center gap-2">
                <span className="text-lg font-semibold tracking-tight tabular-nums">
                    {value}
                </span>
                <ChangeBadge value={change} />
            </dd>
            <p className="mt-0.5 truncate text-[10px] text-slate-400 dark:text-slate-500">
                {previous}
            </p>
        </div>
    );
}

function EmptyState({
    icon: Icon,
    title,
    description,
}: {
    icon: LucideIcon;
    title: string;
    description: string;
}) {
    return (
        <div className="flex flex-col items-center justify-center gap-2 px-6 py-10 text-center">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="text-sm font-medium">{title}</p>
            <p className="max-w-xs text-xs text-slate-500 dark:text-slate-400">
                {description}
            </p>
        </div>
    );
}

function RecentSalesPanel({
    sales,
}: {
    sales: CashierDashboardData['recentSales'];
}) {
    return (
        <section className="overflow-hidden rounded-2xl border border-black/5 bg-card shadow-sm dark:border-white/5">
            <header className="flex items-center justify-between gap-3 border-b border-black/5 p-4 sm:p-5 dark:border-white/5">
                <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                        <ReceiptText className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                        <div className="flex items-center gap-2">
                            <h2 className="text-sm font-semibold">
                                Recent sales
                            </h2>
                            <span className="rounded-full bg-[#EDF3FF] px-2 py-0.5 text-[10px] font-semibold text-[#0B4EA2] tabular-nums dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                                {sales.length}
                            </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            Your latest completed and voided transactions
                        </p>
                    </div>
                </div>
                <Link
                    href={salesHistory()}
                    prefetch
                    className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-[#0B4EA2] transition-colors hover:bg-[#EDF3FF] hover:text-[#0B1220] dark:text-[#93C5FD] dark:hover:bg-white/5 dark:hover:text-white"
                >
                    View history
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
            </header>

            {sales.length === 0 ? (
                <EmptyState
                    icon={ReceiptText}
                    title="No recent sales"
                    description="Completed sales will appear here as you process them at the POS."
                />
            ) : (
                <>
                    <div className="divide-y divide-black/5 md:hidden dark:divide-white/5">
                        {sales.map((sale) => {
                            const voided = sale.status === 'voided';

                            return (
                                <div
                                    key={sale.id}
                                    className="flex items-start justify-between gap-3 px-4 py-3"
                                >
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <p className="truncate text-sm font-semibold">
                                                {sale.invoice_number}
                                            </p>
                                            <span
                                                className={cn(
                                                    'inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase',
                                                    voided
                                                        ? 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300'
                                                        : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
                                                )}
                                            >
                                                {voided
                                                    ? 'Voided'
                                                    : 'Completed'}
                                            </span>
                                        </div>
                                        <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                                            {sale.customer}
                                        </p>
                                        <p className="text-[11px] text-slate-400 dark:text-slate-500">
                                            {relativeDay(sale.sold_at)}
                                        </p>
                                    </div>
                                    <p className="shrink-0 text-sm font-semibold whitespace-nowrap tabular-nums">
                                        ₱{formatMoney(Number(sale.total))}
                                    </p>
                                </div>
                            );
                        })}
                    </div>

                    <div className="hidden overflow-x-auto md:block">
                        <Table>
                            <TableHeader>
                                <TableRow className="border-black/5 bg-[#F7F8F4] hover:bg-[#F7F8F4] dark:border-white/5 dark:bg-white/5 dark:hover:bg-white/5">
                                    <TableHead className="text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400">
                                        Invoice
                                    </TableHead>
                                    <TableHead className="text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400">
                                        Customer
                                    </TableHead>
                                    <TableHead className="text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400">
                                        Amount
                                    </TableHead>
                                    <TableHead className="text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400">
                                        Status
                                    </TableHead>
                                    <TableHead className="hidden text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase lg:table-cell dark:text-slate-400">
                                        Date
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {sales.map((sale) => {
                                    const voided = sale.status === 'voided';

                                    return (
                                        <TableRow
                                            key={sale.id}
                                            className="border-black/5 hover:bg-[#F7F8F4] dark:border-white/5 dark:hover:bg-white/5"
                                        >
                                            <TableCell className="text-sm font-semibold">
                                                {sale.invoice_number}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EDF3FF] text-[10px] font-semibold text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                                                        {customerInitials(
                                                            sale.customer,
                                                        )}
                                                    </span>
                                                    <span className="truncate text-sm">
                                                        {sale.customer}
                                                    </span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-sm font-medium tabular-nums">
                                                ₱
                                                {formatMoney(
                                                    Number(sale.total),
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <span
                                                    className={cn(
                                                        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-wide uppercase',
                                                        voided
                                                            ? 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300'
                                                            : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
                                                    )}
                                                >
                                                    <span
                                                        className={cn(
                                                            'h-1.5 w-1.5 rounded-full',
                                                            voided
                                                                ? 'bg-rose-500'
                                                                : 'bg-emerald-500',
                                                        )}
                                                        aria-hidden="true"
                                                    />
                                                    {voided
                                                        ? 'Voided'
                                                        : 'Completed'}
                                                </span>
                                            </TableCell>
                                            <TableCell className="hidden text-xs whitespace-nowrap text-slate-500 lg:table-cell dark:text-slate-400">
                                                {relativeDay(sale.sold_at)}
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </div>
                </>
            )}
        </section>
    );
}

function LowStockPanel({ items }: { items: CashierDashboardData['lowStock'] }) {
    return (
        <section className="overflow-hidden rounded-2xl border border-black/5 bg-card shadow-sm dark:border-white/5">
            <header className="flex items-center justify-between gap-3 border-b border-black/5 p-4 sm:p-5 dark:border-white/5">
                <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300">
                        <TriangleAlert className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                        <div className="flex items-center gap-2">
                            <h2 className="text-sm font-semibold">Low stock</h2>
                            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700 tabular-nums dark:bg-amber-500/10 dark:text-amber-300">
                                {items.length}
                            </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            Products to watch while selling
                        </p>
                    </div>
                </div>
                <Link
                    href={pos()}
                    prefetch
                    className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-[#0B4EA2] transition-colors hover:bg-[#EDF3FF] hover:text-[#0B1220] dark:text-[#93C5FD] dark:hover:bg-white/5 dark:hover:text-white"
                >
                    Open POS
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
            </header>

            {items.length === 0 ? (
                <EmptyState
                    icon={TriangleAlert}
                    title="Stock levels are healthy"
                    description="Products at or below their reorder level will appear here."
                />
            ) : (
                <ul className="divide-y divide-black/5 dark:divide-white/5">
                    {items.map((item) => {
                        const outOfStock = item.on_hand === 0;

                        return (
                            <li
                                key={item.id}
                                className="flex items-center justify-between gap-3 px-4 py-3"
                            >
                                <div className="min-w-0">
                                    <p
                                        className="truncate text-sm font-medium"
                                        title={item.product}
                                    >
                                        {item.product}
                                    </p>
                                    <p className="truncate font-mono text-[10px] text-slate-500 dark:text-slate-400">
                                        {item.sku}
                                    </p>
                                </div>
                                <div className="flex shrink-0 items-center gap-2">
                                    <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                                        {item.on_hand} / {item.reorder_level}
                                    </span>
                                    <span
                                        className={cn(
                                            'rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase',
                                            outOfStock
                                                ? 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300'
                                                : 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
                                        )}
                                    >
                                        {outOfStock ? 'Out' : 'Low'}
                                    </span>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </section>
    );
}

function ServiceInvoicesPanel({
    billing,
    invoices,
}: {
    billing: CashierDashboardData['serviceBilling'];
    invoices: CashierDashboardData['recentServiceInvoices'];
}) {
    const metrics = [
        {
            label: 'Issued invoices',
            value: billing.issued.toLocaleString('en-PH'),
        },
        {
            label: 'Billed total',
            value: currency(billing.issued_total),
        },
        {
            label: 'Voided invoices',
            value: billing.voided.toLocaleString('en-PH'),
        },
        {
            label: 'Voided total',
            value: currency(billing.void_total),
        },
    ];

    return (
        <section className="overflow-hidden rounded-2xl border border-black/5 bg-card shadow-sm dark:border-white/5">
            <header className="flex items-center justify-between gap-3 border-b border-black/5 p-4 sm:p-5 dark:border-white/5">
                <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300">
                        <ReceiptText className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                        <div className="flex items-center gap-2">
                            <h2 className="text-sm font-semibold">
                                Service invoices
                            </h2>
                            <span className="rounded-full bg-violet-50 px-2 py-0.5 text-[10px] font-semibold text-violet-700 tabular-nums dark:bg-violet-500/10 dark:text-violet-300">
                                {billing.issued}
                            </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            Your service billing activity
                        </p>
                    </div>
                </div>
                <Link
                    href={cashierServiceBilling()}
                    prefetch
                    className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-[#0B4EA2] transition-colors hover:bg-[#EDF3FF] hover:text-[#0B1220] dark:text-[#93C5FD] dark:hover:bg-white/5 dark:hover:text-white"
                >
                    Open billing
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
            </header>

            <dl className="grid grid-cols-2 gap-px border-b border-black/5 bg-border sm:grid-cols-4 dark:border-white/5">
                {metrics.map((metric) => (
                    <div
                        key={metric.label}
                        className="min-w-0 bg-card p-3 sm:p-4"
                    >
                        <dt className="text-[10px] font-medium tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400">
                            {metric.label}
                        </dt>
                        <dd className="mt-1 truncate text-base font-semibold tabular-nums sm:text-lg">
                            {metric.value}
                        </dd>
                    </div>
                ))}
            </dl>

            {invoices.length === 0 ? (
                <EmptyState
                    icon={ReceiptText}
                    title="No service invoices yet"
                    description="Service jobs you bill and invoice will appear here."
                />
            ) : (
                <>
                    <div className="divide-y divide-black/5 md:hidden dark:divide-white/5">
                        {invoices.map((invoice) => {
                            const voided = invoice.status === 'void';

                            return (
                                <div
                                    key={invoice.id}
                                    className="flex items-start justify-between gap-3 px-4 py-3"
                                >
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <p className="truncate text-sm font-semibold">
                                                {invoice.invoice_number}
                                            </p>
                                            <span
                                                className={cn(
                                                    'inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase',
                                                    voided
                                                        ? 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300'
                                                        : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
                                                )}
                                            >
                                                {voided ? 'Void' : 'Issued'}
                                            </span>
                                        </div>
                                        <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                                            {invoice.job_number} ·{' '}
                                            {invoice.customer}
                                        </p>
                                        <p className="text-[11px] text-slate-400 dark:text-slate-500">
                                            {relativeDay(invoice.billed_at)}
                                        </p>
                                    </div>
                                    <p className="shrink-0 text-sm font-semibold whitespace-nowrap tabular-nums">
                                        {currency(Number(invoice.total))}
                                    </p>
                                </div>
                            );
                        })}
                    </div>

                    <div className="hidden overflow-x-auto md:block">
                        <Table>
                            <TableHeader>
                                <TableRow className="border-black/5 bg-[#F7F8F4] hover:bg-[#F7F8F4] dark:border-white/5 dark:bg-white/5 dark:hover:bg-white/5">
                                    <TableHead className="text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400">
                                        Invoice
                                    </TableHead>
                                    <TableHead className="text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400">
                                        Job
                                    </TableHead>
                                    <TableHead className="text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400">
                                        Customer
                                    </TableHead>
                                    <TableHead className="text-right text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400">
                                        Amount
                                    </TableHead>
                                    <TableHead className="text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400">
                                        Status
                                    </TableHead>
                                    <TableHead className="hidden text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase lg:table-cell dark:text-slate-400">
                                        Date
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {invoices.map((invoice) => {
                                    const voided = invoice.status === 'void';

                                    return (
                                        <TableRow
                                            key={invoice.id}
                                            className="border-black/5 hover:bg-[#F7F8F4] dark:border-white/5 dark:hover:bg-white/5"
                                        >
                                            <TableCell className="text-sm font-semibold whitespace-nowrap">
                                                {invoice.invoice_number}
                                            </TableCell>
                                            <TableCell className="text-xs whitespace-nowrap text-slate-600 dark:text-slate-300">
                                                {invoice.job_number}
                                            </TableCell>
                                            <TableCell>
                                                <p className="max-w-52 truncate text-sm">
                                                    {invoice.customer}
                                                </p>
                                                <p className="max-w-52 truncate text-[11px] text-slate-500 dark:text-slate-400">
                                                    {invoice.job_title}
                                                </p>
                                            </TableCell>
                                            <TableCell className="text-right text-sm font-medium whitespace-nowrap tabular-nums">
                                                {currency(Number(invoice.total))}
                                            </TableCell>
                                            <TableCell>
                                                <span
                                                    className={cn(
                                                        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-wide uppercase',
                                                        voided
                                                            ? 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300'
                                                            : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
                                                    )}
                                                >
                                                    <span
                                                        className={cn(
                                                            'h-1.5 w-1.5 rounded-full',
                                                            voided
                                                                ? 'bg-rose-500'
                                                                : 'bg-emerald-500',
                                                        )}
                                                        aria-hidden="true"
                                                    />
                                                    {voided ? 'Void' : 'Issued'}
                                                </span>
                                            </TableCell>
                                            <TableCell className="hidden text-xs whitespace-nowrap text-slate-500 lg:table-cell dark:text-slate-400">
                                                {relativeDay(invoice.billed_at)}
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </div>
                </>
            )}
        </section>
    );
}

function QuickActionsPanel() {
    const actions = [
        {
            label: 'New sale',
            description: 'Open the POS and start a transaction.',
            href: pos(),
            icon: ShoppingCart,
            tone: 'bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]',
        },
        {
            label: 'Sales history',
            description: 'Review and reprint your recent sales.',
            href: salesHistory(),
            icon: ReceiptText,
            tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300',
        },
        {
            label: 'Returns',
            description: 'Record a return or check refunds.',
            href: returns(),
            icon: Undo2,
            tone: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300',
        },
        {
            label: 'Service billing',
            description: 'Bill service jobs and print invoices.',
            href: cashierServiceBilling(),
            icon: ReceiptText,
            tone: 'bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300',
        },
        {
            label: 'Reports',
            description: 'Export your sales, returns, and service invoices.',
            href: reports(),
            icon: BarChart3,
            tone: 'bg-[#FFF4C2] text-[#0B1220] dark:bg-[#FFD400]/15 dark:text-[#FFD400]',
        },
    ];

    return (
        <section className="overflow-hidden rounded-2xl border border-black/5 bg-card shadow-sm dark:border-white/5">
            <header className="flex items-center gap-2.5 border-b border-black/5 p-4 sm:p-5 dark:border-white/5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                    <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                    <h2 className="text-sm font-semibold">Quick actions</h2>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        Jump back into your shift
                    </p>
                </div>
            </header>

            <div className="grid grid-cols-1 gap-2 p-3 sm:grid-cols-2 sm:p-4">
                {actions.map((action) => {
                    const Icon = action.icon;

                    return (
                        <Link
                            key={action.label}
                            href={action.href}
                            prefetch
                            className="group flex min-h-16 items-start gap-2.5 rounded-xl border border-black/5 bg-[#F7F8F4]/70 p-3 transition-colors hover:border-[#0B4EA2]/20 hover:bg-white dark:border-white/5 dark:bg-white/5 dark:hover:bg-white/10"
                        >
                            <span
                                className={cn(
                                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                                    action.tone,
                                )}
                            >
                                <Icon className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <span className="min-w-0">
                                <span className="flex items-center gap-1.5 text-sm font-medium">
                                    {action.label}
                                    <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 opacity-0 transition-opacity group-hover:opacity-100" />
                                </span>
                                <span className="mt-0.5 block text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                                    {action.description}
                                </span>
                            </span>
                        </Link>
                    );
                })}
            </div>
        </section>
    );
}

export default function Dashboard({
    summary,
    trend,
    lowStock,
    recentSales,
    serviceBilling,
    recentServiceInvoices,
}: CashierDashboardData) {
    const [period, setPeriod] = useState<SalesPeriod>(30);

    const currentTrend = useMemo(() => trend.slice(-period), [period, trend]);
    const previousTrend = useMemo(
        () => trend.slice(-(period * 2), -period),
        [period, trend],
    );
    const currentTotals = useMemo(() => sumTrend(currentTrend), [currentTrend]);
    const previousTotals = useMemo(
        () => sumTrend(previousTrend),
        [previousTrend],
    );

    const revenueChange = pctChange(currentTotals.gross, previousTotals.gross);
    const netChange = pctChange(currentTotals.net, previousTotals.net);
    const refundsChange = pctChange(
        currentTotals.refunds,
        previousTotals.refunds,
    );
    const refundRate =
        currentTotals.gross > 0
            ? (currentTotals.refunds / currentTotals.gross) * 100
            : 0;
    const previousRefundRate =
        previousTotals.gross > 0
            ? (previousTotals.refunds / previousTotals.gross) * 100
            : 0;
    const refundRateChange = pctChange(refundRate, previousRefundRate);
    const averageTransaction =
        currentTotals.transactions > 0
            ? currentTotals.gross / currentTotals.transactions
            : 0;
    const previousAverageTransaction =
        previousTotals.transactions > 0
            ? previousTotals.gross / previousTotals.transactions
            : 0;
    const averageTransactionChange = pctChange(
        averageTransaction,
        previousAverageTransaction,
    );

    const chartLabels = useMemo<[string, string, string]>(() => {
        if (currentTrend.length === 0) {
            return ['—', '—', '—'];
        }

        const first = currentTrend[0];
        const middle = currentTrend[Math.floor((currentTrend.length - 1) / 2)];
        const last = currentTrend[currentTrend.length - 1];

        return [
            shortDate(first.date),
            shortDate(middle.date),
            shortDate(last.date),
        ];
    }, [currentTrend]);

    return (
        <>
            <Head title="Dashboard" />

            <div className="flex flex-1 flex-col gap-5 p-4 sm:p-5 lg:p-6">
                <section className="relative overflow-hidden rounded-2xl border border-black/5 bg-linear-to-br from-[#F7FAFF] via-white to-[#FFFDF5] shadow-sm dark:border-white/5 dark:bg-card dark:bg-none">
                    <div
                        className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-[#0B4EA2]/10 dark:bg-[#93C5FD]/10"
                        aria-hidden="true"
                    />
                    <div
                        className="pointer-events-none absolute -right-24 -bottom-24 h-40 w-40 rounded-full bg-[#FFD400]/20"
                        aria-hidden="true"
                    />

                    <div className="relative flex flex-col gap-4 p-5 sm:p-6 lg:flex-row lg:items-start lg:justify-between">
                        <div className="max-w-xl">
                            <p className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.18em] text-[#0B4EA2] uppercase dark:text-[#93C5FD]">
                                <span
                                    className="h-1.5 w-1.5 rounded-full bg-[#FFD400]"
                                    aria-hidden="true"
                                />
                                Checkout
                            </p>
                            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                                Dashboard
                            </h1>
                            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                Track your sales performance, service billing,
                                recent transactions, and stock alerts for the
                                shift.
                            </p>

                            <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-black/5 bg-white/70 px-2.5 py-1 font-medium text-slate-600 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                                    <ReceiptText
                                        className="h-3.5 w-3.5 text-[#0B4EA2] dark:text-[#93C5FD]"
                                        aria-hidden="true"
                                    />
                                    Today: {currency(Number(summary.gross))} ·{' '}
                                    {summary.transactions}{' '}
                                    {summary.transactions === 1
                                        ? 'sale'
                                        : 'sales'}
                                </span>
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-black/5 bg-white/70 px-2.5 py-1 font-medium text-slate-600 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                                    <ReceiptText
                                        className="h-3.5 w-3.5 text-violet-600 dark:text-violet-300"
                                        aria-hidden="true"
                                    />
                                    Service bills: {serviceBilling.issued}{' '}
                                    issued ·{' '}
                                    {currency(serviceBilling.issued_total)}
                                </span>
                                {lowStock.length > 0 && (
                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/60 bg-amber-50 px-2.5 py-1 font-medium text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300">
                                        <TriangleAlert
                                            className="h-3.5 w-3.5"
                                            aria-hidden="true"
                                        />
                                        {lowStock.length} low stock
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="flex w-full flex-col gap-2 sm:w-auto">
                            <div
                                className="inline-flex w-full rounded-lg border border-black/5 bg-[#F7F8F4] p-1 shadow-sm sm:w-fit dark:border-white/5 dark:bg-white/5"
                                role="group"
                                aria-label="Reporting period"
                            >
                                {periods.map((option) => (
                                    <button
                                        key={option.days}
                                        type="button"
                                        onClick={() => setPeriod(option.days)}
                                        aria-pressed={period === option.days}
                                        className={cn(
                                            'h-11 flex-1 rounded-md px-3 text-xs font-medium whitespace-nowrap transition-colors sm:h-9 sm:flex-none',
                                            period === option.days
                                                ? 'bg-[#0B1220] text-white shadow-sm dark:bg-white dark:text-[#0B1220]'
                                                : 'text-slate-600 hover:bg-white hover:text-[#0B1220] dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white',
                                        )}
                                    >
                                        {option.label}
                                    </button>
                                ))}
                            </div>

                            <div className="flex gap-2">
                                <Button
                                    asChild
                                    variant="outline"
                                    className="h-11 flex-1 rounded-lg border-black/10 bg-white/70 shadow-sm hover:bg-white sm:h-10 sm:flex-none dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
                                >
                                    <Link href={reports()} prefetch>
                                        <BarChart3 className="mr-2 h-4 w-4" />
                                        Reports
                                    </Link>
                                </Button>
                                <Button
                                    asChild
                                    className="h-11 flex-1 rounded-lg sm:h-10 sm:flex-none"
                                >
                                    <Link href={pos()} prefetch>
                                        <ShoppingCart className="mr-2 h-4 w-4" />
                                        New sale
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    </div>

                    <dl className="relative grid grid-cols-2 gap-px border-t border-black/5 bg-border sm:grid-cols-4 dark:border-white/5">
                        <HeroStat
                            icon={Banknote}
                            label="Gross revenue"
                            previous={`${currency(previousTotals.gross)} previous ${period} days`}
                            value={currency(currentTotals.gross)}
                            change={revenueChange}
                            tone="bg-[#FFF4C2] text-[#0B1220] dark:bg-[#FFD400]/15 dark:text-[#FFD400]"
                        />
                        <HeroStat
                            icon={Wallet}
                            label="Net sales"
                            previous={`${currency(previousTotals.net)} previous ${period} days`}
                            value={currency(currentTotals.net)}
                            change={netChange}
                            tone="bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]"
                        />
                        <HeroStat
                            icon={RotateCcw}
                            label="Refund rate"
                            previous={`${previousRefundRate.toFixed(1)}% previous ${period} days`}
                            value={`${refundRate.toFixed(1)}%`}
                            change={refundRateChange}
                            tone="bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300"
                        />
                        <HeroStat
                            icon={ReceiptText}
                            label="Avg. transaction"
                            previous={`${currency(previousAverageTransaction)} previous ${period} days`}
                            value={currency(averageTransaction)}
                            change={averageTransactionChange}
                            tone="bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300"
                        />
                    </dl>
                </section>

                <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                    <ChartCard
                        title="Revenue overview"
                        value={currency(currentTotals.gross)}
                        change={revenueChange}
                    >
                        <TrendChart
                            values={currentTrend.map((point) =>
                                Number(point.gross),
                            )}
                            labels={chartLabels}
                            tone="emerald"
                        />
                    </ChartCard>

                    <ChartCard
                        title="Refunds overview"
                        value={currency(currentTotals.refunds)}
                        change={refundsChange}
                        action={
                            <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[10px] font-semibold text-rose-600 tabular-nums dark:bg-rose-500/10 dark:text-rose-300">
                                {currentTotals.returns_count}{' '}
                                {currentTotals.returns_count === 1
                                    ? 'return'
                                    : 'returns'}
                            </span>
                        }
                    >
                        <TrendChart
                            values={currentTrend.map((point) =>
                                Number(point.refunds),
                            )}
                            labels={chartLabels}
                            tone="rose"
                        />
                    </ChartCard>
                </div>

                <RecentSalesPanel sales={recentSales} />

                <ServiceInvoicesPanel
                    billing={serviceBilling}
                    invoices={recentServiceInvoices}
                />

                <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                    <LowStockPanel items={lowStock} />
                    <QuickActionsPanel />
                </div>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
