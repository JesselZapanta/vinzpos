import {
    ChevronLeft,
    ChevronRight,
    Eye,
    Package,
    RotateCcw,
    Search,
    ShieldAlert,
    Undo2,
    X,
} from 'lucide-react';
import { useMemo } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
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
import type { Sale } from '@/types/types';

import { cashierName, customerName, formatSoldAt } from './utils';

type Props = {
    sales: Sale[];
    loading: boolean;
    search: string;
    page: number;
    lastPage: number;
    total: number;
    from: number | null;
    to: number | null;
    busyId: number | null;
    onSearchChange: (value: string) => void;
    onClearFilters: () => void;
    onPageChange: (page: number) => void;
    onView: (sale: Sale) => void;
    onReverse: (sale: Sale) => void;
};

const tableHeadClass =
    'text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400';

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

export default function VoidSaleTable({
    sales,
    loading,
    search,
    page,
    lastPage,
    total,
    from,
    to,
    busyId,
    onSearchChange,
    onClearFilters,
    onPageChange,
    onView,
    onReverse,
}: Props) {
    const hasFilters = search !== '';
    const pages = useMemo(
        () => paginationRange(page, lastPage),
        [page, lastPage],
    );

    return (
        <section className="overflow-hidden rounded-2xl border border-black/5 bg-card shadow-sm dark:border-white/5">
            <header className="border-b border-black/5 p-4 sm:p-5 dark:border-white/5">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">
                            <Undo2 className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div>
                            <h2 className="text-sm font-semibold">
                                Voided sales
                            </h2>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                {total} {total === 1 ? 'sale' : 'sales'}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                        <div className="relative w-full sm:w-72">
                            <Search
                                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                                aria-hidden="true"
                            />
                            <Input
                                type="search"
                                value={search}
                                onChange={(event) =>
                                    onSearchChange(event.target.value)
                                }
                                placeholder="Invoice, customer, or product"
                                aria-label="Search voided sales"
                                className="h-10 rounded-lg border-black/10 bg-[#F7F8F4] pl-9 text-sm shadow-none dark:border-white/10 dark:bg-white/5"
                            />
                        </div>

                        {hasFilters && (
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={onClearFilters}
                                className="h-10 rounded-lg px-3 text-slate-500 dark:text-slate-400"
                            >
                                <X className="mr-1.5 h-4 w-4" />
                                Clear
                            </Button>
                        )}
                    </div>
                </div>
            </header>

            <div className="overflow-x-auto">
                <Table aria-label="Voided sales">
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
                                Customer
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
                                Items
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
                                Returns
                            </TableHead>
                            <TableHead
                                className={cn(
                                    tableHeadClass,
                                    'hidden xl:table-cell',
                                )}
                            >
                                Date
                            </TableHead>
                            <TableHead
                                className={cn(tableHeadClass, 'text-right')}
                            >
                                Actions
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            Array.from({ length: 5 }).map((_, index) => (
                                <TableRow
                                    key={index}
                                    className="border-black/5 dark:border-white/5"
                                >
                                    <TableCell>
                                        <div className="space-y-2">
                                            <Skeleton className="h-4 w-36" />
                                            <Skeleton className="h-3 w-44" />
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
                                        <Skeleton className="h-4 w-20" />
                                    </TableCell>
                                    <TableCell className="hidden sm:table-cell">
                                        <Skeleton className="h-5 w-20 rounded-full" />
                                    </TableCell>
                                    <TableCell className="hidden xl:table-cell">
                                        <Skeleton className="h-4 w-32" />
                                    </TableCell>
                                    <TableCell>
                                        <Skeleton className="ml-auto h-8 w-16" />
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : sales.length > 0 ? (
                            sales.map((sale) => {
                                const items = sale.items_count ?? 0;
                                const returns = sale.returns_count ?? 0;
                                const canReverse =
                                    returns === 0 && busyId !== sale.id;
                                const customer = customerName(sale);
                                const cashier = cashierName(sale);

                                return (
                                    <TableRow
                                        key={sale.id}
                                        className="border-black/5 hover:bg-[#F7F8F4] dark:border-white/5 dark:hover:bg-white/5"
                                    >
                                        <TableCell>
                                            <div className="min-w-0">
                                                <span className="block truncate text-sm font-semibold">
                                                    {sale.invoice_number}
                                                </span>
                                                <p className="truncate text-xs text-slate-500 xl:hidden dark:text-slate-400">
                                                    {formatSoldAt(sale.sold_at)}
                                                </p>
                                                <p className="line-clamp-1 text-xs whitespace-normal text-slate-500 md:hidden dark:text-slate-400">
                                                    {customer}
                                                </p>
                                                <p className="line-clamp-1 text-xs whitespace-normal text-slate-500 lg:hidden dark:text-slate-400">
                                                    {cashier}
                                                </p>
                                                <p className="text-xs text-slate-500 sm:hidden dark:text-slate-400">
                                                    {items}{' '}
                                                    {items === 1
                                                        ? 'item'
                                                        : 'items'}{' '}
                                                    · ₱
                                                    {formatMoney(
                                                        Number(sale.total),
                                                    )}
                                                </p>
                                                {returns > 0 && (
                                                    <p className="text-xs font-medium text-rose-600 sm:hidden dark:text-rose-300">
                                                        Has returns
                                                    </p>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell className="hidden md:table-cell">
                                            <p className="text-sm">
                                                {customer}
                                            </p>
                                            {sale.customer?.tin && (
                                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                                    TIN {sale.customer.tin}
                                                </p>
                                            )}
                                        </TableCell>
                                        <TableCell className="hidden text-sm lg:table-cell">
                                            {cashier}
                                        </TableCell>
                                        <TableCell className="hidden sm:table-cell">
                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-[10px] font-semibold text-slate-600 dark:bg-white/5 dark:text-slate-300">
                                                <Package
                                                    className="h-3 w-3"
                                                    aria-hidden="true"
                                                />
                                                {items}
                                            </span>
                                        </TableCell>
                                        <TableCell className="hidden text-sm font-medium tabular-nums sm:table-cell">
                                            ₱{formatMoney(Number(sale.total))}
                                        </TableCell>
                                        <TableCell className="hidden sm:table-cell">
                                            {returns > 0 ? (
                                                <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-[10px] font-semibold text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">
                                                    <ShieldAlert
                                                        className="h-3 w-3"
                                                        aria-hidden="true"
                                                    />
                                                    Has returns
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-500 dark:bg-white/5 dark:text-slate-400">
                                                    None
                                                </span>
                                            )}
                                        </TableCell>
                                        <TableCell className="hidden text-xs whitespace-nowrap text-slate-500 xl:table-cell dark:text-slate-400">
                                            {formatSoldAt(sale.sold_at)}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center justify-end gap-1">
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => onView(sale)}
                                                    disabled={
                                                        busyId === sale.id
                                                    }
                                                    aria-label={`View ${sale.invoice_number}`}
                                                    title="View sale"
                                                    className="h-8 w-8 rounded-lg text-slate-500 hover:bg-[#EDF3FF] hover:text-[#0B4EA2] dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white"
                                                >
                                                    <Eye className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() =>
                                                        onReverse(sale)
                                                    }
                                                    disabled={!canReverse}
                                                    aria-label={`Reverse ${sale.invoice_number}`}
                                                    title={
                                                        returns > 0
                                                            ? 'A sale with returns cannot be reversed'
                                                            : 'Reverse void'
                                                    }
                                                    className="h-8 w-8 rounded-lg text-slate-500 hover:bg-emerald-50 hover:text-emerald-700 disabled:pointer-events-none disabled:opacity-40 dark:text-slate-400 dark:hover:bg-emerald-500/10 dark:hover:text-emerald-300"
                                                >
                                                    <RotateCcw className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        ) : (
                            <TableRow>
                                <TableCell
                                    colSpan={8}
                                    className="py-16 text-center"
                                >
                                    <div className="flex flex-col items-center justify-center gap-2">
                                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                                            <Undo2 className="h-5 w-5" />
                                        </span>
                                        <p className="text-sm font-medium">
                                            No voided sales found
                                        </p>
                                        <p className="max-w-xs text-xs text-slate-500 dark:text-slate-400">
                                            Try a different search or clear your
                                            filters.
                                        </p>
                                        {hasFilters && (
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={onClearFilters}
                                                className="mt-2"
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
                        : 'No voided sales to show'}
                </p>

                <div className="flex items-center gap-1">
                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => onPageChange(page - 1)}
                        disabled={page <= 1 || loading}
                        aria-label="Previous page"
                        className="h-8 w-8 rounded-lg"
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
                                        item === page ? 'default' : 'ghost'
                                    }
                                    size="icon"
                                    onClick={() => onPageChange(item)}
                                    disabled={loading}
                                    aria-label={`Page ${item}`}
                                    aria-current={
                                        item === page ? 'page' : undefined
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

                    <span className="sm:hidden">
                        Page {page} of {lastPage}
                    </span>

                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => onPageChange(page + 1)}
                        disabled={page >= lastPage || loading}
                        aria-label="Next page"
                        className="h-8 w-8 rounded-lg"
                    >
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>
            </footer>
        </section>
    );
}
