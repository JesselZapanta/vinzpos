import { cn } from '@/lib/utils';

import { reports, type ReportType } from './reports';

type Props = {
    value: ReportType;
    onChange: (value: ReportType) => void;
    types?: ReportType[];
};

export default function ReportTypeTabs({ value, onChange, types }: Props) {
    const visibleReports = types
        ? reports.filter((report) => types.includes(report.value))
        : reports;

    return (
        <div
            className="-mx-1 flex [scrollbar-width:none] gap-2 overflow-x-auto px-1 pb-1 [&::-webkit-scrollbar]:hidden"
            role="tablist"
            aria-label="Report type"
        >
            {visibleReports.map((report) => {
                const Icon = report.icon;
                const active = report.value === value;

                return (
                    <button
                        key={report.value}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => onChange(report.value)}
                        className={cn(
                            'inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors sm:min-h-0',
                            active
                                ? 'border-[#0B1220] bg-[#0B1220] text-white shadow-sm dark:border-white dark:bg-white dark:text-[#0B1220]'
                                : 'border-black/10 bg-[#F7F8F4] text-slate-600 hover:bg-white hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white',
                        )}
                    >
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        {report.label}
                    </button>
                );
            })}
        </div>
    );
}
