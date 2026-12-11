import type { ReactNode } from 'react';

export type DetailItem = {
    label: string;
    value: ReactNode;
};

type Props = {
    title: string;
    items: DetailItem[];
    className?: string;
};

export default function DetailCard({ title, items, className }: Props) {
    return (
        <div
            className={`overflow-hidden rounded-xl border border-black/5 bg-card shadow-sm dark:border-white/5 ${className ?? ''}`}
        >
            <div className="border-b border-black/5 bg-[#F7F8F4] px-4 py-2 dark:border-white/5 dark:bg-white/5">
                <h3 className="text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400">
                    {title}
                </h3>
            </div>
            <dl className="grid grid-cols-1 gap-px bg-border sm:grid-cols-2">
                {items.map((item) => (
                    <div key={item.label} className="bg-card px-4 py-3">
                        <dt className="text-xs text-slate-500 dark:text-slate-400">
                            {item.label}
                        </dt>
                        <dd className="mt-1 font-medium break-words">
                            {item.value}
                        </dd>
                    </div>
                ))}
            </dl>
        </div>
    );
}
