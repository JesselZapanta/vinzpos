import { Head, Link } from '@inertiajs/react';
import {
    ArrowUpRight,
    Banknote,
    Boxes,
    ClipboardList,
    Download,
    Minus,
    Plus,
    ReceiptText,
    RotateCcw,
    Search,
    ShoppingCart,
    TrendingDown,
    TrendingUp,
    TriangleAlert,
    Users,
    Wallet,
    Wrench,
    type LucideIcon,
} from 'lucide-react';
import { useId, useMemo, useState, type ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    ServiceJobPriorityBadge,
    ServiceJobStatusBadge,
} from '@/components/service-jobs/StatusBadge';
import { formatDateTime } from '@/components/service-jobs/utils';
import { formatMoney } from '@/lib/format-money';
import { cn } from '@/lib/utils';
import {
    dashboard as adminDashboard,
    products as adminProducts,
    salesHistory as adminSalesHistory,
    serviceJobs as adminServiceJobs,
} from '@/routes/admin';
import { excel as exportReport } from '@/routes/admin/reports';
import { show as showSale } from '@/routes/admin/sales-history';
import type { AdminDashboardData, DashboardData } from '@/types/types';

type TrendPoint = AdminDashboardData['trend'][number];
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

const movementTypeLabels: Record<string, string> = {
    opening: 'Opening',
    purchase_receipt: 'Purchase receipt',
    sale: 'Sale',
    return: 'Return',
    adjustment_in: 'Adjustment in',
    adjustment_out: 'Adjustment out',
    void_reversal: 'Void reversal',
    service_job_use: 'Service job use',
    service_job_return: 'Service job return',
};

const movementTypeTones: Record<string, string> = {
    opening: 'bg-slate-100 text-slate-600 dark:bg-white/5 dark:text-slate-300',
    purchase_receipt:
        'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
    sale: 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300',
    return: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
    adjustment_in:
        'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
    adjustment_out:
        'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300',
    void_reversal:
        'bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300',
    service_job_use:
        'bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300',
    service_job_return:
        'bg-teal-50 text-teal-700 dark:bg-teal-500/10 dark:text-teal-300',
};

const tableHeadClass =
    'text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400';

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
        <div className="flex flex-col items-center justify-center gap-2 px-6 py-8 text-center">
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

