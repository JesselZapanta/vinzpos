import { Minus, Plus, ShoppingCart, Trash2, UserRound } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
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
        <aside className="flex min-h-0 flex-col border-t bg-background lg:border-t-0 lg:border-l">
            <div className="flex shrink-0 items-center justify-between gap-2 border-b px-4 py-3 sm:px-5">
                <div className="flex min-w-0 items-center gap-2">
                    <ShoppingCart
                        className="h-4 w-4 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                    />
                    <h2 className="truncate text-sm font-semibold">
                        Current Sale
                    </h2>
                </div>
                <Badge
                    variant="secondary"
                    className="shrink-0 tabular-nums"
                    aria-live="polite"
                >
                    {cartLabel}
                </Badge>
            </div>

            <div className="min-h-0 flex-1 overflow-visible [@media(min-width:1024px)_and_(min-height:700px)_and_(pointer:fine)]:overflow-y-auto [@media(min-width:1024px)_and_(min-height:700px)_and_(pointer:fine)]:overscroll-contain">
                <div className="space-y-4 px-4 py-4 sm:px-5">
                    <div className="rounded-lg border bg-muted/30 p-2.5">
                        <div className="flex items-center gap-2">
                            <UserRound
                                className="h-4 w-4 text-muted-foreground"
                                aria-hidden="true"
                            />
                            <p className="text-xs font-medium">
                                Customer information
                            </p>
                        </div>
                        <div className="mt-2 grid grid-cols-2 gap-2">
                            <div className="space-y-1">
                                <label
                                    htmlFor="pos-customer-first-name"
                                    className="text-[11px] text-muted-foreground"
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
                                    className="h-11 lg:h-9"
                                />
                            </div>
                            <div className="space-y-1">
                                <label
                                    htmlFor="pos-customer-last-name"
                                    className="text-[11px] text-muted-foreground"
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
                                    className="h-11 lg:h-9"
                                />
                            </div>
                            <div className="col-span-2 space-y-1 lg:col-span-1">
                                <label
                                    htmlFor="pos-customer-tin"
                                    className="text-[11px] text-muted-foreground"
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
                                    className="h-11 lg:h-9"
                                />
                            </div>
                        </div>
                    </div>

                    {cart.length === 0 ? (
                        <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed px-3 py-8 text-center">
                            <ShoppingCart
                                className="h-6 w-6 text-muted-foreground"
                                aria-hidden="true"
                            />
                            <p className="text-sm text-muted-foreground">
                                Tap a product to add it.
                            </p>
                        </div>
                    ) : (
                        <ul className="divide-y">
                            {cart.map((item) => (
                                <li
                                    key={item.product.id}
                                    className="py-2.5 first:pt-0 last:pb-0"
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
                                    <div className="mt-1.5 flex items-center justify-between gap-2">
                                        <p
                                            className="text-xs text-muted-foreground tabular-nums"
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
                                        <div className="flex items-center gap-1">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="icon"
                                                className="h-11 w-11 lg:h-8 lg:w-8"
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
                                                max={item.product.on_hand ?? 0}
                                                inputMode="numeric"
                                                aria-label={`Quantity for ${item.product.name}`}
                                                value={
                                                    quantityDrafts[
                                                        item.product.id
                                                    ] ?? String(item.quantity)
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
                                                    if (event.key === 'Enter') {
                                                        onCommitQuantity(
                                                            item.product.id,
                                                            event.currentTarget
                                                                .value,
                                                        );
                                                        event.currentTarget.blur();
                                                    }
                                                }}
                                                className="h-11 w-12 [appearance:textfield] text-center tabular-nums lg:h-8 lg:w-10 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                                            />
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="icon"
                                                className="h-11 w-11 lg:h-8 lg:w-8"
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
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                className="h-11 w-11 text-muted-foreground hover:text-destructive lg:h-8 lg:w-8"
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

            <div className="shrink-0 space-y-2.5 border-t bg-background px-4 py-3 sm:px-5">
                <div className="space-y-2 rounded-lg border bg-muted/40 p-3 text-sm">
                    <div className="flex items-center justify-between gap-2">
                        <span className="text-muted-foreground">Subtotal</span>
                        <span className="tabular-nums">
                            ₱{formatMoney(subtotal)}
                        </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                        <label
                            htmlFor="pos-discount"
                            className="text-muted-foreground"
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
                            className="h-11 w-24 text-right tabular-nums lg:h-9"
                        />
                    </div>
                    <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                        <span>{vatLabel}</span>
                        <span className="tabular-nums">
                            ₱{formatMoney(taxIncluded)}
                        </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 border-t pt-2">
                        <span className="font-medium">Total</span>
                        <span className="text-lg font-semibold tabular-nums">
                            ₱{formatMoney(total)}
                        </span>
                    </div>
                </div>

                <Button
                    type="button"
                    onClick={onCheckout}
                    disabled={cart.length === 0}
                    className="h-12 w-full justify-between rounded-lg px-4 text-base font-semibold"
                >
                    <span>Complete Sale</span>
                    <span className="tabular-nums">₱{formatMoney(total)}</span>
                </Button>
            </div>
        </aside>
    );
}
