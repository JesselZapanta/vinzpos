export type Types = {
    category: Category;
    brand: Brand;
    product: Product;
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
    status: boolean; 
}
