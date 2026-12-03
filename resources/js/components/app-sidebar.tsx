import { Link, usePage } from '@inertiajs/react';
import {
    BadgeCheck,
    Ban,
    BarChart3,
    BookOpen,
    ClipboardList,
    FolderGit2,
    LayoutGrid,
    Package,
    Receipt,
    RotateCcw,
    ShoppingCart,
    Tags,
    Truck,
    Users,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard as adminDashboard } from '@/routes/admin';
import { dashboard as cashierDashboard, pos } from '@/routes/cashier';
import type { NavItem } from '@/types';

const adminNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: adminDashboard(),
        icon: LayoutGrid,
    },
    {
        title: 'Users',
        href: '/admin/users',
        icon: Users,
    },
    {
        title: 'Categories',
        href: '/admin/categories',
        icon: Tags,
    },
    {
        title: 'Brands',
        href: '/admin/brands',
        icon: BadgeCheck,
    },
    {
        title: 'Products',
        href: '/admin/products',
        icon: Package,
    },
    {
        title: 'Suppliers',
        href: '/admin/suppliers',
        icon: Truck,
    },
    {
        title: 'Purchase Orders',
        href: '/admin/purchase-orders',
        icon: ClipboardList,
    },
    {
        title: 'Sales History',
        href: '/admin/sales-history',
        icon: Receipt,
    },
    {
        title: 'Returns & Refunds',
        href: '/admin/returns',
        icon: RotateCcw,
    },
    {
        title: 'Void Sales',
        href: '/admin/void-sales',
        icon: Ban,
    },
    {
        title: 'Reports',
        href: '/admin/reports',
        icon: BarChart3,
    },
];

const cashierNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: cashierDashboard(),
        icon: LayoutGrid,
    },
    {
        title: 'Point of Sale',
        href: pos(),
        icon: ShoppingCart,
    },
    {
        title: 'Sales History',
        href: '/cashier/sales-history',
        icon: Receipt,
    },
    {
        title: 'Returns & Refunds',
        href: '/cashier/returns',
        icon: RotateCcw,
    },
    {
        title: 'Reports',
        href: '/cashier/reports',
        icon: BarChart3,
    },
];

const footerNavItems: NavItem[] = [
    {
        title: 'Repository',
        href: 'https://github.com/laravel/react-starter-kit',
        icon: FolderGit2,
    },
    {
        title: 'Documentation',
        href: 'https://laravel.com/docs/starter-kits#react',
        icon: BookOpen,
    },
];

export function AppSidebar() {
    const { auth } = usePage().props;

    let navItems = cashierNavItems;
    let dashboardHref = cashierDashboard();

    if (auth.user?.role?.slug === 'admin') {
        navItems = adminNavItems;
        dashboardHref = adminDashboard();
    }

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboardHref} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={navItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
