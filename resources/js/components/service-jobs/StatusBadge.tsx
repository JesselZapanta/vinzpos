import { cn } from '@/lib/utils';
import type { ServiceJobPriority, ServiceJobStatus } from '@/types/types';

import { serviceJobPriorityMeta, serviceJobStatusMeta } from './utils';

type BadgeProps = {
    className?: string;
};

export function ServiceJobStatusBadge({
    status,
    className,
}: BadgeProps & { status: ServiceJobStatus }) {
    const meta = serviceJobStatusMeta[status];

    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-wide uppercase',
                meta.tone,
                className,
            )}
        >
            <span
                className={cn('h-1.5 w-1.5 rounded-full', meta.dot)}
                aria-hidden="true"
            />
            {meta.label}
        </span>
    );
}

export function ServiceJobPriorityBadge({
    priority,
    className,
}: BadgeProps & { priority: ServiceJobPriority }) {
    const meta = serviceJobPriorityMeta[priority];

    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-wide uppercase',
                meta.tone,
                className,
            )}
        >
            <span
                className={cn('h-1.5 w-1.5 rounded-full', meta.dot)}
                aria-hidden="true"
            />
            {meta.label}
        </span>
    );
}
