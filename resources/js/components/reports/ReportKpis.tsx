import type { LucideIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

export type ReportKpi = {
    label: string;
    value: string;
    icon: LucideIcon;
    tone: string;
};

type Props = {
    cards: ReportKpi[];
};

export default function ReportKpis({ cards }: Props) {
    if (cards.length === 0) {
        return null;
    }

    return (
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {cards.map((card) => {
                const Icon = card.icon;

                return (
                    <div
                        key={card.label}
                        className="flex min-w-0 flex-col gap-2 rounded-xl border border-black/5 bg-[#F7F8F4] p-3.5 sm:p-4 dark:border-white/5 dark:bg-white/5"
                    >
                        <div className="flex min-w-0 items-center gap-2">
                            <span
                                className={cn(
                                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                                    card.tone,
                                )}
                            >
                                <Icon className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <dt className="text-[9px] leading-tight font-medium tracking-[0.1em] text-slate-500 uppercase sm:text-[10px] sm:tracking-[0.12em] dark:text-slate-400">
                                {card.label}
                            </dt>
                        </div>
                        <dd className="text-[15px] font-semibold whitespace-nowrap tabular-nums sm:text-base">
                            {card.value}
                        </dd>
                    </div>
                );
            })}
        </dl>
    );
}
