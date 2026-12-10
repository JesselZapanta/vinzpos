import { formatMoney } from '@/lib/format-money';
import type { Product } from '@/types/types';

export type Paginated<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    total: number;
    from: number | null;
    to: number | null;
};

export type StoreInfo = {
    store_name: string;
    currency: string;
    tax_rate: number | string;
    prices_include_tax: boolean;
    address_line1: string | null;
    address_line2: string | null;
    city: string | null;
    province: string | null;
    postal_code: string | null;
    country: string | null;
    phone: string | null;
    email: string | null;
    tin: string | null;
    receipt_footer: string | null;
};

export type CartItem = {
    product: Product;
    quantity: number;
};

export function cartLinePricing(product: Product, quantity: number) {
    const tiers = product.price_tiers ?? [];
    let remaining = quantity;
    let total = 0;
    const parts: string[] = [];

    for (const tier of tiers) {
        if (remaining <= 0) {
            break;
        }

        const take = Math.min(remaining, tier.remaining);

        if (take <= 0) {
            continue;
        }

        const price = Number(tier.unit_price);
        total += price * take;
        parts.push(`${take} × ₱${formatMoney(price)}`);
        remaining -= take;
    }

    if (remaining > 0) {
        const price = Number(product.selling_price);
        total += price * remaining;
        parts.push(`${remaining} × ₱${formatMoney(price)}`);
    }

    return { total, breakdown: parts.join(' + ') };
}

export type ReceiptData = {
    number: string;
    date: string;
    customer: string;
    cashier: string;
    items: Array<{
        name: string;
        quantity: number;
        unitPrice: number;
        lineTotal: number;
    }>;
    subtotal: number;
    discount: number;
    tax: number;
    total: number;
};