function ServiceOverviewPanel({
    serviceJobs,
    serviceBilling,
    recentJobs,
}: {
    serviceJobs: AdminDashboardData['serviceJobs'];
    serviceBilling: AdminDashboardData['serviceBilling'];
    recentJobs: AdminDashboardData['recentServiceJobs'];
}) {
    const metrics = [
        {
            label: 'Open jobs',
            value: serviceJobs.open.toLocaleString('en-PH'),
            hint: `${serviceJobs.total.toLocaleString('en-PH')} total jobs`,
            icon: ClipboardList,
            tone: 'bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]',
        },
        {
            label: 'Unassigned',
            value: serviceJobs.unassigned.toLocaleString('en-PH'),
            hint: `${serviceJobs.in_progress.toLocaleString('en-PH')} in progress`,
            icon: Users,
            tone: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300',
        },
        {
            label: 'Issued invoices',
            value: serviceBilling.issued.toLocaleString('en-PH'),
            hint: `${serviceBilling.voided.toLocaleString('en-PH')} voided`,
            icon: ReceiptText,
            tone: 'bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300',
        },
        {
            label: 'Billed total',
            value: currency(serviceBilling.issued_total),
            hint: `${currency(serviceBilling.void_total)} voided`,
            icon: Banknote,
            tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300',
        },
    ];

    return (
        <section className="overflow-hidden rounded-2xl border border-black/5 bg-card shadow-sm dark:border-white/5">
            <header className="flex flex-col gap-3 border-b border-black/5 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5 dark:border-white/5">
                <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                        <Wrench className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                        <div className="flex items-center gap-2">
                            <h2 className="text-sm font-semibold">
                                Service jobs &amp; billing
                            </h2>
                            <span className="rounded-full bg-[#EDF3FF] px-2 py-0.5 text-[10px] font-semibold text-[#0B4EA2] tabular-nums dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                                {serviceJobs.total}
                            </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            Current service workload and invoice totals
                        </p>
                    </div>
                </div>
                <Link
                    href={adminServiceJobs()}
                    prefetch
                    className="inline-flex shrink-0 items-center gap-1.5 self-start text-xs font-medium text-[#0B4EA2] transition-colors hover:text-[#0B1220] sm:self-auto dark:text-[#93C5FD] dark:hover:text-white"
                >
                    Manage service jobs
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
            </header>

            <dl className="grid grid-cols-2 gap-px border-b border-black/5 bg-border sm:grid-cols-4 dark:border-white/5">
                {metrics.map((metric) => {
                    const Icon = metric.icon;

                    return (
                        <div
                            key={metric.label}
                            className="min-w-0 bg-card p-3.5 sm:p-4"
                        >
                            <div className="flex items-center gap-2">
                                <span
                                    className={cn(
                                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                                        metric.tone,
                                    )}
                                >
                                    <Icon
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                </span>
                                <dt className="text-[10px] leading-tight font-medium tracking-[0.1em] text-slate-500 uppercase dark:text-slate-400">
                                    {metric.label}
                                </dt>
                            </div>
                            <dd className="mt-2 truncate text-base font-semibold tabular-nums sm:text-lg">
                                {metric.value}
                            </dd>
                            <p className="truncate text-[10px] text-slate-400 dark:text-slate-500">
                                {metric.hint}
                            </p>
                        </div>
                    );
                })}
            </dl>

            {recentJobs.length > 0 ? (
                <>
                    <div className="border-b border-black/5 bg-[#F7F8F4]/60 px-4 py-2.5 sm:px-5 dark:border-white/5 dark:bg-white/5">
                        <h3 className="text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400">
                            Recent service jobs
                        </h3>
                    </div>
                    <div className="divide-y divide-black/5 dark:divide-white/5">
                        {recentJobs.map((job) => (
                            <div
                                key={job.id}
                                className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                            >
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        <p className="text-sm font-semibold">
                                            {job.job_number}
                                        </p>
                                        <ServiceJobStatusBadge
                                            status={job.status}
                                        />
                                        <ServiceJobPriorityBadge
                                            priority={job.priority}
                                        />
                                    </div>
                                    <p className="mt-0.5 truncate text-xs font-medium text-slate-700 dark:text-slate-300">
                                        {job.title}
                                    </p>
                                    <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                                        {job.customer} · {job.service_type} ·{' '}
                                        {job.technicians || 'Unassigned'}
                                    </p>
                                </div>
                                <span className="shrink-0 text-[11px] text-slate-500 dark:text-slate-400">
                                    {job.scheduled_at
                                        ? formatDateTime(job.scheduled_at)
                                        : `Created ${formatDateTime(job.created_at)}`}
                                </span>
                            </div>
                        ))}
                    </div>
                </>
            ) : (
                <EmptyState
                    icon={Wrench}
                    title="No service jobs yet"
                    description="Service jobs created by the team will appear here."
                />
            )}
        </section>
    );
}

