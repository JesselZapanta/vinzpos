import type { User } from './auth';

export type Types = {
    category: Category;
    brand: Brand;
    product: Product;
    supplier: Supplier;
    purchaseOrder: PurchaseOrder;
    sale: Sale;
};

export type Customer = {
    id: number;
    first_name: string | null;
    last_name: string | null;
    tin: string | null;
    contact?: string | null;
};

export type SaleItem = {
    id: number;
    sale_id: number;
    product_id: number;
    product_name: string;
    sku: string;
    quantity: number;
    unit_price: number | string;
    discount_amount: number | string;
    line_total: number | string;
};

export type Payment = {
    id: number;
    sale_id: number;
    method: 'cash' | 'gcash' | 'maya' | 'card' | 'bank_transfer';
    amount: number | string;
    reference_number: string | null;
};

export type Sale = {
    id: number;
    invoice_number: string;
    cashier_id: number;
    customer_id: number | null;
    status: 'completed' | 'voided';
    subtotal: number | string;
    discount_total: number | string;
    tax_total: number | string;
    total: number | string;
    notes: string | null;
    sold_at: string;
    created_at: string;
    cashier?: Pick<User, 'id' | 'first_name' | 'last_name'>;
    customer?: Customer | null;
    items?: SaleItem[];
    payments?: Payment[];
    items_count?: number;
    returns_count?: number;
};

export type ReturnItem = {
    id: number;
    return_id: number;
    sale_item_id: number;
    quantity: number;
    line_refund: number | string;
    sale_item?: SaleItem;
};

export type ReturnDocument = {
    id: number;
    return_number: string;
    sale_id: number;
    user_id: number;
    reason: string;
    total_refund: number | string;
    returned_at: string;
    created_at: string;
    sale?: Sale | null;
    user?: Pick<User, 'id' | 'first_name' | 'last_name'> | null;
    items?: ReturnItem[];
    items_count?: number;
};

export type ReturnableSaleItem = SaleItem & {
    returned_quantity: number;
    remaining_quantity: number;
};

export type ReturnableSale = Omit<Sale, 'items'> & {
    items: ReturnableSaleItem[];
};

export type ReportColumn = {
    key: string;
    label: string;
};

export type ReportResult = {
    report: string;
    columns: ReportColumn[];
    rows: Array<Record<string, string | number | null>>;
    totals: Record<string, number> | null;
};

export type DashboardServiceBillingSummary = {
    issued: number;
    voided: number;
    issued_total: number;
    void_total: number;
};

export type DashboardServiceInvoice = {
    id: number;
    invoice_number: string;
    job_number: string;
    job_title: string;
    customer: string;
    total: number;
    status: ServiceInvoiceStatus;
    billed_at: string;
};

export type DashboardServiceJobsSummary = {
    total: number;
    open: number;
    unassigned: number;
    in_progress: number;
    completed_this_month: number;
};

export type DashboardServiceJob = {
    id: number;
    job_number: string;
    title: string;
    customer: string;
    service_type: string;
    priority: ServiceJobPriority;
    status: ServiceJobStatus;
    technicians: string;
    scheduled_at: string | null;
    created_at: string;
};

export type DashboardData = {
    summary: {
        gross: number;
        discounts: number;
        tax: number;
        refunds: number;
        net: number;
        transactions: number;
        returns_count: number;
    };
    lowStock: Array<{
        id: number;
        product: string;
        sku: string;
        on_hand: number;
        reorder_level: number;
    }>;
    recentSales: Array<{
        id: number;
        invoice_number: string;
        customer: string;
        total: number;
        status: string;
        sold_at: string;
    }>;
    recentMovements: Array<{
        id: number;
        product: string;
        type: string;
        quantity: number;
        occurred_at: string;
    }>;
    serviceBilling: DashboardServiceBillingSummary;
    recentServiceInvoices: DashboardServiceInvoice[];
};

export type DashboardTrendPoint = {
    date: string;
    gross: number;
    discounts: number;
    tax: number;
    refunds: number;
    net: number;
    transactions: number;
    returns_count: number;
};

export type AdminDashboardData = DashboardData & {
    trend: DashboardTrendPoint[];
    serviceJobs: DashboardServiceJobsSummary;
    recentServiceJobs: DashboardServiceJob[];
};

export type CashierDashboardData = DashboardData & {
    trend: DashboardTrendPoint[];
};

export type PurchaseOrderItem = {
    id: number;
    purchase_order_id: number;
    product_id: number;
    quantity: number;
    unit_cost: number | string;
    product?: Pick<Product, 'id' | 'name' | 'sku' | 'selling_price'>;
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
    purchase_orders_count?: number;
    created_at?: string;
};

