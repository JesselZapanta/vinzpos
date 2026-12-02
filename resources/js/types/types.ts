import type { User } from './auth';

export type Types = {
    category: Category;
    brand: Brand;
    product: Product;
    supplier: Supplier;
    purchaseOrder: PurchaseOrder;
};

export type PurchaseOrderItem = {
    id: number;
    purchase_order_id: number;
    product_id: number;
    quantity: number;
    unit_cost: number | string;
    product?: Pick<Product, 'id' | 'name' | 'sku'>;
};

export type PurchaseOrder = {
    id: number;
    po_number: string;
    supplier_id: number;
    user_id: number;
    status: 'draft' | 'ordered' | 'received' | 'cancelled';
    ordered_at: string | null;
    received_at: string | null;
    notes: string | null;
    total: number | string;
    created_at: string;
    items: PurchaseOrderItem[];
    supplier?: Pick<Supplier, 'id' | 'name'>;
    user?: Pick<User, 'id' | 'first_name' | 'last_name'>;
};

export type Supplier = {
    id: number;
    name: string;
    contact_first_name: string | null;
    contact_last_name: string | null;
    phone: string | null;
    email: string | null;
    address_line1: string | null;
    address_line2: string | null;
    city: string | null;
    province: string | null;
    postal_code: string | null;
    country: string | null;
    notes: string | null;
    status: boolean;
};

export type Category = {
    id: number;
    name: string;
    description: string | null;
    status: boolean;
}

export type Brand = {
    id: number;
    name: string;
    description: string | null;
    status: boolean;
}

export type StoreSetting = {
    id?: number;
    store_name: string;
    address_line1: string | null;
    address_line2: string | null;
    city: string | null;
    province: string | null;
    postal_code: string | null;
    country: string | null;
    phone: string | null;
    email: string | null;
    tin: string | null;
    currency: string;
    tax_rate: number | string;
    prices_include_tax: boolean;
    receipt_footer: string | null;
    invoice_prefix: string;
    return_prefix: string;
}

export type Product = {
    id: number; 
    sku: string; 
    barcode: string; 
    name: string; 
    category_id: number; 
    brand_id: number | null; 
    description: string; 
    unit: string; 
    cost_price: number; 
    selling_price: number; 
    reorder_level: number; 
    on_hand?: number; 
    status: boolean; 
}
