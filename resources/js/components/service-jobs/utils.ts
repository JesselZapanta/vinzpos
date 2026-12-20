import type {
    Customer,
    ServiceJobPriority,
    ServiceJobStatus,
    TechnicianSummary,
} from '@/types/types';

export type ServiceJobStatusFilter = 'all' | ServiceJobStatus;

export const serviceJobStatuses: ServiceJobStatus[] = [
    'pending',
    'scheduled',
    'in_progress',
    'waiting_for_parts',
    'completed',
    'cancelled',
];

export const serviceJobPriorities: ServiceJobPriority[] = [
    'low',
    'normal',
    'high',
    'urgent',
];

export const technicianJobStatuses: ServiceJobStatus[] = [
    'in_progress',
    'waiting_for_parts',
    'completed',
];

export const serviceJobStatusMeta: Record<
    ServiceJobStatus,
    { label: string; tone: string; dot: string }
> = {
    pending: {
        label: 'Pending',
        tone: 'bg-[#FFF4C2] text-[#0B1220] dark:bg-[#FFD400]/15 dark:text-[#FFD400]',
        dot: 'bg-[#FFD400]',
    },
    scheduled: {
        label: 'Scheduled',
        tone: 'bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]',
        dot: 'bg-[#0B4EA2] dark:bg-[#93C5FD]',
    },
    in_progress: {
        label: 'In progress',
        tone: 'bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300',
        dot: 'bg-violet-500',
    },
    waiting_for_parts: {
        label: 'Waiting for parts',
        tone: 'bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300',
        dot: 'bg-orange-500',
    },
    completed: {
        label: 'Completed',
        tone: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
        dot: 'bg-emerald-500',
    },
    cancelled: {
        label: 'Cancelled',
        tone: 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300',
        dot: 'bg-rose-500',
    },
};

export const serviceJobPriorityMeta: Record<
    ServiceJobPriority,
    { label: string; tone: string; dot: string }
> = {
    low: {
        label: 'Low',
        tone: 'bg-slate-100 text-slate-600 dark:bg-white/5 dark:text-slate-300',
        dot: 'bg-slate-400',
    },
    normal: {
        label: 'Normal',
        tone: 'bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]',
        dot: 'bg-[#0B4EA2] dark:bg-[#93C5FD]',
    },
    high: {
        label: 'High',
        tone: 'bg-[#FFF4C2] text-[#0B1220] dark:bg-[#FFD400]/15 dark:text-[#FFD400]',
        dot: 'bg-[#FFD400]',
    },
    urgent: {
        label: 'Urgent',
        tone: 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300',
        dot: 'bg-rose-500',
    },
};

export function customerName(
    customer?: Pick<Customer, 'first_name' | 'last_name'> | null,
): string {
    if (!customer) {
        return 'Unknown customer';
    }

    const name = `${customer.first_name ?? ''} ${customer.last_name ?? ''}`.trim();

    return name || 'Unnamed customer';
}

export function personName(
    person?: Pick<TechnicianSummary, 'first_name' | 'last_name'> | null,
): string {
    if (!person) {
        return 'Unassigned';
    }

    const name = `${person.first_name ?? ''} ${person.last_name ?? ''}`.trim();

    return name || 'Unnamed user';
}

export function activeTechnicianNames(
    assignments?: Array<{
        technician?: Pick<TechnicianSummary, 'first_name' | 'last_name'> | null;
        released_at?: string | null;
    }> | null,
): string {
    const names = (assignments ?? [])
        .filter((assignment) => assignment.released_at == null)
        .map((assignment) => assignment.technician)
        .filter(
            (
                technician,
            ): technician is Pick<
                TechnicianSummary,
                'first_name' | 'last_name'
            > => Boolean(technician),
        )
        .map((technician) => personName(technician));

    return names.length > 0 ? names.join(', ') : 'Unassigned';
}

export function hasActiveTechnicians(
    assignments?: Array<{
        technician?: Pick<TechnicianSummary, 'first_name' | 'last_name'> | null;
        released_at?: string | null;
    }> | null,
): boolean {
    return (assignments ?? []).some(
        (assignment) =>
            assignment.released_at == null && Boolean(assignment.technician),
    );
}

export function formatDateTime(value?: string | null): string {
    if (!value) {
        return '—';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return '—';
    }

    return new Intl.DateTimeFormat('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    }).format(date);
}

export function formatDate(value?: string | null): string {
    if (!value) {
        return '—';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return '—';
    }

    return new Intl.DateTimeFormat('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    }).format(date);
}

export function formatTime(value?: string | null): string {
    if (!value) {
        return '—';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return '—';
    }

    return new Intl.DateTimeFormat('en-PH', {
        hour: 'numeric',
        minute: '2-digit',
    }).format(date);
}
