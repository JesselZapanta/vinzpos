import { Link, usePage } from '@inertiajs/react';
import {
    ArrowUpRight,
    BadgeCheck,
    Ban,
    BarChart3,
    ClipboardList,
    LayoutGrid,
    Package,
    Receipt,
    RotateCcw,
    ShoppingCart,
    Store,
    Tags,
    Truck,
    Users,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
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
    SidebarRail,
} from '@/components/ui/sidebar';
import { home } from '@/routes';
import {
    brands as adminBrands,
    categories as adminCategories,
    dashboard as adminDashboard,
    products as adminProducts,
    purchaseOrders as adminPurchaseOrders,
    reports as adminReports,
    returns as adminReturns,
    salesHistory as adminSalesHistory,
    suppliers as adminSuppliers,
    users as adminUsers,
    voidSales as adminVoidSales,
} from '@/routes/admin';
import {
    dashboard as cashierDashboard,
    pos as cashierPos,
    reports as cashierReports,
    returns as cashierReturns,
    salesHistory as cashierSalesHistory,
} from '@/routes/cashier';
import type { NavItem } from '@/types';

type NavSection = {
    label: string;
    items: NavItem[];
};

const adminNavSections: NavSection[] = [
    {
        label: 'Overview',
        items: [
            {
                title: 'Dashboard',
                href: adminDashboard(),
                icon: LayoutGrid,
            },
        ],
    },
    {
        label: 'Catalog',
        items: [
            {
                title: 'Products',
                href: adminProducts(),
                icon: Package,
            },
            {
                title: 'Categories',
                href: adminCategories(),
                icon: Tags,
            },
            {
                title: 'Brands',
                href: adminBrands(),
                icon: BadgeCheck,
            },
            {
                title: 'Suppliers',
                href: adminSuppliers(),
                icon: Truck,
            },
        ],
    },
    {
        label: 'Purchasing',
        items: [
            {
                title: 'Purchase Orders',
                href: adminPurchaseOrders(),
                icon: ClipboardList,
            },
        ],
    },
    {
        label: 'Sales',
        items: [
            {
                title: 'Sales History',
                href: adminSalesHistory(),
                icon: Receipt,
            },
            {
                title: 'Returns & Refunds',
                href: adminReturns(),
                icon: RotateCcw,
            },
            {
                title: 'Void Sales',
                href: adminVoidSales(),
                icon: Ban,
            },
        ],
    },
    {
        label: 'Insights',
        items: [
            {
                title: 'Reports',
                href: adminReports(),
                icon: BarChart3,
            },
        ],
    },
    {
        label: 'Administration',
        items: [
            {
                title: 'Users',
                href: adminUsers(),
                icon: Users,
            },
        ],
    },
];

const cashierNavSections: NavSection[] = [
    {
        label: 'Overview',
        items: [
            {
                title: 'Dashboard',
                href: cashierDashboard(),
                icon: LayoutGrid,
            },
        ],
    },
    {
        label: 'Sell',
        items: [
            {
                title: 'Point of Sale',
                href: cashierPos(),
                icon: ShoppingCart,
            },
        ],
    },
    {
        label: 'Sales',
        items: [
            {
                title: 'Sales History',
                href: cashierSalesHistory(),
                icon: Receipt,
            },
            {
                title: 'Returns & Refunds',
                href: cashierReturns(),
                icon: RotateCcw,
            },
        ],
    },
    {
        label: 'Insights',
        items: [
            {
                title: 'Reports',
                href: cashierReports(),
                icon: BarChart3,
            },
        ],
    },
];

export function AppSidebar() {
    const { auth } = usePage().props;
    const isAdmin = auth.user?.role?.slug === 'admin';
    const navSections = isAdmin ? adminNavSections : cashierNavSections;
    const dashboardHref = isAdmin ? adminDashboard() : cashierDashboard();

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader className="border-b border-sidebar-border/60 p-3 group-data-[collapsible=icon]:p-2! md:p-4">
                <Link
                    href={dashboardHref}
                    prefetch
                    aria-label="Vinz-ITech dashboard"
                    className="flex flex-col items-center gap-3 rounded-xl outline-none group-data-[collapsible=icon]:gap-0 focus-visible:ring-2 focus-visible:ring-[#0B4EA2]/40"
                >
                    <AppLogo />
                </Link>
            </SidebarHeader>

            <SidebarContent className="[scrollbar-width:none] gap-0 px-1 py-2 [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                {navSections.map((section) => (
                    <NavMain
                        key={section.label}
                        label={section.label}
                        items={section.items}
                    />
                ))}
            </SidebarContent>

            <SidebarFooter className="border-t border-sidebar-border/60 p-2.5">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            asChild
                            tooltip="Storefront"
                            className="h-10 rounded-lg text-slate-600 transition-colors duration-200 hover:bg-white/80 hover:text-[#0B1220] lg:h-8 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white"
                        >
                            <Link href={home()} prefetch>
                                <Store className="size-4" />
                                <span>Storefront</span>
                                <ArrowUpRight className="ml-auto size-3.5 opacity-60 group-data-[collapsible=icon]:hidden" />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>

                <NavUser />
            </SidebarFooter>

            <SidebarRail />
        </Sidebar>
    );
}
