import { Link } from '@inertiajs/react';
import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn } from '@/lib/utils';
import type { NavItem } from '@/types';

export function NavMain({
    items,
    label = 'Menu',
}: {
    items: NavItem[];
    label?: string;
}) {
    const { isCurrentUrl } = useCurrentUrl();

    return (
        <SidebarGroup className="px-2 py-0.5 lg:py-1">
            <SidebarGroupLabel className="h-6 px-2.5 text-[10px] font-semibold tracking-[0.16em] text-slate-600 uppercase max-md:hidden dark:text-slate-400">
                {label}
            </SidebarGroupLabel>
            <SidebarMenu className="gap-1">
                {items.map((item) => {
                    const isActive = isCurrentUrl(item.href);

                    return (
                        <SidebarMenuItem key={item.title}>
                            <SidebarMenuButton
                                asChild
                                isActive={isActive}
                                tooltip={{ children: item.title }}
                                className={cn(
                                    'relative h-10 rounded-lg px-2.5 text-sm text-slate-600 transition-colors duration-200 hover:bg-white/80 hover:text-[#0B1220] lg:h-8 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white',
                                    'data-[active=true]:bg-[#FFD400] data-[active=true]:font-semibold data-[active=true]:text-[#0B1220] data-[active=true]:shadow-sm data-[active=true]:hover:bg-[#FFD400]',
                                )}
                            >
                                <Link href={item.href} prefetch>
                                    {item.icon && <item.icon />}
                                    <span>{item.title}</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    );
                })}
            </SidebarMenu>
        </SidebarGroup>
    );
}
