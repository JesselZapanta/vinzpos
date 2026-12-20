import { Checkbox } from '@/components/ui/checkbox';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import type { TechnicianSummary } from '@/types/types';

type Props = {
    technicians: TechnicianSummary[];
    selectedIds: string[];
    onToggle: (id: string) => void;
    idPrefix?: string;
    emptyText?: string;
};

const tableHeadClass =
    'text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase dark:text-slate-400';

export default function TechnicianCheckboxTable({
    technicians,
    selectedIds,
    onToggle,
    idPrefix = 'technician',
    emptyText = 'No active technician accounts found.',
}: Props) {
    return (
        <div className="overflow-hidden rounded-xl border border-black/5 bg-card dark:border-white/5">
            <div className="overflow-x-auto">
                <Table aria-label="Technicians">
                    <TableHeader>
                        <TableRow className="border-black/5 bg-[#F7F8F4] hover:bg-[#F7F8F4] dark:border-white/5 dark:bg-white/5 dark:hover:bg-white/5">
                            <TableHead className={tableHeadClass}>
                                Technician
                            </TableHead>
                            <TableHead
                                className={cn(
                                    tableHeadClass,
                                    'w-24 text-center',
                                )}
                            >
                                Assign
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {technicians.length === 0 ? (
                            <TableRow className="border-black/5 dark:border-white/5">
                                <TableCell
                                    colSpan={2}
                                    className="py-6 text-center text-xs text-slate-500 dark:text-slate-400"
                                >
                                    {emptyText}
                                </TableCell>
                            </TableRow>
                        ) : (
                            technicians.map((technician) => {
                                const id = String(technician.id);
                                const selected = selectedIds.includes(id);
                                const initials =
                                    `${technician.first_name.charAt(0)}${technician.last_name.charAt(0)}`.toUpperCase();

                                return (
                                    <TableRow
                                        key={technician.id}
                                        onClick={() => onToggle(id)}
                                        className={cn(
                                            'cursor-pointer border-black/5 transition-colors hover:bg-[#F7F8F4] dark:border-white/5 dark:hover:bg-white/5',
                                            selected &&
                                                'bg-[#F7FAFF] hover:bg-[#F7FAFF] dark:bg-[#93C5FD]/5 dark:hover:bg-[#93C5FD]/10',
                                        )}
                                    >
                                        <TableCell>
                                            <div className="flex min-w-0 items-center gap-2.5">
                                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EDF3FF] text-[10px] font-semibold text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]">
                                                    {initials || '?'}
                                                </span>
                                                <span className="truncate text-sm font-medium">
                                                    {technician.first_name}{' '}
                                                    {technician.last_name}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-center">
                                            <Checkbox
                                                id={`${idPrefix}_${technician.id}`}
                                                checked={selected}
                                                onClick={(event) =>
                                                    event.stopPropagation()
                                                }
                                                onCheckedChange={() =>
                                                    onToggle(id)
                                                }
                                                aria-label={`Assign ${technician.first_name} ${technician.last_name}`}
                                                className="size-5 border-black/20 data-[state=checked]:border-[#0B4EA2] data-[state=checked]:bg-[#0B4EA2] data-[state=checked]:text-white dark:border-white/20"
                                            />
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
