import {
    ChevronLeft,
    ChevronRight,
    ClipboardList,
    MoreHorizontal,
    Package,
    Search,
    TriangleAlert,
    X,
} from 'lucide-react';
import { useMemo, useState } from 'react';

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
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import type { PurchaseOrder } from '@/types/types';

export type StatusFilter =
    | 'all'
    | 'draft'
    | 'ordered'
    | 'received'
    | 'cancelled';

type Props = {
    orders: PurchaseOrder[];
    loading: boolean;
    search: string;
    statusFilter: StatusFilter;
    page: number;
    lastPage: number;
    total: number;
    from: number | null;
    to: number | null;
    busyId: number | null;
    onSearchChange: (value: string) => void;
    onStatusFilterChange: (value: StatusFilter) => void;
    onClearFilters: () => void;
    onPageChange: (page: number) => void;
    onView: (order: PurchaseOrder) => void;
    onEdit: (order: PurchaseOrder) => void;
    onOrder: (order: PurchaseOrder) => void;
    onReceive: (order: PurchaseOrder) => void;
    onCancel: (order: PurchaseOrder) => void;
    onDelete: (order: PurchaseOrder) => Promise<void>;
};

const statusMeta = {
    draft: {
        label: 'Draft',
        tone: 'bg-slate-100 text-slate-600 dark:bg-white/5 dark:text-slate-300',
        dot: 'bg-slate-400',
    },
    ordered: {
        label: 'Ordered',
        tone: 'bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]',
        dot: 'bg-[#0B4EA2] dark:bg-[#93C5FD]',
    },
    received: {
        label: 'Received',
        tone: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
        dot: 'bg-emerald-500',
    },
    cancelled: {
        label: 'Cancelled',
        tone: 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300',
        dot: 'bg-rose-500',
    },
} as const;

const filterTriggerClassName =
    'h-10! w-full rounded-lg border-black/10 bg-[#F7F8F4] px-3 text-sm shadow-none sm:w-40 dark:border-white/10 dark:bg-white/5';

const tableHeadClass =
    'text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400';

