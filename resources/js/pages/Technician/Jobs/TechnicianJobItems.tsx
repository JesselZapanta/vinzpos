import axios from 'axios';
import {
    Minus,
    Package,
    PackageSearch,
    Plus,
    Search,
    Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { toast } from 'sonner';

import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import type {
    ServiceJob,
    ServiceJobItem,
    TechnicianProductSearchResult,
} from '@/types/types';

type Props = {
    job: ServiceJob;
    canUpdate: boolean;
    onChanged?: () => void;
    children?: ReactNode;
};

export default function TechnicianJobItems({
    job,
    canUpdate,
    onChanged,
    children,
}: Props) {
    const [items, setItems] = useState<ServiceJobItem[]>(job.items ?? []);
    const [search, setSearch] = useState('');
    const [results, setResults] = useState<TechnicianProductSearchResult[]>([]);
    const [searching, setSearching] = useState(false);
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [addingId, setAddingId] = useState<number | null>(null);
    const [updatingId, setUpdatingId] = useState<number | null>(null);
    const [removingId, setRemovingId] = useState<number | null>(null);

    const editable =
        canUpdate && !['completed', 'cancelled'].includes(job.status);

    useEffect(() => {
        setItems(job.items ?? []);
        setSearch('');
        setResults([]);
        setErrors({});
    }, [job.id]);

    useEffect(() => {
        if (!editable || search.trim() === '') {
            setResults([]);
            setSearching(false);

            return;
        }

        let cancelled = false;
        setSearching(true);

        const timer = setTimeout(() => {
            axios
                .get('/technician/products/search', {
                    params: { search: search.trim() },
                })
                .then((response) => {
                    if (!cancelled) {
                        setResults(response.data.products ?? []);
                    }
                })
                .catch((error: any) => {
                    if (!cancelled) {
                        toast.error(
                            error.response?.data?.message ??
                                'Failed to search products.',
                        );
                    }
                })
                .finally(() => {
                    if (!cancelled) {
                        setSearching(false);
                    }
                });
        }, 300);

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [editable, search]);

    const addItem = async (product: TechnicianProductSearchResult) => {
        setErrors({});
        setAddingId(product.id);

        try {
            const response = await axios.post(
                `/technician/jobs/${job.id}/items`,
                {
                    product_id: product.id,
                    quantity: 1,
                },
            );

            setItems(response.data.job.items ?? []);
            setSearch('');
            setResults([]);
            toast.success(response.data.message);
            onChanged?.();
        } catch (error: any) {
            if (error.response?.status === 422) {
                setErrors(error.response.data.errors ?? {});
            } else {
                toast.error(
                    error.response?.data?.message ??
                        'Unable to add the item to this job.',
                );
            }
        } finally {
            setAddingId(null);
        }
    };

    const updateQuantity = async (item: ServiceJobItem, quantity: number) => {
        if (quantity < 1) {
            return;
        }

        setErrors({});
        setUpdatingId(item.id);

        try {
            const response = await axios.put(
                `/technician/jobs/${job.id}/items/${item.id}`,
                { quantity },
            );

            setItems(response.data.job.items ?? []);
            toast.success(response.data.message);
            onChanged?.();
        } catch (error: any) {
            if (error.response?.status === 422) {
                setErrors(error.response.data.errors ?? {});
            } else {
                toast.error(
                    error.response?.data?.message ??
                        'Unable to update the item quantity.',
                );
            }
        } finally {
            setUpdatingId(null);
        }
    };

    const removeItem = async (item: ServiceJobItem) => {
        setErrors({});
        setRemovingId(item.id);

        try {
            const response = await axios.delete(
                `/technician/jobs/${job.id}/items/${item.id}`,
            );

            setItems(response.data.job.items ?? []);
            toast.success(response.data.message);
            onChanged?.();
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ?? 'Unable to remove the item.',
            );
        } finally {
            setRemovingId(null);
        }
    };

    const firstError =
        errors.product_id?.[0] ??
        errors.quantity?.[0] ??
        errors.items?.[0] ??
        null;

    return (
        <>
            <div className="flex flex-col gap-3 rounded-2xl border border-black/5 bg-[#F7F8F4]/60 p-4 dark:border-white/5 dark:bg-white/5">
                <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                        <Search className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                        <h3 className="text-sm font-semibold">
                            Product search
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Find parts and materials from stock.
                        </p>
                    </div>
                </div>

                {!editable ? (
                    <div className="flex h-[180px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-black/10 bg-card/60 px-4 text-center dark:border-white/10 dark:bg-white/5">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-muted text-slate-500 dark:bg-white/5 dark:text-slate-400">
                            <PackageSearch
                                className="h-5 w-5"
                                aria-hidden="true"
                            />
                        </span>
                        <p className="max-w-xs text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                            {canUpdate
                                ? 'Items are locked for completed or cancelled jobs.'
                                : 'Only the assigned technician can add items to this job.'}
                        </p>
                    </div>
                ) : (
                    <>
                        <InputError message={firstError} />

                        <div className="relative">
                            <Search
                                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                                aria-hidden="true"
                            />
                            <Input
                                id="job_item_search"
                                type="search"
                                value={search}
                                onChange={(event) => {
                                    setSearch(event.target.value);
                                    setErrors({});
                                }}
                                placeholder="Search name, SKU, or barcode"
                                aria-label="Search products"
                                autoComplete="off"
                                className="h-11 rounded-xl border-black/10 bg-card pl-9 text-sm shadow-none dark:border-white/10"
                            />
                            {searching && (
                                <span className="absolute top-1/2 right-3 -translate-y-1/2 text-[10px] text-slate-500 dark:text-slate-400">
                                    Searching…
                                </span>
                            )}
                        </div>

                        <div
                            id="job_item_results"
                            className="h-[180px] overflow-y-auto rounded-xl border border-black/5 bg-card dark:border-white/5"
                        >
                            {search.trim() === '' ? (
                                <div className="flex h-full flex-col items-center justify-center gap-1.5 px-4 text-center">
                                    <PackageSearch
                                        className="h-5 w-5 text-slate-400"
                                        aria-hidden="true"
                                    />
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        Search products by name, SKU, or
                                        barcode.
                                    </p>
                                </div>
                            ) : searching ? (
                                <div className="flex h-full items-center justify-center text-xs text-slate-500 dark:text-slate-400">
                                    Searching products…
                                </div>
                            ) : results.length > 0 ? (
                                <ul className="divide-y divide-black/5 dark:divide-white/5">
                                    {results.slice(0, 2).map((product) => (
                                        <li
                                            key={product.id}
                                            className="flex items-center justify-between gap-3 p-3"
                                        >
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-medium">
                                                    {product.name}
                                                </p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                                    {product.sku} · Stock{' '}
                                                    {product.on_hand}{' '}
                                                    {product.unit}
                                                </p>
                                            </div>
                                            <Button
                                                type="button"
                                                size="sm"
                                                onClick={() =>
                                                    void addItem(product)
                                                }
                                                disabled={
                                                    addingId === product.id ||
                                                    product.on_hand <= 0
                                                }
                                                className="h-11 shrink-0 rounded-lg px-3 text-xs sm:h-9"
                                            >
                                                {addingId === product.id && (
                                                    <Spinner />
                                                )}
                                                <Plus className="mr-1 h-3.5 w-3.5" />
                                                Add
                                            </Button>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <div className="flex h-full items-center justify-center px-4 text-center text-xs text-slate-500 dark:text-slate-400">
                                    No active products found.
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>

            <div className="space-y-4 md:col-span-2 @min-[900px]:col-span-1">
                <div className="flex flex-col gap-3 rounded-2xl border border-black/5 bg-[#F7F8F4]/60 p-4 dark:border-white/5 dark:bg-white/5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                                <Package
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <div>
                                <h3 className="text-sm font-semibold">
                                    Selected items
                                </h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Parts and materials used on this job.
                                </p>
                            </div>
                        </div>
                        <span className="rounded-full bg-card px-2.5 py-1 text-[10px] font-semibold tracking-wide text-slate-500 uppercase dark:bg-white/5 dark:text-slate-400">
                            {items.length}{' '}
                            {items.length === 1 ? 'item' : 'items'}
                        </span>
                    </div>

                    {items.length > 0 ? (
                        <ul className="max-h-48 divide-y divide-black/5 overflow-y-auto rounded-xl border border-black/5 bg-card dark:divide-white/5 dark:border-white/5">
                            {items.map((item) => (
                                <li
                                    key={item.id}
                                    className="flex flex-wrap items-center justify-between gap-3 px-3 py-2.5"
                                >
                                    <div className="flex min-w-0 flex-1 items-center gap-2.5">
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-medium">
                                                {item.product?.name ??
                                                    'Product'}
                                            </p>
                                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                                {item.product?.sku ?? '—'}
                                            </p>
                                        </div>
                                    </div>

                                    {editable ? (
                                        <div className="flex shrink-0 items-center gap-1.5">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="icon"
                                                onClick={() =>
                                                    void updateQuantity(
                                                        item,
                                                        item.quantity - 1,
                                                    )
                                                }
                                                disabled={
                                                    item.quantity <= 1 ||
                                                    updatingId === item.id ||
                                                    removingId === item.id
                                                }
                                                aria-label={`Decrease quantity for ${item.product?.name ?? 'item'}`}
                                                title="Decrease quantity"
                                                className="h-11 w-11 rounded-lg sm:h-8 sm:w-8"
                                            >
                                                {updatingId === item.id ? (
                                                    <Spinner />
                                                ) : (
                                                    <Minus className="h-3.5 w-3.5" />
                                                )}
                                            </Button>
                                            <span className="min-w-12 text-center text-sm font-semibold tabular-nums">
                                                {item.quantity}{' '}
                                                {item.product?.unit ?? 'pc'}
                                            </span>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="icon"
                                                onClick={() =>
                                                    void updateQuantity(
                                                        item,
                                                        item.quantity + 1,
                                                    )
                                                }
                                                disabled={
                                                    updatingId === item.id ||
                                                    removingId === item.id
                                                }
                                                aria-label={`Increase quantity for ${item.product?.name ?? 'item'}`}
                                                title="Increase quantity"
                                                className="h-11 w-11 rounded-lg sm:h-8 sm:w-8"
                                            >
                                                {updatingId === item.id ? (
                                                    <Spinner />
                                                ) : (
                                                    <Plus className="h-3.5 w-3.5" />
                                                )}
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                onClick={() =>
                                                    void removeItem(item)
                                                }
                                                disabled={
                                                    removingId === item.id ||
                                                    updatingId === item.id
                                                }
                                                aria-label={`Remove ${item.product?.name ?? 'item'}`}
                                                title="Remove item"
                                                className="h-11 w-11 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600 sm:h-8 sm:w-8 dark:text-slate-400 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
                                            >
                                                {removingId === item.id ? (
                                                    <Spinner />
                                                ) : (
                                                    <Trash2 className="h-4 w-4" />
                                                )}
                                            </Button>
                                        </div>
                                    ) : (
                                        <span className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-xs font-semibold tabular-nums dark:bg-white/5">
                                            {item.quantity}{' '}
                                            {item.product?.unit ?? 'pc'}
                                        </span>
                                    )}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-black/10 bg-card/60 px-4 py-6 text-center dark:border-white/10 dark:bg-white/5">
                            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                                <PackageSearch
                                    className="h-5 w-5"
                                    aria-hidden="true"
                                />
                            </span>
                            <p className="text-sm font-medium">
                                {editable
                                    ? 'No items added yet'
                                    : 'No items recorded'}
                            </p>
                            <p className="max-w-xs text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                {editable
                                    ? 'Use product search to add parts or materials used on this job.'
                                    : 'No parts or materials were recorded for this job.'}
                            </p>
                        </div>
                    )}
                </div>

                {children}
            </div>
        </>
    );
}
