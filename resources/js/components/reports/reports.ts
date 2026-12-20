import {
    ArrowLeftRight,
    BarChart3,
    Boxes,
    ClipboardList,
    Package,
    ReceiptText,
    TriangleAlert,
    Undo2,
    Users,
    Wrench,
    type LucideIcon,
} from 'lucide-react';

export type ReportType =
    | 'summary'
    | 'products'
    | 'cashiers'
    | 'service_jobs'
    | 'service_invoices'
    | 'inventory'
    | 'low_stock'
    | 'movements'
    | 'returns'
    | 'my_jobs'
    | 'used_items';

export type DatePreset = 'today' | '7d' | '30d' | 'month' | 'all';

export type ReportDefinition = {
    value: ReportType;
    label: string;
    description: string;
    icon: LucideIcon;
};

export const reports: ReportDefinition[] = [
    {
        value: 'summary',
        label: 'Sales summary',
        description: 'Gross, refunds, tax, and net sales for the period.',
        icon: BarChart3,
    },
    {
        value: 'products',
        label: 'Sales by product',
        description: 'Units, revenue, refunds, and margin per product.',
        icon: Package,
    },
    {
        value: 'cashiers',
        label: 'Sales by cashier',
        description: 'Transactions and gross sales per cashier.',
        icon: Users,
    },
    {
        value: 'service_jobs',
        label: 'Service jobs',
        description:
            'Jobs created in the period with status, schedule, and technicians.',
        icon: Wrench,
    },
    {
        value: 'service_invoices',
        label: 'Service invoices',
        description: 'Issued and voided service invoices with billed totals.',
        icon: ReceiptText,
    },
    {
        value: 'inventory',
        label: 'Inventory valuation',
        description: 'Units on hand with cost and selling value.',
        icon: Boxes,
    },
    {
        value: 'low_stock',
        label: 'Low stock',
        description: 'Products at or below their reorder level.',
        icon: TriangleAlert,
    },
    {
        value: 'movements',
        label: 'Stock movements',
        description: 'Stock ledger activity with batch costs and prices.',
        icon: ArrowLeftRight,
    },
    {
        value: 'returns',
        label: 'Returns',
        description: 'Daily return counts and refund totals.',
        icon: Undo2,
    },
    {
        value: 'my_jobs',
        label: 'My jobs',
        description:
            'Jobs assigned to you in the period with status, schedule, and priority.',
        icon: ClipboardList,
    },
    {
        value: 'used_items',
        label: 'Items used',
        description: 'Parts and materials used on your assigned service jobs.',
        icon: Package,
    },
];

export const adminReportTypes: ReportType[] = [
    'summary',
    'products',
    'cashiers',
    'service_jobs',
    'service_invoices',
    'inventory',
    'low_stock',
    'movements',
    'returns',
];

export const cashierReportTypes: ReportType[] = [
    'summary',
    'products',
    'returns',
    'service_invoices',
];

export const technicianReportTypes: ReportType[] = ['my_jobs', 'used_items'];

export function reportFor(value: string): ReportDefinition {
    return reports.find((report) => report.value === value) ?? reports[0];
}

export const datePresets: Array<{ value: DatePreset; label: string }> = [
    { value: 'today', label: 'Today' },
    { value: '7d', label: '7 days' },
    { value: '30d', label: '30 days' },
    { value: 'month', label: 'This month' },
    { value: 'all', label: 'All time' },
];

export function toDateInput(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

export function presetRange(preset: DatePreset): {
    from: string;
    to: string;
} {
    const today = new Date();

    switch (preset) {
        case 'today':
            return {
                from: toDateInput(today),
                to: toDateInput(today),
            };
        case '7d': {
            const start = new Date(today);
            start.setDate(start.getDate() - 6);

            return {
                from: toDateInput(start),
                to: toDateInput(today),
            };
        }
        case '30d': {
            const start = new Date(today);
            start.setDate(start.getDate() - 29);

            return {
                from: toDateInput(start),
                to: toDateInput(today),
            };
        }
        case 'month': {
            const start = new Date(today.getFullYear(), today.getMonth(), 1);

            return {
                from: toDateInput(start),
                to: toDateInput(today),
            };
        }
        default:
            return { from: '', to: '' };
    }
}

export function activePreset(from: string, to: string): DatePreset | null {
    for (const preset of datePresets) {
        const range = presetRange(preset.value);

        if (range.from === from && range.to === to) {
            return preset.value;
        }
    }

    return null;
}

export function rangeLabel(from: string, to: string): string {
    if (from && to) {
        return `${from} to ${to}`;
    }

    if (from) {
        return `From ${from}`;
    }

    if (to) {
        return `Until ${to}`;
    }

    return 'All time';
}
