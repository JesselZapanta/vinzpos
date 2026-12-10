import { ImageIcon, Plus, ShoppingCart } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { formatMoney } from '@/lib/format-money';
import { cn } from '@/lib/utils';
import type { Product } from '@/types/types';

type ProductCardProps = {
    product: Product;
    quantityInCart: number;
    hiddenOnSmall: boolean;
    onAdd: (product: Product) => void;
};

export default function ProductCard({
    product,
    quantityInCart,
    hiddenOnSmall,
    onAdd,
}: ProductCardProps) {
    const onHand = product.on_hand ?? 0;
    const tiers = product.price_tiers ?? [];
    const isLowStock = onHand > 0 && onHand <= product.reorder_level;

    let addLabel = `Add ${product.name} to sale`;

    if (quantityInCart > 0) {
        addLabel = `Add ${product.name} to sale, ${quantityInCart} in cart`;
    }

    let collapseClass = '';

    if (hiddenOnSmall) {
        collapseClass = 'hidden md:flex';
    }

    let stockLabel = `${onHand} left`;

    if (onHand <= 0) {
        stockLabel = 'Out of stock';
    } else if (isLowStock) {
        stockLabel = `Low · ${onHand} left`;
    }

    return (
        <Button
            type="button"
            variant="outline"
            onClick={() => onAdd(product)}
            disabled={onHand <= 0}
            aria-label={addLabel}
            className={`group flex h-auto min-h-28 items-stretch gap-0 overflow-hidden rounded-xl border border-black/5 bg-card p-0 text-left shadow-sm transition-all duration-200 hover:border-[#0B4EA2]/30 hover:bg-white hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring active:bg-[#F7F8F4] disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/5 dark:hover:bg-white/5 ${collapseClass}`}
        >
            <span className="relative flex w-20 shrink-0 items-center justify-center overflow-hidden border-r border-black/5 bg-linear-to-br from-[#EDF3FF] to-[#F7F8F4] dark:border-white/5 dark:from-[#93C5FD]/10 dark:to-transparent">
                {product.photo_url ? (
                    <img
                        src={product.photo_url}
                        alt={product.name}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                ) : (
                    <ImageIcon
                        className="h-7 w-7 text-[#0B4EA2]/50 dark:text-[#93C5FD]/50"
                        aria-hidden="true"
                    />
                )}
                {quantityInCart > 0 && (
                    <span className="absolute top-1.5 right-1.5 inline-flex h-5 min-w-5 items-center justify-center gap-0.5 rounded-full bg-[#FFD400] px-1.5 text-[10px] font-bold text-[#0B1220] tabular-nums shadow-sm">
                        <ShoppingCart
                            className="h-2.5 w-2.5"
                            aria-hidden="true"
                        />
                        {quantityInCart}
                    </span>
                )}
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-2 p-3">
                <span className="flex min-w-0 items-start justify-between gap-2">
                    <span className="min-w-0 flex-1">
                        <span
                            className="line-clamp-2 block text-sm leading-snug font-semibold"
                            title={product.name}
                        >
                            {product.name}
                        </span>
                        <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span
                                className="truncate font-mono text-[10px] text-slate-500 dark:text-slate-400"
                                title={product.sku}
                            >
                                {product.sku}
                            </span>
                            <span
                                className={cn(
                                    'inline-flex shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-semibold tracking-wide uppercase',
                                    onHand <= 0
                                        ? 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300'
                                        : isLowStock
                                          ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300'
                                          : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
                                )}
                            >
                                {stockLabel}
                            </span>
                        </span>
                    </span>
                    <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0B1220] text-white shadow-sm transition-colors group-hover:bg-[#0B4EA2] dark:bg-white dark:text-[#0B1220] dark:group-hover:bg-[#93C5FD]"
                        aria-hidden="true"
                    >
                        <Plus className="h-4 w-4" />
                    </span>
                </span>
                <span className="mt-auto flex min-w-0 flex-col gap-0.5">
                    {tiers.length > 0 ? (
                        tiers.map((tier, index) => (
                            <span
                                key={tier.batch_id}
                                className={cn(
                                    'text-[10px] leading-snug tabular-nums sm:text-[11px]',
                                    index === 0
                                        ? 'font-medium text-slate-800 dark:text-slate-200'
                                        : 'text-slate-500 dark:text-slate-400',
                                )}
                            >
                                {tier.remaining} {product.unit || 'pc'} @ ₱
                                {formatMoney(Number(tier.unit_price))}
                            </span>
                        ))
                    ) : (
                        <span className="text-sm font-semibold tabular-nums">
                            ₱{formatMoney(Number(product.selling_price))}
                        </span>
                    )}
                </span>
            </span>
        </Button>
    );
}
