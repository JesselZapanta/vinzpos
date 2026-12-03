import { Head, Link } from '@inertiajs/react';
import { Package, ShoppingCart, Truck } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { formatMoney } from '@/lib/format-money';
import { dashboard } from '@/routes/admin';
import { pos } from '@/routes/cashier';
import type { DashboardData } from '@/types/types';

export default function Dashboard({
    summary,
    lowStock,
    recentSales,
    recentMovements,
}: DashboardData) {
    const cards = [
        {
            label: "Today's net sales",
            value: `₱${formatMoney(Number(summary.net))}`,
        },
        { label: 'Transactions', value: summary.transactions },
        {
            label: 'Refunds today',
            value: `₱${formatMoney(Number(summary.refunds))}`,
        },
        { label: 'Low stock items', value: lowStock.length },
    ];

    return (
        <>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
                    <Button asChild>
                        <Link href={pos()}>
                            <ShoppingCart className="mr-2 h-4 w-4" />
                            New Sale
                        </Link>
                    </Button>
                    <Button asChild variant="secondary">
                        <Link href="/admin/products">
                            <Package className="mr-2 h-4 w-4" />
                            Add Product
                        </Link>
                    </Button>
                    <Button asChild variant="secondary">
                        <Link href="/admin/purchase-orders">
                            <Truck className="mr-2 h-4 w-4" />
                            Receive Stock
                        </Link>
                    </Button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {cards.map((card) => (
                        <div
                            key={card.label}
                            className="rounded-xl border border-sidebar-border/70 p-4 dark:border-sidebar-border"
                        >
                            <p className="text-sm text-muted-foreground">
                                {card.label}
                            </p>
                            <p className="mt-2 text-xl font-semibold tabular-nums">
                                {card.value}
                            </p>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    <div className="rounded-xl border border-sidebar-border/70 p-4 dark:border-sidebar-border">
                        <h2 className="mb-3 text-sm font-semibold">
                            Low Stock
                        </h2>
                        {lowStock.length > 0 ? (
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Product</TableHead>
                                            <TableHead>On Hand</TableHead>
                                            <TableHead>Reorder</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {lowStock.map((item) => (
                                            <TableRow key={item.id}>
                                                <TableCell>
                                                    {item.product}
                                                    <span className="block text-xs text-muted-foreground">
                                                        {item.sku}
                                                    </span>
                                                </TableCell>
                                                <TableCell>
                                                    {item.on_hand}
                                                </TableCell>
                                                <TableCell>
                                                    {item.reorder_level}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        ) : (
                            <p className="py-6 text-center text-sm text-muted-foreground">
                                No low-stock products.
                            </p>
                        )}
                    </div>

                    <div className="rounded-xl border border-sidebar-border/70 p-4 dark:border-sidebar-border">
                        <h2 className="mb-3 text-sm font-semibold">
                            Recent Sales
                        </h2>
                        {recentSales.length > 0 ? (
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Invoice</TableHead>
                                            <TableHead>Customer</TableHead>
                                            <TableHead>Total</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {recentSales.map((sale) => (
                                            <TableRow key={sale.id}>
                                                <TableCell className="font-medium">
                                                    {sale.invoice_number}
                                                </TableCell>
                                                <TableCell>
                                                    {sale.customer}
                                                </TableCell>
                                                <TableCell className="tabular-nums">
                                                    ₱
                                                    {formatMoney(
                                                        Number(sale.total),
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        ) : (
                            <p className="py-6 text-center text-sm text-muted-foreground">
                                No recent sales.
                            </p>
                        )}
                    </div>
                </div>

                <div className="rounded-xl border border-sidebar-border/70 p-4 dark:border-sidebar-border">
                    <h2 className="mb-3 text-sm font-semibold">
                        Recent Stock Movements
                    </h2>
                    {recentMovements.length > 0 ? (
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Product</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Qty</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {recentMovements.map((movement) => (
                                        <TableRow key={movement.id}>
                                            <TableCell>
                                                {movement.occurred_at}
                                            </TableCell>
                                            <TableCell>
                                                {movement.product}
                                            </TableCell>
                                            <TableCell>
                                                {movement.type}
                                            </TableCell>
                                            <TableCell className="tabular-nums">
                                                {movement.quantity}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    ) : (
                        <p className="py-6 text-center text-sm text-muted-foreground">
                            No recent stock movements.
                        </p>
                    )}
                </div>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
