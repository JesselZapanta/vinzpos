import { Link, usePage } from '@inertiajs/react';
import { Palette, ShieldCheck, Store, UserRound } from 'lucide-react';
import type { PropsWithChildren } from 'react';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn, toUrl } from '@/lib/utils';
import { edit as editAppearance } from '@/routes/appearance';
import { edit } from '@/routes/profile';
import { edit as editSecurity } from '@/routes/security';
import { edit as editStore } from '@/routes/store';
import type { NavItem } from '@/types';

const sidebarNavItems: Array<NavItem & { adminOnly?: boolean }> = [
    {
        title: 'Profile',
        href: edit(),
        icon: UserRound,
    },
    {
        title: 'Store Settings',
        href: editStore(),
        icon: Store,
        adminOnly: true,
    },
    {
        title: 'Security',
        href: editSecurity(),
        icon: ShieldCheck,
    },
    {
        title: 'Appearance',
        href: editAppearance(),
        icon: Palette,
    },
];

export default function SettingsLayout({ children }: PropsWithChildren) {
    const { isCurrentOrParentUrl } = useCurrentUrl();
    const { auth } = usePage().props;
    const isAdmin = auth.user?.role?.slug === 'admin';
    const visibleNavItems = sidebarNavItems.filter(
        (item) => !item.adminOnly || isAdmin,
    );

    return (
        <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
            <Heading
                title="Settings"
                description={
                    isAdmin
                        ? 'Manage your profile, store, and account settings'
                        : 'Manage your profile and account settings'
                }
            />

            <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
                <aside className="w-full lg:w-56">
                    <nav
                        aria-label="Settings"
                        className="flex flex-col gap-1 rounded-2xl border border-black/5 bg-white/70 p-2 shadow-sm dark:border-white/5 dark:bg-white/5"
                    >
                        {visibleNavItems.map((item) => {
                            const active = isCurrentOrParentUrl(item.href);

                            return (
                                <Button
                                    key={`${toUrl(item.href)}-${item.title}`}
                                    size="sm"
                                    variant="ghost"
                                    asChild
                                    className={cn(
                                        'h-11 w-full justify-start gap-2 rounded-lg px-3 text-sm text-slate-600 hover:bg-[#F2F3EE] hover:text-[#0B1220] lg:h-10 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white',
                                        active &&
                                            'bg-[#FFD400] font-semibold text-[#0B1220] shadow-sm hover:bg-[#FFD400] dark:text-[#0B1220] dark:hover:bg-[#FFD400]',
                                    )}
                                >
                                    <Link
                                        href={item.href}
                                        aria-current={
                                            active ? 'page' : undefined
                                        }
                                    >
                                        {item.icon && (
                                            <item.icon className="h-4 w-4" />
                                        )}
                                        {item.title}
                                    </Link>
                                </Button>
                            );
                        })}
                    </nav>
                </aside>

                <div className="min-w-0 flex-1">
                    <section className="max-w-3xl rounded-2xl border border-black/5 bg-white p-5 shadow-sm sm:p-7 dark:border-white/5 dark:bg-card">
                        {children}
                    </section>
                </div>
            </div>
        </div>
    );
}
