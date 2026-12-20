import { Head } from '@inertiajs/react';
import axios from 'axios';
import {
    Ban,
    ChevronLeft,
    ChevronRight,
    CircleCheck,
    ClipboardList,
    Eye,
    ReceiptText,
    Search,
    X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import { ServiceJobStatusBadge } from '@/components/service-jobs/StatusBadge';
import {
    customerName,
    formatDateTime,
    personName,
    serviceJobStatusMeta,
} from '@/components/service-jobs/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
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
import { serviceBilling as cashierServiceBilling } from '@/routes/cashier';
import type {
    ServiceInvoice,
    ServiceJob,
    StoreSetting,
} from '@/types/types';

import CreateServiceInvoiceDialog from './CreateServiceInvoiceDialog';
import ServiceInvoiceDialog from './ServiceInvoiceDialog';

type BillingStats = {
    jobs: number;
    billed: number;
    issued: number;
    voided: number;
};

type JobsFilter = 'all' | 'unbilled' | 'billed';
type InvoiceStatusFilter = 'all' | 'issued' | 'void';
type BillingTab = 'jobs' | 'invoices';

type Props = {
    store: StoreSetting | null;
};

const emptyStats: BillingStats = {
    jobs: 0,
    billed: 0,
    issued: 0,
    voided: 0,
};

const tableHeadClass =
    'text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400';

const filterTriggerClassName =
    'h-11! w-full rounded-lg border-black/10 bg-[#F7F8F4] px-3 text-sm shadow-none sm:h-10! sm:w-40 dark:border-white/10 dark:bg-white/5';

const invoiceStatusMeta = {
    issued: {
        label: 'Issued',
        tone: 'bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]',
        dot: 'bg-[#0B4EA2] dark:bg-[#93C5FD]',
    },
    void: {
        label: 'Void',
        tone: 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300',
        dot: 'bg-rose-500',
    },
} as const;

function paginationRange(
    current: number,
    last: number,
): Array<number | 'ellipsis'> {
    if (last <= 7) {
        return Array.from({ length: last }, (_, index) => index + 1);
    }

    const pages = new Set<number>([1, last, current - 1, current, current + 1]);
    const sorted = [...pages]
        .filter((page) => page >= 1 && page <= last)
        .sort((a, b) => a - b);
    const range: Array<number | 'ellipsis'> = [];

    sorted.forEach((page, index) => {
        if (index > 0 && page - sorted[index - 1] > 1) {
            range.push('ellipsis');
        }

        range.push(page);
    });

    return range;
}

export default function Index({ store }: Props) {
    const [tab, setTab] = useState<BillingTab>('jobs');
    const [search, setSearch] = useState('');
    const [jobFilter, setJobFilter] = useState<JobsFilter>('all');
    const [invoiceStatus, setInvoiceStatus] =
        useState<InvoiceStatusFilter>('all');

    const [jobs, setJobs] = useState<ServiceJob[]>([]);
    const [invoices, setInvoices] = useState<ServiceInvoice[]>([]);
    const [stats, setStats] = useState<BillingStats>(emptyStats);
    const [loading, setLoading] = useState(true);

    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [from, setFrom] = useState<number | null>(null);
    const [to, setTo] = useState<number | null>(null);
    const [busyId, setBusyId] = useState<number | null>(null);

    const [billingJob, setBillingJob] = useState<ServiceJob | null>(null);
    const [createOpen, setCreateOpen] = useState(false);
    const [invoice, setInvoice] = useState<ServiceInvoice | null>(null);
    const [invoiceOpen, setInvoiceOpen] = useState(false);

    const fetchData = useCallback(
        async (pageNumber = 1) => {
            setLoading(true);

            try {
                const response = await axios.get(
                    '/cashier/service-billing/getdata',
                    {
                        params: {
                            tab,
                            page: pageNumber,
                            search: search || undefined,
                            filter:
                                tab === 'jobs'
                                    ? jobFilter === 'all'
                                        ? undefined
                                        : jobFilter
                                    : undefined,
                            status:
                                tab === 'invoices'
                                    ? invoiceStatus === 'all'
                                        ? undefined
                                        : invoiceStatus
                                    : undefined,
                        },
                    },
                );

                setStats(response.data.stats ?? emptyStats);

                const paginator =
                    tab === 'jobs'
                        ? response.data.jobs
                        : response.data.invoices;

                if (tab === 'jobs') {
                    setJobs(paginator.data ?? []);
                } else {
                    setInvoices(paginator.data ?? []);
                }

                setPage(paginator.current_page);
                setLastPage(paginator.last_page);
                setTotal(paginator.total);
                setFrom(paginator.from ?? null);
                setTo(paginator.to ?? null);
            } catch (error: any) {
                toast.error(
                    error.response?.data?.message ??
                        'Failed to load service billing data.',
                );
            } finally {
                setLoading(false);
            }
        },
        [invoiceStatus, jobFilter, search, tab],
    );

    useEffect(() => {
        const timer = setTimeout(() => {
            void fetchData(1);
        }, 300);

        return () => clearTimeout(timer);
    }, [fetchData]);

    const pages = useMemo(
        () => paginationRange(page, lastPage),
        [page, lastPage],
    );

    const hasFilters =
        search !== '' ||
        (tab === 'jobs' && jobFilter !== 'all') ||
        (tab === 'invoices' && invoiceStatus !== 'all');

    const clearFilters = () => {
        setSearch('');
        setJobFilter('all');
        setInvoiceStatus('all');
    };

    const openInvoice = async (invoiceId: number) => {
        setBusyId(invoiceId);

        try {
            const response = await axios.get(
                `/cashier/service-billing/${invoiceId}/show`,
            );
            setInvoice(response.data.invoice);
            setInvoiceOpen(true);
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ??
                    'Failed to load the service invoice.',
            );
        } finally {
            setBusyId(null);
        }
    };

    const openJob = async (job: ServiceJob) => {
        setBusyId(job.id);

        try {
            const response = await axios.get(
                `/cashier/service-billing/jobs/${job.id}/show`,
            );
            const detail = response.data.job as ServiceJob;
            const activeInvoice = detail.invoices?.[0];

            if (activeInvoice) {
                setInvoice(activeInvoice);
                setInvoiceOpen(true);
            } else {
                setBillingJob(detail);
                setCreateOpen(true);
            }
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ??
                    'Failed to load the service job.',
            );
        } finally {
            setBusyId(null);
        }
    };

    const handleCreated = (created: ServiceInvoice) => {
        setCreateOpen(false);
        setBillingJob(null);
        setInvoice(created);
        setInvoiceOpen(true);
        void fetchData(tab === 'jobs' ? page : 1);
    };

    const statCards = [
        {
            label: 'Service jobs',
            value: stats.jobs,
            icon: ClipboardList,
            tone: 'bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]',
        },
        {
            label: 'Billed jobs',
            value: stats.billed,
            icon: CircleCheck,
            tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300',
        },
        {
            label: 'Issued invoices',
            value: stats.issued,
            icon: ReceiptText,
            tone: 'bg-[#FFF4C2] text-[#0B1220] dark:bg-[#FFD400]/15 dark:text-[#FFD400]',
        },
        {
            label: 'Voided invoices',
            value: stats.voided,
            icon: Ban,
            tone: 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300',
        },
    ];

    return (
        <>
            <Head title="Service Billing">
                <meta name="robots" content="noindex, nofollow" />
            </Head>

            <div className="flex flex-1 flex-col gap-5 p-4 sm:p-5 lg:p-6">
                <section className="relative overflow-hidden rounded-2xl border border-black/5 bg-linear-to-br from-[#F7FAFF] via-white to-[#FFFDF5] shadow-sm dark:border-white/5 dark:bg-card dark:bg-none">
                    <div
                        className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-[#0B4EA2]/10 dark:bg-[#93C5FD]/10"
                        aria-hidden="true"
                    />
                    <div
                        className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-[#FFD400]/20"
                        aria-hidden="true"
                    />

                    <div className="relative p-5 sm:p-6">
                        <div className="max-w-xl">
                            <p className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.18em] text-[#0B4EA2] uppercase dark:text-[#93C5FD]">
                                <span
                                    className="h-1.5 w-1.5 rounded-full bg-[#FFD400]"
                                    aria-hidden="true"
                                />
                                Service
                            </p>
                            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                                Service billing
                            </h1>
                            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                Bill parts used on service jobs plus
                                service/labor fees, print invoices, and void
                                issued invoices.
                            </p>
                        </div>
                    </div>

                    <dl className="relative grid grid-cols-2 gap-px border-t border-black/5 bg-border sm:grid-cols-4 dark:border-white/5">
                        {statCards.map((stat) => {
                            const Icon = stat.icon;

                            return (
                                <div
                                    key={stat.label}
                                    className="flex items-center gap-3 bg-card p-4 sm:p-5"
                                >
                                    <span
                                        className={cn(
                                            'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
                                            stat.tone,
                                        )}
                                    >
                                        <Icon
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div className="min-w-0">
                                        <dt className="text-[10px] font-medium tracking-[0.14em] text-slate-500 uppercase dark:text-slate-400">
                                            {stat.label}
                                        </dt>
                                        <dd className="mt-0.5 truncate text-lg font-semibold tabular-nums">
                                            {stat.value}
                                        </dd>
                                    </div>
                                </div>
                            );
                        })}
                    </dl>
                </section>

                <section className="overflow-hidden rounded-2xl border border-black/5 bg-card shadow-sm dark:border-white/5">
                    <header className="space-y-3 border-b border-black/5 p-4 sm:p-5 dark:border-white/5">
                        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                            <div className="flex flex-wrap items-center gap-2">
                                <Button
                                    type="button"
                                    variant={
                                        tab === 'jobs' ? 'default' : 'outline'
                                    }
                                    onClick={() => setTab('jobs')}
                                    className="h-11 rounded-lg px-3 text-xs sm:h-10 sm:px-4 sm:text-sm"
                                >
                                    <ClipboardList className="mr-1.5 h-4 w-4" />
                                    Jobs to bill
                                </Button>
                                <Button
                                    type="button"
                                    variant={
                                        tab === 'invoices'
                                            ? 'default'
                                            : 'outline'
                                    }
                                    onClick={() => setTab('invoices')}
                                    className="h-11 rounded-lg px-3 text-xs sm:h-10 sm:px-4 sm:text-sm"
                                >
                                    <ReceiptText className="mr-1.5 h-4 w-4" />
                                    Invoices
                                </Button>
                            </div>

                            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                                <div className="relative w-full sm:w-64">
                                    <Search
                                        className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                                        aria-hidden="true"
                                    />
                                    <Input
                                        type="search"
                                        value={search}
                                        onChange={(event) =>
                                            setSearch(event.target.value)
                                        }
                                        placeholder={
                                            tab === 'jobs'
                                                ? 'Search job, title, or customer'
                                                : 'Search invoice, job, or customer'
                                        }
                                        aria-label="Search service billing"
                                        className="h-11 rounded-lg border-black/10 bg-[#F7F8F4] pl-9 text-sm shadow-none sm:h-10 dark:border-white/10 dark:bg-white/5"
                                    />
                                </div>

                                {tab === 'jobs' ? (
                                    <Select
                                        value={jobFilter}
                                        onValueChange={(value) =>
                                            setJobFilter(value as JobsFilter)
                                        }
                                    >
                                        <SelectTrigger
                                            aria-label="Filter jobs by billing"
                                            className={filterTriggerClassName}
                                        >
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">
                                                All jobs
                                            </SelectItem>
                                            <SelectItem value="unbilled">
                                                Unbilled
                                            </SelectItem>
                                            <SelectItem value="billed">
                                                Billed
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                ) : (
                                    <Select
                                        value={invoiceStatus}
                                        onValueChange={(value) =>
                                            setInvoiceStatus(
                                                value as InvoiceStatusFilter,
                                            )
                                        }
                                    >
                                        <SelectTrigger
                                            aria-label="Filter invoices by status"
                                            className={filterTriggerClassName}
                                        >
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">
                                                All statuses
                                            </SelectItem>
                                            <SelectItem value="issued">
                                                Issued
                                            </SelectItem>
                                            <SelectItem value="void">
                                                Void
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                )}

                                {hasFilters && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        onClick={clearFilters}
                                        className="h-11 rounded-lg px-3 text-slate-500 sm:h-10 dark:text-slate-400"
                                    >
                                        <X className="mr-1.5 h-4 w-4" />
                                        Clear
                                    </Button>
                                )}
                            </div>
                        </div>
                    </header>

                    {tab === 'jobs' ? (
                        <>
                            <div className="overflow-x-auto">
                                <Table aria-label="Service jobs for billing">
                                    <TableHeader>
                                        <TableRow className="border-black/5 bg-[#F7F8F4] hover:bg-[#F7F8F4] dark:border-white/5 dark:bg-white/5 dark:hover:bg-white/5">
                                            <TableHead className={tableHeadClass}>
                                                Job
                                            </TableHead>
                                            <TableHead
                                                className={cn(
                                                    tableHeadClass,
                                                    'hidden md:table-cell',
                                                )}
                                            >
                                                Customer
                                            </TableHead>
                                            <TableHead
                                                className={cn(
                                                    tableHeadClass,
                                                    'hidden lg:table-cell',
                                                )}
                                            >
                                                Service
                                            </TableHead>
                                            <TableHead
                                                className={cn(
                                                    tableHeadClass,
                                                    'hidden sm:table-cell',
                                                )}
                                            >
                                                Items
                                            </TableHead>
                                            <TableHead
                                                className={cn(
                                                    tableHeadClass,
                                                    'hidden sm:table-cell',
                                                )}
                                            >
                                                Status
                                            </TableHead>
                                            <TableHead
                                                className={cn(
                                                    tableHeadClass,
                                                    'text-right',
                                                )}
                                            >
                                                Billing
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {loading ? (
                                            Array.from({ length: 5 }).map(
                                                (_, index) => (
                                                    <TableRow
                                                        key={index}
                                                        className="border-black/5 dark:border-white/5"
                                                    >
                                                        <TableCell>
                                                            <div className="space-y-2">
                                                                <Skeleton className="h-4 w-24" />
                                                                <Skeleton className="h-3 w-36" />
                                                                <Skeleton className="h-3 w-28" />
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="hidden md:table-cell">
                                                            <Skeleton className="h-4 w-28" />
                                                        </TableCell>
                                                        <TableCell className="hidden lg:table-cell">
                                                            <Skeleton className="h-4 w-24" />
                                                        </TableCell>
                                                        <TableCell className="hidden sm:table-cell">
                                                            <Skeleton className="h-5 w-12 rounded-full" />
                                                        </TableCell>
                                                        <TableCell className="hidden sm:table-cell">
                                                            <Skeleton className="h-5 w-20 rounded-full" />
                                                        </TableCell>
                                                        <TableCell>
                                                            <Skeleton className="ml-auto h-8 w-20" />
                                                        </TableCell>
                                                    </TableRow>
                                                ),
                                            )
                                        ) : jobs.length > 0 ? (
                                            jobs.map((job) => {
                                                const meta =
                                                    serviceJobStatusMeta[
                                                        job.status
                                                    ];
                                                const activeInvoice =
                                                    job.invoices?.[0] ?? null;
                                                const cancelled =
                                                    job.status === 'cancelled';
                                                const itemsCount =
                                                    job.items_count ?? 0;

                                                return (
                                                    <TableRow
                                                        key={job.id}
                                                        className="border-black/5 hover:bg-[#F7F8F4] dark:border-white/5 dark:hover:bg-white/5"
                                                    >
                                                        <TableCell>
                                                            <div className="min-w-0">
                                                                <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                                                                    <span className="truncate text-sm font-semibold">
                                                                        {
                                                                            job.job_number
                                                                        }
                                                                    </span>
                                                                    <span
                                                                        className={cn(
                                                                            'h-1.5 w-1.5 shrink-0 rounded-full sm:hidden',
                                                                            meta.dot,
                                                                        )}
                                                                        aria-hidden="true"
                                                                    />
                                                                </div>
                                                                <p className="truncate text-xs font-medium text-slate-700 dark:text-slate-300">
                                                                    {job.title}
                                                                </p>
                                                                <p className="truncate text-xs text-slate-500 md:hidden dark:text-slate-400">
                                                                    {customerName(
                                                                        job.customer,
                                                                    )}
                                                                </p>
                                                                <p className="truncate text-xs text-slate-500 sm:hidden dark:text-slate-400">
                                                                    {itemsCount}{' '}
                                                                    {itemsCount ===
                                                                    1
                                                                        ? 'item'
                                                                        : 'items'}{' '}
                                                                    ·{' '}
                                                                    {activeInvoice
                                                                        ? activeInvoice.invoice_number
                                                                        : cancelled
                                                                          ? 'Cancelled'
                                                                          : 'Unbilled'}
                                                                </p>
                                                            </div>
                                                        </TableCell>

                                                        <TableCell className="hidden md:table-cell">
                                                            <p className="text-sm">
                                                                {customerName(
                                                                    job.customer,
                                                                )}
                                                            </p>
                                                            {job.customer?.tin && (
                                                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                                                    TIN{' '}
                                                                    {
                                                                        job
                                                                            .customer
                                                                            .tin
                                                                    }
                                                                </p>
                                                            )}
                                                        </TableCell>

                                                        <TableCell className="hidden text-sm lg:table-cell">
                                                            {job.service_type
                                                                ?.name ?? '—'}
                                                        </TableCell>

                                                        <TableCell className="hidden sm:table-cell">
                                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-[10px] font-semibold text-slate-600 dark:bg-white/5 dark:text-slate-300">
                                                                <ClipboardList
                                                                    className="h-3 w-3"
                                                                    aria-hidden="true"
                                                                />
                                                                {itemsCount}
                                                            </span>
                                                        </TableCell>

                                                        <TableCell className="hidden sm:table-cell">
                                                            <ServiceJobStatusBadge
                                                                status={
                                                                    job.status
                                                                }
                                                            />
                                                        </TableCell>

                                                        <TableCell>
                                                            <div className="flex justify-end">
                                                                {activeInvoice ? (
                                                                    <Button
                                                                        type="button"
                                                                        variant="outline"
                                                                        onClick={() =>
                                                                            void openInvoice(
                                                                                activeInvoice.id,
                                                                            )
                                                                        }
                                                                        disabled={
                                                                            busyId ===
                                                                            activeInvoice.id
                                                                        }
                                                                        aria-label={`View bill ${activeInvoice.invoice_number}`}
                                                                        title="View bill"
                                                                        className="h-11 rounded-lg px-3 text-xs sm:h-8"
                                                                    >
                                                                        {busyId ===
                                                                        activeInvoice.id ? (
                                                                            <Spinner />
                                                                        ) : (
                                                                            <Eye className="h-3.5 w-3.5 sm:mr-1.5" />
                                                                        )}
                                                                        <span className="hidden sm:inline">
                                                                            View
                                                                            bill
                                                                        </span>
                                                                    </Button>
                                                                ) : (
                                                                    <Button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            void openJob(
                                                                                job,
                                                                            )
                                                                        }
                                                                        disabled={
                                                                            busyId ===
                                                                                job.id ||
                                                                            cancelled
                                                                        }
                                                                        aria-label={`Bill ${job.job_number}`}
                                                                        title={
                                                                            cancelled
                                                                                ? 'Cancelled jobs cannot be billed'
                                                                                : 'Bill job'
                                                                        }
                                                                        className="h-11 rounded-lg px-3 text-xs sm:h-8"
                                                                    >
                                                                        {busyId ===
                                                                        job.id ? (
                                                                            <Spinner />
                                                                        ) : (
                                                                            <ReceiptText className="h-3.5 w-3.5 sm:mr-1.5" />
                                                                        )}
                                                                        <span className="hidden sm:inline">
                                                                            Bill
                                                                            job
                                                                        </span>
                                                                    </Button>
                                                                )}
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                );
                                            })
                                        ) : (
                                            <TableRow>
                                                <TableCell
                                                    colSpan={6}
                                                    className="py-16 text-center"
                                                >
                                                    <div className="flex flex-col items-center justify-center gap-2">
                                                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                                                            <ClipboardList className="h-5 w-5" />
                                                        </span>
                                                        <p className="text-sm font-medium">
                                                            No service jobs
                                                            found
                                                        </p>
                                                        <p className="max-w-xs text-xs text-slate-500 dark:text-slate-400">
                                                            Try a different
                                                            search or clear your
                                                            filters.
                                                        </p>
                                                        {hasFilters && (
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={
                                                                    clearFilters
                                                                }
                                                                className="mt-2 h-11 rounded-lg px-3 sm:h-8"
                                                            >
                                                                Clear filters
                                                            </Button>
                                                        )}
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </div>

                            <footer className="flex flex-col gap-3 border-t border-black/5 px-4 py-3 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:border-white/5 dark:text-slate-400">
                                <p>
                                    {total > 0
                                        ? `Showing ${from ?? 0}–${to ?? 0} of ${total}`
                                        : 'No service jobs to show'}
                                </p>
                                <div className="flex items-center gap-1">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon"
                                        onClick={() =>
                                            void fetchData(page - 1)
                                        }
                                        disabled={page <= 1 || loading}
                                        aria-label="Previous page"
                                        className="h-11 w-11 rounded-lg sm:h-8 sm:w-8"
                                    >
                                        <ChevronLeft className="h-4 w-4" />
                                    </Button>
                                    <span className="px-2 sm:hidden">
                                        Page {page} of {lastPage}
                                    </span>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon"
                                        onClick={() =>
                                            void fetchData(page + 1)
                                        }
                                        disabled={
                                            page >= lastPage || loading
                                        }
                                        aria-label="Next page"
                                        className="h-11 w-11 rounded-lg sm:h-8 sm:w-8"
                                    >
                                        <ChevronRight className="h-4 w-4" />
                                    </Button>
                                </div>
                            </footer>
                        </>
                    ) : (
                        <>
                            <div className="overflow-x-auto">
                                <Table aria-label="Service invoices">
                                    <TableHeader>
                                        <TableRow className="border-black/5 bg-[#F7F8F4] hover:bg-[#F7F8F4] dark:border-white/5 dark:bg-white/5 dark:hover:bg-white/5">
                                            <TableHead className={tableHeadClass}>
                                                Invoice
                                            </TableHead>
                                            <TableHead
                                                className={cn(
                                                    tableHeadClass,
                                                    'hidden md:table-cell',
                                                )}
                                            >
                                                Job
                                            </TableHead>
                                            <TableHead
                                                className={cn(
                                                    tableHeadClass,
                                                    'hidden lg:table-cell',
                                                )}
                                            >
                                                Cashier
                                            </TableHead>
                                            <TableHead
                                                className={cn(
                                                    tableHeadClass,
                                                    'hidden sm:table-cell',
                                                )}
                                            >
                                                Total
                                            </TableHead>
                                            <TableHead
                                                className={cn(
                                                    tableHeadClass,
                                                    'hidden sm:table-cell',
                                                )}
                                            >
                                                Status
                                            </TableHead>
                                            <TableHead
                                                className={cn(
                                                    tableHeadClass,
                                                    'text-right',
                                                )}
                                            >
                                                Action
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {loading ? (
                                            Array.from({ length: 5 }).map(
                                                (_, index) => (
                                                    <TableRow
                                                        key={index}
                                                        className="border-black/5 dark:border-white/5"
                                                    >
                                                        <TableCell>
                                                            <div className="space-y-2">
                                                                <Skeleton className="h-4 w-28" />
                                                                <Skeleton className="h-3 w-40" />
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="hidden md:table-cell">
                                                            <Skeleton className="h-4 w-24" />
                                                        </TableCell>
                                                        <TableCell className="hidden lg:table-cell">
                                                            <Skeleton className="h-4 w-24" />
                                                        </TableCell>
                                                        <TableCell className="hidden sm:table-cell">
                                                            <Skeleton className="h-4 w-20" />
                                                        </TableCell>
                                                        <TableCell className="hidden sm:table-cell">
                                                            <Skeleton className="h-5 w-16 rounded-full" />
                                                        </TableCell>
                                                        <TableCell>
                                                            <Skeleton className="ml-auto h-8 w-8" />
                                                        </TableCell>
                                                    </TableRow>
                                                ),
                                            )
                                        ) : invoices.length > 0 ? (
                                            invoices.map((item) => {
                                                const meta =
                                                    invoiceStatusMeta[
                                                        item.status
                                                    ];

                                                return (
                                                    <TableRow
                                                        key={item.id}
                                                        className="border-black/5 hover:bg-[#F7F8F4] dark:border-white/5 dark:hover:bg-white/5"
                                                    >
                                                        <TableCell>
                                                            <div className="min-w-0">
                                                                <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                                                                    <span className="truncate text-sm font-semibold">
                                                                        {
                                                                            item.invoice_number
                                                                        }
                                                                    </span>
                                                                    <span
                                                                        className={cn(
                                                                            'h-1.5 w-1.5 shrink-0 rounded-full sm:hidden',
                                                                            meta.dot,
                                                                        )}
                                                                        aria-hidden="true"
                                                                    />
                                                                </div>
                                                                <p className="truncate text-xs text-slate-500 md:hidden dark:text-slate-400">
                                                                    {item
                                                                        .service_job
                                                                        ?.job_number ??
                                                                        '—'}{' '}
                                                                    ·{' '}
                                                                    {customerName(
                                                                        item
                                                                            .service_job
                                                                            ?.customer,
                                                                    )}
                                                                </p>
                                                                <p className="truncate text-xs text-slate-500 sm:hidden dark:text-slate-400">
                                                                    {formatMoney(
                                                                        item.total ??
                                                                            0,
                                                                    )}{' '}
                                                                    ·{' '}
                                                                    {meta.label}
                                                                </p>
                                                            </div>
                                                        </TableCell>

                                                        <TableCell className="hidden md:table-cell">
                                                            <p className="text-sm">
                                                                {item
                                                                    .service_job
                                                                    ?.job_number ??
                                                                    '—'}
                                                            </p>
                                                            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                                                                {item
                                                                    .service_job
                                                                    ?.title ??
                                                                    '—'}
                                                            </p>
                                                        </TableCell>

                                                        <TableCell className="hidden lg:table-cell">
                                                            <p className="text-sm">
                                                                {personName(
                                                                    item.cashier,
                                                                )}
                                                            </p>
                                                        </TableCell>

                                                        <TableCell className="hidden text-sm font-medium tabular-nums sm:table-cell">
                                                            {formatMoney(
                                                                item.total ?? 0,
                                                            )}
                                                        </TableCell>

                                                        <TableCell className="hidden sm:table-cell">
                                                            <span
                                                                className={cn(
                                                                    'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-wide uppercase',
                                                                    meta.tone,
                                                                )}
                                                            >
                                                                <span
                                                                    className={cn(
                                                                        'h-1.5 w-1.5 rounded-full',
                                                                        meta.dot,
                                                                    )}
                                                                    aria-hidden="true"
                                                                />
                                                                {meta.label}
                                                            </span>
                                                        </TableCell>

                                                        <TableCell>
                                                            <div className="flex justify-end">
                                                                <Button
                                                                    type="button"
                                                                    variant="outline"
                                                                    size="icon"
                                                                    onClick={() =>
                                                                        void openInvoice(
                                                                            item.id,
                                                                        )
                                                                    }
                                                                    disabled={
                                                                        busyId ===
                                                                        item.id
                                                                    }
                                                                    aria-label={`Open invoice ${item.invoice_number}`}
                                                                    title="Open invoice"
                                                                    className="h-11 w-11 rounded-lg sm:h-8 sm:w-8"
                                                                >
                                                                    {busyId ===
                                                                    item.id ? (
                                                                        <Spinner />
                                                                    ) : (
                                                                        <Eye className="h-3.5 w-3.5" />
                                                                    )}
                                                                </Button>
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                );
                                            })
                                        ) : (
                                            <TableRow>
                                                <TableCell
                                                    colSpan={6}
                                                    className="py-16 text-center"
                                                >
                                                    <div className="flex flex-col items-center justify-center gap-2">
                                                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                                                            <ReceiptText className="h-5 w-5" />
                                                        </span>
                                                        <p className="text-sm font-medium">
                                                            No service invoices
                                                            found
                                                        </p>
                                                        <p className="max-w-xs text-xs text-slate-500 dark:text-slate-400">
                                                            Create a bill from
                                                            the Jobs to bill tab.
                                                        </p>
                                                        {hasFilters && (
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={
                                                                    clearFilters
                                                                }
                                                                className="mt-2 h-11 rounded-lg px-3 sm:h-8"
                                                            >
                                                                Clear filters
                                                            </Button>
                                                        )}
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </div>

                            <footer className="flex flex-col gap-3 border-t border-black/5 px-4 py-3 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:border-white/5 dark:text-slate-400">
                                <p>
                                    {total > 0
                                        ? `Showing ${from ?? 0}–${to ?? 0} of ${total}`
                                        : 'No invoices to show'}
                                </p>
                                <div className="flex items-center gap-1">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon"
                                        onClick={() =>
                                            void fetchData(page - 1)
                                        }
                                        disabled={page <= 1 || loading}
                                        aria-label="Previous page"
                                        className="h-11 w-11 rounded-lg sm:h-8 sm:w-8"
                                    >
                                        <ChevronLeft className="h-4 w-4" />
                                    </Button>
                                    <div className="hidden items-center gap-1 sm:flex">
                                        {pages.map((item, index) =>
                                            item === 'ellipsis' ? (
                                                <span
                                                    key={`ellipsis-${index}`}
                                                    className="px-1.5"
                                                >
                                                    …
                                                </span>
                                            ) : (
                                                <Button
                                                    key={item}
                                                    type="button"
                                                    variant={
                                                        item === page
                                                            ? 'default'
                                                            : 'ghost'
                                                    }
                                                    size="icon"
                                                    onClick={() =>
                                                        void fetchData(item)
                                                    }
                                                    disabled={loading}
                                                    aria-label={`Page ${item}`}
                                                    aria-current={
                                                        item === page
                                                            ? 'page'
                                                            : undefined
                                                    }
                                                    className={cn(
                                                        'h-8 w-8 rounded-lg text-xs',
                                                        item !== page &&
                                                            'text-slate-600 dark:text-slate-400',
                                                    )}
                                                >
                                                    {item}
                                                </Button>
                                            ),
                                        )}
                                    </div>
                                    <span className="px-2 sm:hidden">
                                        Page {page} of {lastPage}
                                    </span>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon"
                                        onClick={() =>
                                            void fetchData(page + 1)
                                        }
                                        disabled={
                                            page >= lastPage || loading
                                        }
                                        aria-label="Next page"
                                        className="h-11 w-11 rounded-lg sm:h-8 sm:w-8"
                                    >
                                        <ChevronRight className="h-4 w-4" />
                                    </Button>
                                </div>
                            </footer>
                        </>
                    )}
                </section>
            </div>

            <CreateServiceInvoiceDialog
                open={createOpen}
                onOpenChange={(open) => {
                    setCreateOpen(open);

                    if (!open) {
                        setBillingJob(null);
                    }
                }}
                job={billingJob}
                onCreated={handleCreated}
            />

            <ServiceInvoiceDialog
                open={invoiceOpen}
                onOpenChange={setInvoiceOpen}
                invoice={invoice}
                store={store}
                onChanged={() => void fetchData(page)}
            />
        </>
    );
}

Index.layout = {
    breadcrumbs: [
        {
            title: 'Service Billing',
            href: cashierServiceBilling(),
        },
    ],
};
