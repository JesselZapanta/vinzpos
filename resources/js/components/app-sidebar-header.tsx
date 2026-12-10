import { Link } from '@inertiajs/react';
import { ArrowUpRight, Store } from 'lucide-react';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { home } from '@/routes';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';

export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    return (
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border/70 bg-background/85 px-4 backdrop-blur-xl sm:px-6 md:rounded-t-xl">
            <div className="flex min-w-0 items-center gap-3">
                <SidebarTrigger className="h-9 w-9 shrink-0 rounded-lg border border-black/5 bg-white/80 text-slate-600 shadow-sm transition-colors hover:bg-white hover:text-[#0B1220] dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white" />

                <div className="min-w-0 overflow-hidden">
                    {breadcrumbs.length > 0 ? (
                        <Breadcrumbs breadcrumbs={breadcrumbs} />
                    ) : (
                        <span className="text-sm font-semibold">Workspace</span>
                    )}
                </div>
            </div>

            <Link
                href={home()}
                prefetch
                aria-label="Open storefront"
                className="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border border-black/5 bg-white/80 px-3 text-xs font-medium text-slate-600 shadow-sm transition-colors hover:bg-white hover:text-[#0B1220] dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
            >
                <Store
                    className="h-3.5 w-3.5 text-[#0B4EA2] dark:text-[#93C5FD]"
                    aria-hidden="true"
                />
                <span className="hidden sm:inline">Storefront</span>
                <ArrowUpRight
                    className="h-3.5 w-3.5 opacity-60"
                    aria-hidden="true"
                />
            </Link>
        </header>
    );
}
