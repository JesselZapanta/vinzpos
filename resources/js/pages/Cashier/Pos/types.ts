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

export type ReceiptData = {
    number: string;
    date: string;
    customer: string;
    cashier: string;
    items: Array<{ name: string; quantity: number; lineTotal: number }>;
    subtotal: number;
    discount: number;
    tax: number;
    total: number;
};
