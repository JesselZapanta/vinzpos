import axios from 'axios';
import {
    Building2,
    ChevronLeft,
    ChevronRight,
    ClipboardList,
    Pencil,
    Search,
    Trash2,
    TriangleAlert,
    Truck,
    X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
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
import { cn } from '@/lib/utils';
import type { Supplier } from '@/types/types';

export type StatusFilter = 'all' | 'active' | 'inactive';

type Props = {
    suppliers: Supplier[];
    loading: boolean;
    search: string;
    statusFilter: StatusFilter;
    page: number;
    lastPage: number;
    total: number;
    from: number | null;
    to: number | null;
    onSearchChange: (value: string) => void;
    onStatusFilterChange: (value: StatusFilter) => void;
    onClearFilters: () => void;
    onPageChange: (page: number) => void;
    onEdit: (supplier: Supplier) => void;
    onDeleted: () => void;
};

const filterTriggerClassName =
    'h-10! w-full rounded-lg border-black/10 bg-[#F7F8F4] px-3 text-sm shadow-none sm:w-40 dark:border-white/10 dark:bg-white/5';

const tableHeadClass =
    'text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400';

function contactName(supplier: Supplier): string {
    return (
        [supplier.contact_first_name, supplier.contact_last_name]
            .filter(Boolean)
            .join(' ') || ''
    );
}

function locationName(supplier: Supplier): string {
    return [supplier.city, supplier.province].filter(Boolean).join(', ') || '';
}

function contactDetails(supplier: Supplier): string {
    return [supplier.phone, supplier.email].filter(Boolean).join(' · ');
}

function formatCreated(value: string | null | undefined): string {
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

export default function SupplierTable({
    suppliers,
    loading,
    search,
    statusFilter,
    page,
    lastPage,
    total,
    from,
    to,
    onSearchChange,
    onStatusFilterChange,
    onClearFilters,
    onPageChange,
    onEdit,
    onDeleted,
}: Props) {
    const [deleteTarget, setDeleteTarget] = useState<Supplier | null>(null);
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
            const response = await axios.delete(
                `/admin/suppliers/${deleteTarget.id}`,
            );

            toast.success(response.data.message);
            setDeleteTarget(null);
            onDeleted();
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ??
                    'Failed to delete the supplier.',
            );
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
                            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FFF4C2] text-[#0B1220] dark:bg-[#FFD400]/15 dark:text-[#FFD400]">
                                <Truck className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <div>
                                <h2 className="text-sm font-semibold">
                                    Supplier directory
                                </h2>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    {total}{' '}
                                    {total === 1 ? 'supplier' : 'suppliers'}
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
                                    placeholder="Search name, contact, email"
                                    aria-label="Search suppliers"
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
                                    <SelectItem value="active">
                                        Active
                                    </SelectItem>
                                    <SelectItem value="inactive">
                                        Inactive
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
                    <Table aria-label="Suppliers">
                        <TableHeader>
                            <TableRow className="border-black/5 bg-[#F7F8F4] hover:bg-[#F7F8F4] dark:border-white/5 dark:bg-white/5 dark:hover:bg-white/5">
                                <TableHead className={tableHeadClass}>
                                    Supplier
                                </TableHead>
                                <TableHead
                                    className={cn(
                                        tableHeadClass,
                                        'hidden lg:table-cell',
                                    )}
                                >
                                    Contact
                                </TableHead>
                                <TableHead
                                    className={cn(
                                        tableHeadClass,
                                        'hidden xl:table-cell',
                                    )}
                                >
                                    Location
                                </TableHead>
                                <TableHead
                                    className={cn(
                                        tableHeadClass,
                                        'hidden sm:table-cell',
                                    )}
                                >
                                    Orders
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
                                        'hidden xl:table-cell',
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
                                            <div className="flex items-center gap-3">
                                                <Skeleton className="h-9 w-9 rounded-lg" />
                                                <div className="space-y-2">
                                                    <Skeleton className="h-3 w-36" />
                                                    <Skeleton className="h-3 w-28" />
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="hidden lg:table-cell">
                                            <Skeleton className="h-4 w-28" />
                                        </TableCell>
                                        <TableCell className="hidden xl:table-cell">
                                            <Skeleton className="h-4 w-24" />
                                        </TableCell>
                                        <TableCell className="hidden sm:table-cell">
                                            <Skeleton className="h-5 w-16 rounded-full" />
                                        </TableCell>
                                        <TableCell className="hidden sm:table-cell">
                                            <Skeleton className="h-5 w-16 rounded-full" />
                                        </TableCell>
                                        <TableCell className="hidden xl:table-cell">
                                            <Skeleton className="h-4 w-24" />
                                        </TableCell>
                                        <TableCell>
                                            <Skeleton className="ml-auto h-8 w-20" />
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : suppliers.length > 0 ? (
                                suppliers.map((supplier) => {
                                    const active = supplier.status;
                                    const orders =
                                        supplier.purchase_orders_count ?? 0;
                                    const cannotDelete = orders > 0;
                                    const contact = contactName(supplier);
                                    const details = contactDetails(supplier);
                                    const location = locationName(supplier);

                                    return (
                                        <TableRow
                                            key={supplier.id}
                                            className="border-black/5 hover:bg-[#F7F8F4] dark:border-white/5 dark:hover:bg-white/5"
                                        >
                                            <TableCell>
                                                <div className="flex min-w-0 items-center gap-3">
                                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FFF4C2] text-[#0B1220] dark:bg-[#FFD400]/15 dark:text-[#FFD400]">
                                                        <Building2
                                                            className="h-4 w-4"
                                                            aria-hidden="true"
                                                        />
                                                    </span>
                                                    <div className="min-w-0">
                                                        <div className="flex min-w-0 items-center gap-2">
                                                            <span className="line-clamp-2 text-sm font-medium whitespace-normal sm:block sm:truncate">
                                                                {supplier.name}
                                                            </span>
                                                            <span
                                                                className={cn(
                                                                    'h-1.5 w-1.5 shrink-0 rounded-full sm:hidden',
                                                                    active
                                                                        ? 'bg-emerald-500'
                                                                        : 'bg-slate-400',
                                                                )}
                                                                aria-hidden="true"
                                                            />
                                                        </div>
                                                        <p className="line-clamp-1 text-xs whitespace-normal text-slate-500 lg:hidden dark:text-slate-400">
                                                            {contact ||
                                                                'No contact person'}
                                                        </p>
                                                        <p className="line-clamp-2 text-xs [overflow-wrap:anywhere] whitespace-normal text-slate-500 lg:hidden dark:text-slate-400">
                                                            {details ||
                                                                'No contact details'}
                                                        </p>
                                                        <p className="line-clamp-1 text-xs whitespace-normal text-slate-500 xl:hidden dark:text-slate-400">
                                                            {location ||
                                                                'No address'}
                                                        </p>
                                                        <p className="text-xs text-slate-500 sm:hidden dark:text-slate-400">
                                                            {orders}{' '}
                                                            {orders === 1
                                                                ? 'purchase order'
                                                                : 'purchase orders'}
                                                        </p>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell className="hidden lg:table-cell">
                                                <p className="text-sm">
                                                    {contact || '—'}
                                                </p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                                    {supplier.phone || '—'}
                                                </p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                                    {supplier.email || '—'}
                                                </p>
                                            </TableCell>
                                            <TableCell className="hidden xl:table-cell">
                                                <p className="text-sm">
                                                    {location || '—'}
                                                </p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                                    {supplier.country || '—'}
                                                </p>
                                            </TableCell>
                                            <TableCell className="hidden sm:table-cell">
                                                <span
                                                    className={cn(
                                                        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold',
                                                        orders > 0
                                                            ? 'bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]'
                                                            : 'bg-muted text-slate-600 dark:bg-white/5 dark:text-slate-300',
                                                    )}
                                                >
                                                    <ClipboardList
                                                        className="h-3 w-3"
                                                        aria-hidden="true"
                                                    />
                                                    {orders}
                                                </span>
                                            </TableCell>
                                            <TableCell className="hidden sm:table-cell">
                                                <span
                                                    className={cn(
                                                        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-wide uppercase',
                                                        active
                                                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
                                                            : 'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400',
                                                    )}
                                                >
                                                    <span
                                                        className={cn(
                                                            'h-1.5 w-1.5 rounded-full',
                                                            active
                                                                ? 'bg-emerald-500'
                                                                : 'bg-slate-400',
                                                        )}
                                                        aria-hidden="true"
                                                    />
                                                    {active
                                                        ? 'Active'
                                                        : 'Inactive'}
                                                </span>
                                            </TableCell>
                                            <TableCell className="hidden text-xs whitespace-nowrap text-slate-500 xl:table-cell dark:text-slate-400">
                                                {formatCreated(
                                                    supplier.created_at,
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center justify-end gap-1">
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() =>
                                                            onEdit(supplier)
                                                        }
                                                        aria-label={`Edit ${supplier.name}`}
                                                        title="Edit supplier"
                                                        className="h-8 w-8 rounded-lg text-slate-500 hover:bg-[#EDF3FF] hover:text-[#0B4EA2] dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white"
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() =>
                                                            setDeleteTarget(
                                                                supplier,
                                                            )
                                                        }
                                                        disabled={cannotDelete}
                                                        aria-label={`Delete ${supplier.name}`}
                                                        title={
                                                            cannotDelete
                                                                ? 'This supplier has purchase orders and cannot be deleted'
                                                                : 'Delete supplier'
                                                        }
                                                        className="h-8 w-8 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600 disabled:pointer-events-none disabled:opacity-40 dark:text-slate-400 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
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
                                                <Truck className="h-5 w-5" />
                                            </span>
                                            <p className="text-sm font-medium">
                                                No suppliers found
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
                            : 'No suppliers to show'}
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
                                <DialogTitle>Remove supplier?</DialogTitle>
                                <DialogDescription>
                                    This permanently removes{' '}
                                    {deleteTarget
                                        ? deleteTarget.name
                                        : 'this supplier'}
                                    . Purchase orders must be moved first.
                                </DialogDescription>
                            </div>
                        </div>
                    </DialogHeader>

                    {deleteTarget && (
                        <div className="flex items-center gap-3 rounded-xl border border-black/5 bg-[#F7F8F4] px-3.5 py-3 text-sm dark:border-white/5 dark:bg-white/5">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-[#0B4EA2] dark:bg-white/10 dark:text-[#93C5FD]">
                                <Building2 className="h-4 w-4" />
                            </span>
                            <div className="min-w-0">
                                <p className="truncate font-medium">
                                    {deleteTarget.name}
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    {contactName(deleteTarget) ||
                                        'No contact person'}
                                    {contactDetails(deleteTarget)
                                        ? ` · ${contactDetails(deleteTarget)}`
                                        : ''}
                                </p>
                            </div>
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
                            Delete supplier
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
