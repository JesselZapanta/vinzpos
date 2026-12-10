import type { Sale } from '@/types/types';

export function customerName(sale?: Sale | null): string {
    if (!sale?.customer) {
        return 'Walk-in';
    }

    const name =
        `${sale.customer.first_name ?? ''} ${sale.customer.last_name ?? ''}`.trim();

    return name || 'Walk-in';
}

export function cashierName(sale?: Sale | null): string {
    if (!sale?.cashier) {
        return 'N/A';
    }

    return `${sale.cashier.first_name} ${sale.cashier.last_name}`.trim();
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
