import { ChevronDown, Download, FileSpreadsheet, FileText } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

import { datePresets, type DatePreset } from './reports';

type Props = {
    from: string;
    to: string;
    activePreset: DatePreset | null;
    excelHref: string;
    pdfHref: string;
    showDates: boolean;
    onFromChange: (value: string) => void;
    onToChange: (value: string) => void;
    onPreset: (preset: DatePreset) => void;
};

function ExportMenu({
    excelHref,
    pdfHref,
    fullWidth = false,
}: {
    excelHref: string;
    pdfHref: string;
    fullWidth?: boolean;
}) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    className={cn(
                        'h-11 rounded-lg sm:h-10',
                        fullWidth ? 'w-full lg:w-auto' : '',
                    )}
                >
                    <Download className="mr-2 h-4 w-4" />
                    Export
                    <ChevronDown className="ml-1.5 h-3.5 w-3.5 opacity-70" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem asChild>
                    <a href={excelHref}>
                        <FileSpreadsheet className="mr-2 h-4 w-4" />
                        Excel
                    </a>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                    <a href={pdfHref}>
                        <FileText className="mr-2 h-4 w-4" />
                        PDF
                    </a>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

export default function ReportToolbar({
    from,
    to,
    activePreset,
    excelHref,
    pdfHref,
    showDates,
    onFromChange,
    onToChange,
    onPreset,
}: Props) {
    if (!showDates) {
        return (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                    This report is a current snapshot and ignores the date
                    range.
                </p>
                <ExportMenu excelHref={excelHref} pdfHref={pdfHref} fullWidth />
            </div>
        );
    }

    return (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-[180px_180px_1fr_auto] lg:items-end">
            <div className="grid gap-1.5">
                <Label
                    htmlFor="report-from"
                    className="text-[11px] tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400"
                >
                    Date from
                </Label>
                <Input
                    id="report-from"
                    type="date"
                    value={from}
                    onChange={(event) => onFromChange(event.target.value)}
                    className="h-11 rounded-lg border-black/10 bg-[#F7F8F4] text-sm shadow-none sm:h-10 dark:border-white/10 dark:bg-white/5"
                />
            </div>

            <div className="grid gap-1.5">
                <Label
                    htmlFor="report-to"
                    className="text-[11px] tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400"
                >
                    Date to
                </Label>
                <Input
                    id="report-to"
                    type="date"
                    value={to}
                    onChange={(event) => onToChange(event.target.value)}
                    className="h-11 rounded-lg border-black/10 bg-[#F7F8F4] text-sm shadow-none sm:h-10 dark:border-white/10 dark:bg-white/5"
                />
            </div>

            <div className="col-span-2 flex flex-wrap gap-1.5 lg:col-span-1 lg:pb-0.5">
                {datePresets.map((preset) => (
                    <button
                        key={preset.value}
                        type="button"
                        onClick={() => onPreset(preset.value)}
                        className={cn(
                            'h-11 rounded-full border px-3 text-[11px] font-medium transition-colors sm:h-8',
                            activePreset === preset.value
                                ? 'border-[#0B1220] bg-[#0B1220] text-white dark:border-white dark:bg-white dark:text-[#0B1220]'
                                : 'border-black/10 bg-white text-slate-600 hover:border-black/20 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white',
                        )}
                    >
                        {preset.label}
                    </button>
                ))}
            </div>

            <div className="col-span-2 lg:col-span-1">
                <ExportMenu excelHref={excelHref} pdfHref={pdfHref} fullWidth />
            </div>
        </div>
    );
}
