import type { Sale } from '@/types/types';

export const statusMeta = {
    completed: {
        label: 'Completed',
        tone: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
        dot: 'bg-emerald-500',
    },
    voided: {
        label: 'Voided',
        tone: 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300',
        dot: 'bg-rose-500',
    },
} as const;

export function cashierName(sale: Sale): string {
    if (!sale.cashier) {
        return 'N/A';
    }

    return `${sale.cashier.first_name} ${sale.cashier.last_name}`.trim();
}

export function customerName(sale: Sale): string {
    if (!sale.customer) {
        return 'Walk-in';
    }

    const name =
        `${sale.customer.first_name ?? ''} ${sale.customer.last_name ?? ''}`.trim();

    return name || 'Walk-in';
}

export function formatSoldAt(value: string | null | undefined): string {
    if (!value) {
        return '—';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return '—';
    }

    return date.toLocaleString('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    });
}