function TransactionsPanel({ sales }: { sales: DashboardData['recentSales'] }) {
    const [query, setQuery] = useState('');
    const [status, setStatus] = useState<'all' | 'completed' | 'voided'>('all');

    const filtered = useMemo(() => {
        const value = query.trim().toLowerCase();

        return sales.filter((sale) => {
            const matchesQuery =
                value === '' ||
                sale.invoice_number.toLowerCase().includes(value) ||
                sale.customer.toLowerCase().includes(value);

            const matchesStatus = status === 'all' || sale.status === status;

            return matchesQuery && matchesStatus;
        });
    }, [query, sales, status]);

    return (
        <section className="overflow-hidden rounded-2xl border border-black/5 bg-card shadow-sm dark:border-white/5">
            <header className="border-b border-black/5 p-4 sm:p-5 dark:border-white/5">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                            <ShoppingCart
                                className="h-4 w-4"
                                aria-hidden="true"
                            />
                        </span>
                        <h2 className="text-sm font-semibold">Transactions</h2>
                        <span className="rounded-full bg-[#EDF3FF] px-2 py-0.5 text-[10px] font-semibold text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                            {sales.length}
                        </span>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                        <div className="relative w-full sm:w-64">
                            <Search
                                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                                aria-hidden="true"
                            />
                            <Input
                                value={query}
                                onChange={(event) =>
                                    setQuery(event.target.value)
                                }
                                placeholder="Search invoice or customer"
                                aria-label="Search transactions"
                                className="h-11 rounded-lg border-black/10 bg-[#F7F8F4] pl-9 text-sm shadow-none sm:h-10 dark:border-white/10 dark:bg-white/5"
                            />
                        </div>

                        <Select
                            value={status}
                            onValueChange={(value) =>
                                setStatus(
                                    value as 'all' | 'completed' | 'voided',
                                )
                            }
                        >
                            <SelectTrigger
                                aria-label="Filter transactions by status"
                                className="h-11! w-full rounded-lg border-black/10 bg-[#F7F8F4] px-3 text-sm shadow-none sm:h-10! sm:w-36 dark:border-white/10 dark:bg-white/5"
                            >
                                <SelectValue placeholder="All statuses" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">
                                    All statuses
                                </SelectItem>
                                <SelectItem value="completed">
                                    Completed
                                </SelectItem>
                                <SelectItem value="voided">Voided</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </header>

            <div className="divide-y divide-black/5 md:hidden dark:divide-white/5">
                {filtered.length > 0 ? (
                    filtered.map((sale) => {
                        const voided = sale.status === 'voided';

                        return (
                            <div
                                key={sale.id}
                                className="flex items-start justify-between gap-3 px-4 py-3"
                            >
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-semibold">
                                        {sale.invoice_number}
                                    </p>
                                    <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                                        {sale.customer}
                                    </p>
                                    <div className="mt-1 flex flex-wrap items-center gap-2">
                                        <span
                                            className={cn(
                                                'inline-flex shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase',
                                                voided
                                                    ? 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300'
                                                    : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
                                            )}
                                        >
                                            {voided ? 'Voided' : 'Completed'}
                                        </span>
                                        <span className="text-[11px] text-slate-400 dark:text-slate-500">
                                            {relativeDay(sale.sold_at)}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex shrink-0 flex-col items-end gap-1.5">
                                    <p className="text-sm font-semibold whitespace-nowrap tabular-nums">
                                        {currency(Number(sale.total))}
                                    </p>
                                    <Link
                                        href={showSale(sale.id)}
                                        prefetch
                                        aria-label={`View ${sale.invoice_number}`}
                                        className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-[#EDF3FF] hover:text-[#0B4EA2] sm:h-9 sm:w-9 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white"
                                    >
                                        <ArrowUpRight
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                    </Link>
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <p className="px-4 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                        No transactions match your filters.
                    </p>
                )}
            </div>

            <div className="hidden overflow-x-auto md:block">
                <Table>
                    <TableHeader>
                        <TableRow className="border-black/5 bg-[#F7F8F4] hover:bg-[#F7F8F4] dark:border-white/5 dark:bg-white/5 dark:hover:bg-white/5">
                            <TableHead className={tableHeadClass}>
                                Transaction
                            </TableHead>
                            <TableHead className={tableHeadClass}>
                                Customer
                            </TableHead>
                            <TableHead
                                className={cn(tableHeadClass, 'text-right')}
                            >
                                Amount
                            </TableHead>
                            <TableHead className={tableHeadClass}>
                                Status
                            </TableHead>
                            <TableHead
                                className={cn(
                                    tableHeadClass,
                                    'hidden lg:table-cell',
                                )}
                            >
                                Date
                            </TableHead>
                            <TableHead className="w-12">
                                <span className="sr-only">Actions</span>
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filtered.length > 0 ? (
                            filtered.map((sale) => {
                                const voided = sale.status === 'voided';

                                return (
                                    <TableRow
                                        key={sale.id}
                                        className="border-black/5 hover:bg-[#F7F8F4] dark:border-white/5 dark:hover:bg-white/5"
                                    >
                                        <TableCell className="font-medium whitespace-nowrap">
                                            {sale.invoice_number}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2.5">
                                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EDF3FF] text-[10px] font-semibold text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                                                    {customerInitials(
                                                        sale.customer,
                                                    )}
                                                </span>
                                                <span className="truncate text-sm text-slate-600 dark:text-slate-300">
                                                    {sale.customer}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-right font-semibold whitespace-nowrap tabular-nums">
                                            {currency(Number(sale.total))}
                                        </TableCell>
                                        <TableCell>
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
                                        </TableCell>
                                        <TableCell className="hidden text-xs whitespace-nowrap text-slate-500 lg:table-cell dark:text-slate-400">
                                            {relativeDay(sale.sold_at)}
                                        </TableCell>
                                        <TableCell>
                                            <Link
                                                href={showSale(sale.id)}
                                                prefetch
                                                aria-label={`View ${sale.invoice_number}`}
                                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-[#EDF3FF] hover:text-[#0B4EA2] dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white"
                                            >
                                                <ArrowUpRight
                                                    className="h-4 w-4"
                                                    aria-hidden="true"
                                                />
                                            </Link>
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        ) : (
                            <TableRow>
                                <TableCell
                                    colSpan={6}
                                    className="h-32 text-center text-sm text-slate-500 dark:text-slate-400"
                                >
                                    No transactions match your filters.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            <footer className="flex flex-col gap-2 border-t border-black/5 px-4 py-3 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:border-white/5 dark:text-slate-400">
                <span>
                    Showing {filtered.length} of {sales.length} recent
                    transactions
                </span>
                <Link
                    href={adminSalesHistory()}
                    prefetch
                    className="inline-flex items-center gap-1.5 font-medium text-[#0B4EA2] transition-colors hover:text-[#0B1220] dark:text-[#93C5FD] dark:hover:text-white"
                >
                    View full history
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
            </footer>
        </section>
    );
}

function LowStockPanel({ items }: { items: DashboardData['lowStock'] }) {
    return (
        <section className="overflow-hidden rounded-2xl border border-black/5 bg-card shadow-sm dark:border-white/5">
            <header className="flex flex-col gap-2 border-b border-black/5 px-4 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/5">
                <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300">
                        <TriangleAlert className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                        <div className="flex items-center gap-2">
                            <h2 className="text-sm font-semibold">Low stock</h2>
                            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                                {items.length}
                            </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            Products at or below their reorder level
                        </p>
                    </div>
                </div>
                <Link
                    href={adminProducts()}
                    prefetch
                    className="inline-flex shrink-0 items-center gap-1.5 self-start text-xs font-medium text-[#0B4EA2] transition-colors hover:text-[#0B1220] sm:self-auto dark:text-[#93C5FD] dark:hover:text-white"
                >
                    View products
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
            </header>

            {items.length > 0 ? (
                <div className="divide-y divide-black/5 dark:divide-white/5">
                    {items.map((item) => {
                        const outOfStock = item.on_hand === 0;

                        return (
                            <div
                                key={item.id}
                                className="flex items-center justify-between gap-3 px-4 py-3"
                            >
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-medium">
                                        {item.product}
                                    </p>
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                        {item.sku}
                                    </p>
                                </div>
                                <div className="flex shrink-0 items-center gap-3">
                                    <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                                        {item.on_hand} / {item.reorder_level}
                                    </span>
                                    <span
                                        className={cn(
                                            'inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase',
                                            outOfStock
                                                ? 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300'
                                                : 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
                                        )}
                                    >
                                        {outOfStock ? 'Out' : 'Low'}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <EmptyState
                    icon={TriangleAlert}
                    title="Stock levels are healthy"
                    description="No products are currently at or below their reorder level."
                />
            )}
        </section>
    );
}

function MovementsPanel({
    movements,
}: {
    movements: DashboardData['recentMovements'];
}) {
    const recent = movements.slice(0, 5);

    return (
        <section className="overflow-hidden rounded-2xl border border-black/5 bg-card shadow-sm dark:border-white/5">
            <header className="flex items-center gap-2.5 border-b border-black/5 px-4 py-4 dark:border-white/5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                    <Boxes className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                    <div className="flex items-center gap-2">
                        <h2 className="text-sm font-semibold">
                            Recent stock movements
                        </h2>
                        <span className="rounded-full bg-[#EDF3FF] px-2 py-0.5 text-[10px] font-semibold text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                            {recent.length}
                        </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        Latest stock in and out across the store
                    </p>
                </div>
            </header>

            {recent.length > 0 ? (
                <div className="divide-y divide-black/5 dark:divide-white/5">
                    {recent.map((movement) => (
                        <div
                            key={movement.id}
                            className="flex items-center justify-between gap-3 px-4 py-3"
                        >
                            <div className="min-w-0">
                                <p className="truncate text-sm font-medium">
                                    {movement.product}
                                </p>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                    {movement.occurred_at}
                                </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-3">
                                <span
                                    className={cn(
                                        'inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase',
                                        movementTypeTones[movement.type] ??
                                            'bg-slate-100 text-slate-600 dark:bg-white/5 dark:text-slate-300',
                                    )}
                                >
                                    {movementTypeLabels[movement.type] ??
                                        movement.type.replaceAll('_', ' ')}
                                </span>
                                <span
                                    className={cn(
                                        'text-sm font-semibold tabular-nums',
                                        movement.quantity > 0
                                            ? 'text-emerald-600 dark:text-emerald-400'
                                            : 'text-rose-600 dark:text-rose-400',
                                    )}
                                >
                                    {movement.quantity > 0 ? '+' : ''}
                                    {movement.quantity}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <EmptyState
                    icon={Boxes}
                    title="No stock movements"
                    description="Stock in and out will be listed here as the team receives and sells inventory."
                />
            )}
        </section>
    );
}

export default function Dashboard({
    summary,
    trend,
    lowStock,
    recentSales,
    recentMovements,
    serviceJobs,
    serviceBilling,
    recentServiceJobs,
}: AdminDashboardData) {
    const [period, setPeriod] = useState<SalesPeriod>(30);
    const [costTab, setCostTab] = useState<'refunds' | 'tax'>('refunds');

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

    const costValue =
        costTab === 'refunds' ? currentTotals.refunds : currentTotals.tax;
    const previousCostValue =
        costTab === 'refunds' ? previousTotals.refunds : previousTotals.tax;
    const costChange = pctChange(costValue, previousCostValue);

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

    const periodStart = currentTrend[0]?.date ?? trend[0]?.date ?? '';
    const periodEnd =
        currentTrend[currentTrend.length - 1]?.date ??
        trend[trend.length - 1]?.date ??
        '';
    const exportHref = exportReport.url({
        query: {
            type: 'summary',
            date_from: periodStart,
            date_to: periodEnd,
        },
    });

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
                                Overview
                            </p>
                            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                                Dashboard
                            </h1>
                            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                Monitor sales, stock, service jobs, and billing
                                activity across the store.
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
                                    <Wrench
                                        className="h-3.5 w-3.5 text-[#0B4EA2] dark:text-[#93C5FD]"
                                        aria-hidden="true"
                                    />
                                    Services: {serviceJobs.open} open ·{' '}
                                    {serviceJobs.unassigned} unassigned
                                </span>
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-black/5 bg-white/70 px-2.5 py-1 font-medium text-slate-600 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                                    <ReceiptText
                                        className="h-3.5 w-3.5 text-violet-600 dark:text-violet-300"
                                        aria-hidden="true"
                                    />
                                    Billed: {currency(serviceBilling.issued_total)}{' '}
                                    · {serviceBilling.issued} invoices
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

                        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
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
                                    <a href={exportHref}>
                                        <Download className="mr-2 h-4 w-4" />
                                        Export
                                    </a>
                                </Button>
                                <Button
                                    asChild
                                    className="h-11 flex-1 rounded-lg sm:h-10 sm:flex-none"
                                >
                                    <Link href={adminProducts()} prefetch>
                                        <Plus className="mr-2 h-4 w-4" />
                                        Add product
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
                        title="Costs breakdown"
                        value={currency(costValue)}
                        change={costChange}
                        action={
                            <div className="inline-flex rounded-lg border border-black/5 bg-[#F7F8F4] p-0.5 dark:border-white/5 dark:bg-white/5">
                                {(['refunds', 'tax'] as const).map((tab) => (
                                    <button
                                        key={tab}
                                        type="button"
                                        onClick={() => setCostTab(tab)}
                                        aria-pressed={costTab === tab}
                                        className={cn(
                                            'rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors',
                                            costTab === tab
                                                ? 'bg-white text-[#0B1220] shadow-sm dark:bg-white/15 dark:text-white'
                                                : 'text-slate-500 hover:text-[#0B1220] dark:text-slate-400 dark:hover:text-white',
                                        )}
                                    >
                                        {tab === 'refunds' ? 'Refunds' : 'Tax'}
                                    </button>
                                ))}
                            </div>
                        }
                    >
                        <TrendChart
                            values={currentTrend.map((point) =>
                                costTab === 'refunds'
                                    ? Number(point.refunds)
                                    : Number(point.tax),
                            )}
                            labels={chartLabels}
                            tone="rose"
                        />
                    </ChartCard>
                </div>

                <ServiceOverviewPanel
                    serviceJobs={serviceJobs}
                    serviceBilling={serviceBilling}
                    recentJobs={recentServiceJobs}
                />

                <TransactionsPanel sales={recentSales} />

                <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                    <LowStockPanel items={lowStock} />
                    <MovementsPanel movements={recentMovements} />
                </div>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: adminDashboard(),
        },
    ],
};
