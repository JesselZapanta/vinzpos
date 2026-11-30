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