export type Category = {
    id: number;
    name: string;
    description: string | null;
    status: boolean;
    products_count?: number;
    created_at?: string;
};

export type Brand = {
    id: number;
    name: string;
    description: string | null;
    photo?: string | null;
    photo_url?: string | null;
    status: boolean;
    products_count?: number;
    created_at?: string;
};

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
};

export type PriceTier = {
    batch_id: number;
    unit_price: number | string;
    remaining: number;
};

export type Product = {
    id: number;
    sku: string;
    barcode: string;
    name: string;
    category_id: number;
    category?: Pick<Category, 'id' | 'name'>;
    brand_id: number | null;
    brand?: Pick<Brand, 'id' | 'name'>;
    description: string;
    photo?: string | null;
    photo_url?: string | null;
    unit: string;
    cost_price: number;
    selling_price: number;
    reorder_level: number;
    on_hand?: number;
    has_references?: boolean;
    price_tiers?: PriceTier[];
    status: boolean;
};

export type TechnicianSummary = Pick<
    User,
    'id' | 'first_name' | 'last_name'
>;

export type ServiceType = {
    id: number;
    name: string;
    status?: boolean;
    service_jobs_count?: number;
    created_at?: string;
    updated_at?: string;
};

export type ServiceJobPriority = 'low' | 'normal' | 'high' | 'urgent';

export type ServiceJobStatus =
    | 'pending'
    | 'scheduled'
    | 'in_progress'
    | 'waiting_for_parts'
    | 'completed'
    | 'cancelled';

export type ServiceJobAssignment = {
    id: number;
    service_job_id: number;
    technician_id: number;
    assigned_by: number;
    assigned_at: string;
    released_at: string | null;
    notes: string | null;
    created_at: string;
    technician?: TechnicianSummary | null;
    assigned_by_user?: TechnicianSummary | null;
};

export type ServiceJob = {
    id: number;
    job_number: string;
    customer_id: number;
    service_type_id: number;
    title: string;
    description: string | null;
    notes: string | null;
    priority: ServiceJobPriority;
    status: ServiceJobStatus;
    scheduled_at: string | null;
    created_by: number;
    created_at: string;
    updated_at: string;
    assignments_count?: number;
    customer?: Customer | null;
    service_type?: ServiceType | null;
    creator?: TechnicianSummary | null;
    active_assignments?: ServiceJobAssignment[];
    latest_assignment?: ServiceJobAssignment | null;
    assignments?: ServiceJobAssignment[];
    items?: ServiceJobItem[];
    items_count?: number;
    invoices?: ServiceInvoice[];
};

export type ServiceJobItem = {
    id: number;
    service_job_id: number;
    product_id: number;
    quantity: number;
    created_by: number;
    created_at: string;
    updated_at: string;
    product?: (Pick<Product, 'id' | 'name' | 'sku' | 'unit'> & {
        selling_price?: number | string;
    }) | null;
    creator?: TechnicianSummary | null;
};

export type TechnicianProductSearchResult = {
    id: number;
    name: string;
    sku: string;
    barcode: string;
    unit: string;
    selling_price: number;
    on_hand: number;
};

export type ServiceInvoiceItem = {
    id: number;
    service_invoice_id: number;
    service_job_item_id: number | null;
    description: string | null;
    quantity: number;
    unit_price: number | string;
    discount_amount: number | string;
    line_total: number;
    job_item?: ServiceJobItem | null;
};

export type ServiceInvoiceStatus = 'issued' | 'void';

export type ServiceInvoice = {
    id: number;
    invoice_number: string;
    service_job_id: number;
    cashier_id: number;
    status: ServiceInvoiceStatus;
    billed_at: string;
    voided_at: string | null;
    voided_by: number | null;
    notes: string | null;
    created_at: string;
    updated_at: string;
    total?: number;
    items_count?: number;
    service_job?: (Pick<
        ServiceJob,
        'id' | 'job_number' | 'title' | 'customer_id' | 'service_type_id' | 'status'
    > & {
        customer?: Customer | null;
        service_type?: ServiceType | null;
    }) | null;
    cashier?: TechnicianSummary | null;
    voided_by_user?: TechnicianSummary | null;
    items?: ServiceInvoiceItem[];
};

export type AdminServiceJobStats = {
    total: number;
    pending: number;
    scheduled: number;
    in_progress: number;
    completed: number;
    cancelled: number;
    unassigned: number;
};

export type TechnicianJobStats = {
    assigned: number;
    scheduled_today: number;
    in_progress: number;
    completed_this_month: number;
};