function formatDate(value: string | null | undefined): string {
    if (!value) {
        return '—';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return '—';
    }

    return date.toLocaleDateString('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
}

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

export default function PurchaseOrderTable({
    orders,
    loading,
    search,
    statusFilter,
    page,
    lastPage,
    total,
    from,
    to,
    busyId,
    onSearchChange,
    onStatusFilterChange,
    onClearFilters,
    onPageChange,
    onView,
    onEdit,
    onOrder,
    onReceive,
    onCancel,
    onDelete,
}: Props) {
    const [deleteTarget, setDeleteTarget] = useState<PurchaseOrder | null>(
        null,
    );
    const [confirmingDelete, setConfirmingDelete] = useState(false);

    const hasFilters = search !== '' || statusFilter !== 'all';
    const pages = useMemo(
        () => paginationRange(page, lastPage),
        [page, lastPage],
    );

    const handleDelete = async () => {
        if (!deleteTarget) {
            return;
        }

        setConfirmingDelete(true);

        try {
            await onDelete(deleteTarget);
            setDeleteTarget(null);
        } catch {
            /* the parent surfaces the error toast */
        } finally {
            setConfirmingDelete(false);
        }
    };

    return (
        <>
            <section className="overflow-hidden rounded-2xl border border-black/5 bg-card shadow-sm dark:border-white/5">
                <header className="border-b border-black/5 p-4 sm:p-5 dark:border-white/5">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex items-center gap-2.5">
                            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                                <ClipboardList
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <div>
                                <h2 className="text-sm font-semibold">
                                    Purchase orders
                                </h2>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    {total} {total === 1 ? 'order' : 'orders'}
                                </p>
                            </div>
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
                                        onSearchChange(event.target.value)
                                    }
                                    placeholder="Search PO number or supplier"
                                    aria-label="Search purchase orders"
                                    className="h-10 rounded-lg border-black/10 bg-[#F7F8F4] pl-9 text-sm shadow-none dark:border-white/10 dark:bg-white/5"
                                />
                            </div>

                            <Select
                                value={statusFilter}
                                onValueChange={(value) =>
                                    onStatusFilterChange(value as StatusFilter)
                                }
                            >
                                <SelectTrigger
                                    aria-label="Filter by status"
                                    className={filterTriggerClassName}
                                >
                                    <SelectValue placeholder="All statuses" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All statuses
                                    </SelectItem>
                                    <SelectItem value="draft">Draft</SelectItem>
                                    <SelectItem value="ordered">
                                        Ordered
                                    </SelectItem>
                                    <SelectItem value="received">
                                        Received
                                    </SelectItem>
                                    <SelectItem value="cancelled">
                                        Cancelled
                                    </SelectItem>
                                </SelectContent>
                            </Select>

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
                    <Table aria-label="Purchase orders">
                        <TableHeader>
                            <TableRow className="border-black/5 bg-[#F7F8F4] hover:bg-[#F7F8F4] dark:border-white/5 dark:bg-white/5 dark:hover:bg-white/5">
                                <TableHead className={tableHeadClass}>
                                    PO Number
                                </TableHead>
                                <TableHead
                                    className={cn(
                                        tableHeadClass,
                                        'hidden md:table-cell',
                                    )}
                                >
                                    Supplier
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
                                    Status
                                </TableHead>
                                <TableHead
                                    className={cn(
                                        tableHeadClass,
                                        'hidden lg:table-cell',
                                    )}
                                >
                                    Created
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
                                                <Skeleton className="h-4 w-28" />
                                                <Skeleton className="h-3 w-36" />
                                            </div>
                                        </TableCell>
                                        <TableCell className="hidden md:table-cell">
                                            <Skeleton className="h-4 w-32" />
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
                                        <TableCell className="hidden lg:table-cell">
                                            <Skeleton className="h-4 w-24" />
                                        </TableCell>
                                        <TableCell>
                                            <Skeleton className="ml-auto h-8 w-8" />
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : orders.length > 0 ? (
                                orders.map((order) => {
                                    const meta = statusMeta[order.status];
                                    const isDraft = order.status === 'draft';
                                    const canReceive =
                                        order.status === 'draft' ||
                                        order.status === 'ordered';
                                    const canCancel = canReceive;
                                    const canDelete = isDraft;
                                    const supplier =
                                        order.supplier?.name ??
                                        'Unknown supplier';
                                    const items = order.items?.length ?? 0;

                                    return (
                                        <TableRow
                                            key={order.id}
                                            className="border-black/5 hover:bg-[#F7F8F4] dark:border-white/5 dark:hover:bg-white/5"
                                        >
                                            <TableCell>
                                                <div className="min-w-0">
                                                    <div className="flex min-w-0 items-center gap-2">
                                                        <span className="truncate text-sm font-semibold">
                                                            {order.po_number}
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
                                                        {supplier}
                                                    </p>
                                                    <p className="text-xs text-slate-500 sm:hidden dark:text-slate-400">
                                                        ₱
                                                        {formatMoney(
                                                            order.total,
                                                        )}{' '}
                                                        · {items}{' '}
                                                        {items === 1
                                                            ? 'item'
                                                            : 'items'}
                                                    </p>
                                                    <p className="text-xs text-slate-500 lg:hidden dark:text-slate-400">
                                                        {formatDate(
                                                            order.created_at,
                                                        )}
                                                    </p>
                                                </div>
                                            </TableCell>
                                            <TableCell className="hidden md:table-cell">
                                                <p className="text-sm">
                                                    {supplier}
                                                </p>
                                                {order.user && (
                                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                                        {order.user.first_name}{' '}
                                                        {order.user.last_name}
                                                    </p>
                                                )}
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
                                                ₱{formatMoney(order.total)}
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
                                            <TableCell className="hidden text-xs whitespace-nowrap text-slate-500 lg:table-cell dark:text-slate-400">
                                                {formatDate(order.created_at)}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex justify-end">
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger
                                                            asChild
                                                        >
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                disabled={
                                                                    busyId ===
                                                                    order.id
                                                                }
                                                                className="h-8 w-8 rounded-lg text-slate-500 dark:text-slate-400"
                                                                aria-label={`Actions for ${order.po_number}`}
                                                            >
                                                                <MoreHorizontal className="h-4 w-4" />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
                                                            <DropdownMenuItem
                                                                onSelect={() =>
                                                                    onView(
                                                                        order,
                                                                    )
                                                                }
                                                            >
                                                                View details
                                                            </DropdownMenuItem>

                                                            {isDraft && (
                                                                <DropdownMenuItem
                                                                    onSelect={() =>
                                                                        onEdit(
                                                                            order,
                                                                        )
                                                                    }
                                                                >
                                                                    Edit
                                                                </DropdownMenuItem>
                                                            )}

                                                            {isDraft && (
                                                                <DropdownMenuItem
                                                                    onSelect={() =>
                                                                        onOrder(
                                                                            order,
                                                                        )
                                                                    }
                                                                >
                                                                    Mark as
                                                                    ordered
                                                                </DropdownMenuItem>
                                                            )}

                                                            {canReceive && (
                                                                <DropdownMenuItem
                                                                    onSelect={() =>
                                                                        onReceive(
                                                                            order,
                                                                        )
                                                                    }
                                                                >
                                                                    Receive
                                                                    stock
                                                                </DropdownMenuItem>
                                                            )}

                                                            {canCancel && (
                                                                <>
                                                                    <DropdownMenuSeparator />
                                                                    <DropdownMenuItem
                                                                        onSelect={() =>
                                                                            onCancel(
                                                                                order,
                                                                            )
                                                                        }
                                                                    >
                                                                        Cancel
                                                                        PO
                                                                    </DropdownMenuItem>
                                                                </>
                                                            )}

                                                            {canDelete && (
                                                                <DropdownMenuItem
                                                                    className="text-destructive focus:text-destructive"
                                                                    onSelect={() =>
                                                                        setDeleteTarget(
                                                                            order,
                                                                        )
                                                                    }
                                                                >
                                                                    Delete
                                                                </DropdownMenuItem>
                                                            )}
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            ) : (
                                <TableRow>
                                    <TableCell
                                        colSpan={7}
                                        className="py-16 text-center"
                                    >
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                                                <ClipboardList className="h-5 w-5" />
                                            </span>
                                            <p className="text-sm font-medium">
                                                No purchase orders found
                                            </p>
                                            <p className="max-w-xs text-xs text-slate-500 dark:text-slate-400">
                                                Try a different search or clear
                                                your filters.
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
                            : 'No purchase orders to show'}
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

            <Dialog
                open={deleteTarget !== null}
                onOpenChange={(value) => {
                    if (!value) {
                        setDeleteTarget(null);
                    }
                }}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <div className="flex items-start gap-3 text-left">
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">
                                <TriangleAlert className="h-5 w-5" />
                            </span>
                            <div>
                                <DialogTitle>
                                    Delete purchase order?
                                </DialogTitle>
                                <DialogDescription>
                                    This permanently removes{' '}
                                    {deleteTarget
                                        ? deleteTarget.po_number
                                        : 'this order'}
                                    . Only draft orders can be deleted.
                                </DialogDescription>
                            </div>
                        </div>
                    </DialogHeader>

                    {deleteTarget && (
                        <div className="rounded-xl border border-black/5 bg-[#F7F8F4] px-3.5 py-3 text-sm dark:border-white/5 dark:bg-white/5">
                            <p className="font-medium">
                                {deleteTarget.po_number}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                {deleteTarget.supplier?.name ??
                                    'Unknown supplier'}{' '}
                                · ₱{formatMoney(deleteTarget.total)}
                            </p>
                        </div>
                    )}

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setDeleteTarget(null)}
                            disabled={confirmingDelete}
                            className="h-10 rounded-lg"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={() => void handleDelete()}
                            disabled={confirmingDelete}
                            className="h-10 rounded-lg"
                        >
                            {confirmingDelete && <Spinner />}
                            Delete order
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
