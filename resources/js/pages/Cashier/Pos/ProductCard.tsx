import { ImageIcon, Plus } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { formatMoney } from '@/lib/format-money';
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
    let addLabel = `Add ${product.name} to sale`;

    if (quantityInCart > 0) {
        addLabel = `Add ${product.name} to sale, ${quantityInCart} in cart`;
    }

    let collapseClass = '';

    if (hiddenOnSmall) {
        collapseClass = 'hidden md:flex';
    }

    return (
        <Button
            type="button"
            variant="outline"
            onClick={() => onAdd(product)}
            disabled={onHand <= 0}
            aria-label={addLabel}
            className={`group flex h-auto min-h-24 items-stretch gap-0 overflow-hidden rounded-lg border-border bg-card p-0 text-left shadow-xs transition-colors duration-200 hover:border-foreground/25 hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring active:bg-muted disabled:cursor-not-allowed disabled:opacity-50 ${collapseClass}`}
        >
            <span className="flex w-20 shrink-0 items-center justify-center overflow-hidden border-r border-border/60 bg-muted/50">
                {product.photo_url ? (
                    <img
                        src={product.photo_url}
                        alt={product.name}
                        className="h-full w-full object-cover"
                    />
                ) : (
                    <ImageIcon
                        className="h-7 w-7 text-muted-foreground"
                        aria-hidden="true"
                    />
                )}
            </span>
            <span className="flex min-w-0 flex-1 flex-col justify-between gap-2 p-3">
                <span className="flex min-w-0 items-start justify-between gap-2">
                    <span className="min-w-0 flex-1">
                        <span
                            className="block truncate text-sm leading-snug font-medium"
                            title={product.name}
                        >
                            {product.name}
                        </span>
                        <span
                            className="mt-0.5 block truncate font-mono text-[11px] text-muted-foreground"
                            title={product.sku}
                        >
                            {product.sku}
                        </span>
                    </span>
                    <span className="flex h-5 shrink-0 items-center justify-center">
                        {quantityInCart > 0 ? (
                            <span className="rounded-md bg-foreground px-1.5 py-0.5 text-[10px] font-semibold text-background tabular-nums">
                                {quantityInCart}
                            </span>
                        ) : (
                            <Plus
                                className="h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100"
                                aria-hidden="true"
                            />
                        )}
                    </span>
                </span>
                <span className="flex flex-col gap-0.5">
                    {tiers.length > 0 ? (
                        tiers.map((tier) => (
                            <span
                                key={tier.batch_id}
                                className="text-[11px] leading-snug tabular-nums"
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
