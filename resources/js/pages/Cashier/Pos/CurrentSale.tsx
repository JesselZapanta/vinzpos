import {
    Minus,
    Plus,
    ReceiptText,
    ShoppingCart,
    Trash2,
    UserRound,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatMoney } from '@/lib/format-money';

import { cartLinePricing, type CartItem } from './types';

type CurrentSaleProps = {
    cart: CartItem[];
    cartLabel: string;
    customerFirstName: string;
    customerLastName: string;
    customerTin: string;
    discount: string;
    subtotal: number;
    taxRate: number;
    taxIncluded: number;
    total: number;
    onFirstNameChange: (value: string) => void;
    onLastNameChange: (value: string) => void;
    onTinChange: (value: string) => void;
    onDiscountChange: (value: string) => void;
    quantityDrafts: Record<number, string>;
    onQuantityDraftChange: (productId: number, value: string) => void;
    onCommitQuantity: (productId: number, value: string) => void;
    onQuantityChange: (productId: number, delta: number) => void;
    onRemoveItem: (productId: number) => void;
    onCheckout: () => void;
};

export default function CurrentSale({
    cart,
    cartLabel,
    customerFirstName,
    customerLastName,
    customerTin,
    discount,
    subtotal,
    taxRate,
    taxIncluded,
    total,
    onFirstNameChange,
    onLastNameChange,
    onTinChange,
    onDiscountChange,
    quantityDrafts,
    onQuantityDraftChange,
    onCommitQuantity,
    onQuantityChange,
    onRemoveItem,
    onCheckout,
}: CurrentSaleProps) {
    let vatLabel = 'VAT';

    if (taxRate > 0) {
        vatLabel = `VAT (${taxRate}%)`;
    }

    return (
        <aside className="flex min-h-0 flex-col border-t border-black/5 bg-card lg:border-t-0 lg:border-l dark:border-white/5">
            <header className="flex shrink-0 items-center justify-between gap-3 border-b border-black/5 px-4 py-4 sm:px-5 dark:border-white/5">
                <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                        <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                        <h2 className="truncate text-sm font-semibold">
                            Current sale
                        </h2>
                        <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                            Review items and take payment
                        </p>
                    </div>
                </div>
                <span
                    className="shrink-0 rounded-full bg-[#EDF3FF] px-2 py-0.5 text-[10px] font-semibold text-[#0B4EA2] tabular-nums dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]"
                    aria-live="polite"
                >
                    {cartLabel}
                </span>
            </header>

            <div className="min-h-0 flex-1 overflow-visible [@media(min-width:1024px)_and_(min-height:700px)_and_(pointer:fine)]:overflow-y-auto [@media(min-width:1024px)_and_(min-height:700px)_and_(pointer:fine)]:overscroll-contain">
                <div className="space-y-4 px-4 py-4 sm:px-5">
                    <div className="rounded-xl border border-black/5 bg-[#F7F8F4]/80 p-3 dark:border-white/5 dark:bg-white/5">
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                                    <UserRound
                                        className="h-3.5 w-3.5"
                                        aria-hidden="true"
                                    />
                                </span>
                                <p className="text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400">
                                    Customer
                                </p>
                            </div>
                            <span className="text-[10px] text-slate-400 dark:text-slate-500">
                                Optional
                            </span>
                        </div>
                        <div className="mt-2.5 grid grid-cols-2 gap-2">
                            <div className="space-y-1">
                                <label
                                    htmlFor="pos-customer-first-name"
                                    className="text-[10px] font-medium tracking-[0.08em] text-slate-500 uppercase dark:text-slate-400"
                                >
                                    First name
                                </label>
                                <Input
                                    id="pos-customer-first-name"
                                    value={customerFirstName}
                                    onChange={(event) =>
                                        onFirstNameChange(event.target.value)
                                    }
                                    placeholder="Juan"
                                    className="h-11 rounded-lg border-black/10 bg-white text-sm shadow-none lg:h-10 dark:border-white/10 dark:bg-white/5"
                                />
                            </div>
                            <div className="space-y-1">
                                <label
                                    htmlFor="pos-customer-last-name"
                                    className="text-[10px] font-medium tracking-[0.08em] text-slate-500 uppercase dark:text-slate-400"
                                >
                                    Last name
                                </label>
                                <Input
                                    id="pos-customer-last-name"
                                    value={customerLastName}
                                    onChange={(event) =>
                                        onLastNameChange(event.target.value)
                                    }
                                    placeholder="Dela Cruz"
                                    className="h-11 rounded-lg border-black/10 bg-white text-sm shadow-none lg:h-10 dark:border-white/10 dark:bg-white/5"
                                />
                            </div>
                            <div className="col-span-2 space-y-1 lg:col-span-1">
                                <label
                                    htmlFor="pos-customer-tin"
                                    className="text-[10px] font-medium tracking-[0.08em] text-slate-500 uppercase dark:text-slate-400"
                                >
                                    TIN (optional)
                                </label>
                                <Input
                                    id="pos-customer-tin"
                                    value={customerTin}
                                    onChange={(event) =>
                                        onTinChange(event.target.value)
                                    }
                                    placeholder="TIN number"
                                    className="h-11 rounded-lg border-black/10 bg-white text-sm shadow-none lg:h-10 dark:border-white/10 dark:bg-white/5"
                                />
                            </div>
                        </div>
                    </div>

                    {cart.length === 0 ? (
                        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-black/10 bg-white/60 px-3 py-8 text-center dark:border-white/10 dark:bg-white/5">
                            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                                <ShoppingCart
                                    className="h-5 w-5"
                                    aria-hidden="true"
                                />
                            </span>
                            <p className="text-sm font-medium">Cart is empty</p>
                            <p className="max-w-[15rem] text-xs text-slate-500 dark:text-slate-400">
                                Tap a product to add it to this sale.
                            </p>
                        </div>
                    ) : (
                        <ul className="divide-y divide-black/5 rounded-xl border border-black/5 bg-white px-3 dark:divide-white/5 dark:border-white/5 dark:bg-card">
                            {cart.map((item) => (
                                <li
                                    key={item.product.id}
                                    className="py-3 first:pt-2.5 last:pb-2.5"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <p
                                            className="min-w-0 flex-1 truncate text-sm font-medium"
                                            title={item.product.name}
                                        >
                                            {item.product.name}
                                        </p>
                                        <span className="shrink-0 text-sm font-semibold tabular-nums">
                                            ₱
                                            {formatMoney(
                                                cartLinePricing(
                                                    item.product,
                                                    item.quantity,
                                                ).total,
                                            )}
                                        </span>
                                    </div>
                                    <div className="mt-2 flex items-center justify-between gap-2">
                                        <p
                                            className="min-w-0 truncate text-[11px] text-slate-500 dark:text-slate-400"
                                            title={
                                                cartLinePricing(
                                                    item.product,
                                                    item.quantity,
                                                ).breakdown
                                            }
                                        >
                                            {
                                                cartLinePricing(
                                                    item.product,
                                                    item.quantity,
                                                ).breakdown
                                            }
                                        </p>
                                        <div className="flex shrink-0 items-center gap-1">
                                            <div className="flex items-center rounded-lg border border-black/10 bg-white p-0.5 shadow-sm dark:border-white/10 dark:bg-white/5">
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-11 w-11 rounded-md text-slate-600 hover:bg-[#F7F8F4] hover:text-[#0B1220] lg:h-8 lg:w-8 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
                                                    aria-label={`Decrease ${item.product.name}`}
                                                    onClick={() =>
                                                        onQuantityChange(
                                                            item.product.id,
                                                            -1,
                                                        )
                                                    }
                                                >
                                                    <Minus className="h-4 w-4" />
                                                </Button>
                                                <Input
                                                    type="number"
                                                    min="1"
                                                    max={
                                                        item.product.on_hand ??
                                                        0
                                                    }
                                                    inputMode="numeric"
                                                    aria-label={`Quantity for ${item.product.name}`}
                                                    value={
                                                        quantityDrafts[
                                                            item.product.id
                                                        ] ??
                                                        String(item.quantity)
                                                    }
                                                    onChange={(event) =>
                                                        onQuantityDraftChange(
                                                            item.product.id,
                                                            event.target.value,
                                                        )
                                                    }
                                                    onBlur={(event) =>
                                                        onCommitQuantity(
                                                            item.product.id,
                                                            event.currentTarget
                                                                .value,
                                                        )
                                                    }
                                                    onKeyDown={(event) => {
                                                        if (
                                                            event.key ===
                                                            'Enter'
                                                        ) {
                                                            onCommitQuantity(
                                                                item.product.id,
                                                                event
                                                                    .currentTarget
                                                                    .value,
                                                            );
                                                            event.currentTarget.blur();
                                                        }
                                                    }}
                                                    className="h-11 w-11 [appearance:textfield] border-0 bg-transparent text-center text-sm tabular-nums shadow-none focus-visible:ring-0 lg:h-8 lg:w-9 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                                                />
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-11 w-11 rounded-md text-slate-600 hover:bg-[#F7F8F4] hover:text-[#0B1220] lg:h-8 lg:w-8 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
                                                    aria-label={`Increase ${item.product.name}`}
                                                    onClick={() =>
                                                        onQuantityChange(
                                                            item.product.id,
                                                            1,
                                                        )
                                                    }
                                                >
                                                    <Plus className="h-4 w-4" />
                                                </Button>
                                            </div>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                className="h-11 w-11 rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 lg:h-8 lg:w-8 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
                                                aria-label={`Remove ${item.product.name}`}
                                                onClick={() =>
                                                    onRemoveItem(
                                                        item.product.id,
                                                    )
                                                }
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>

            <div className="shrink-0 space-y-2.5 border-t border-black/5 bg-white px-4 py-3 sm:px-5 dark:border-white/5 dark:bg-card">
                <div className="space-y-2 rounded-xl border border-black/5 bg-[#F7F8F4]/80 p-3 text-sm dark:border-white/5 dark:bg-white/5">
                    <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-500 dark:text-slate-400">
                            Subtotal
                        </span>
                        <span className="font-medium tabular-nums">
                            ₱{formatMoney(subtotal)}
                        </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                        <label
                            htmlFor="pos-discount"
                            className="text-slate-500 dark:text-slate-400"
                        >
                            Discount
                        </label>
                        <Input
                            id="pos-discount"
                            type="number"
                            min="0"
                            step="0.01"
                            value={discount}
                            onChange={(event) =>
                                onDiscountChange(event.target.value)
                            }
                            className="h-10 w-24 rounded-lg border-black/10 bg-white text-right text-sm tabular-nums shadow-none lg:h-9 dark:border-white/10 dark:bg-white/5"
                        />
                    </div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span>{vatLabel}</span>
                        <span className="tabular-nums">
                            ₱{formatMoney(taxIncluded)}
                        </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 border-t border-black/5 pt-2 dark:border-white/5">
                        <span className="text-sm font-semibold">Total</span>
                        <span className="text-xl font-semibold tracking-tight tabular-nums">
                            ₱{formatMoney(total)}
                        </span>
                    </div>
                </div>

                <Button
                    type="button"
                    onClick={onCheckout}
                    disabled={cart.length === 0}
                    className="h-12 w-full justify-between rounded-xl bg-[#0B1220] px-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#0B4EA2] disabled:opacity-50 dark:bg-white dark:text-[#0B1220] dark:hover:bg-[#93C5FD]"
                >
                    <span className="inline-flex items-center gap-2">
                        <ReceiptText className="h-4 w-4" aria-hidden="true" />
                        Complete sale
                    </span>
                    <span className="rounded-md bg-[#FFD400] px-2 py-1 text-xs font-semibold text-[#0B1220] tabular-nums">
                        ₱{formatMoney(total)}
                    </span>
                </Button>
            </div>
        </aside>
    );
}
