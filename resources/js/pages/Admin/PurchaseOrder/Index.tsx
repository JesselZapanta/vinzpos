import { Head } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import InputError from '@/components/input-error';
import { Spinner } from '@/components/ui/spinner';
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal } from 'lucide-react';
import { formatMoney } from '@/lib/format-money';

import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { SearchableSelect } from '@/components/searchable-select';
import { Plus, Trash2 } from 'lucide-react';
import type {
    Product,
    PurchaseOrder,
    PurchaseOrderItem,
    Supplier,
} from '@/types/types';

type FormItem = {
    product_id: string;
    quantity: string;
    unit_cost: string;
};

const emptyForm = {
    supplier_id: '',
    notes: '',
};

const emptyItem: FormItem = {
    product_id: '',
    quantity: '1',
    unit_cost: '0',
};

const statusVariant = {
    draft: 'secondary',
    ordered: 'default',
    received: 'default',
    cancelled: 'destructive',
} as const;

export default function Index() {
    const [orders, setOrders] = useState<PurchaseOrder[]>([]);
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);

    const [open, setOpen] = useState(false);
    const [viewOpen, setViewOpen] = useState(false);
    const [viewing, setViewing] = useState<PurchaseOrder | null>(null);
    const [editing, setEditing] = useState<PurchaseOrder | null>(null);
    const [form, setForm] = useState(emptyForm);
    const [items, setItems] = useState<FormItem[]>([{ ...emptyItem }]);
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [saving, setSaving] = useState(false);
    const [busyId, setBusyId] = useState<number | null>(null);

    const [receiveOpen, setReceiveOpen] = useState(false);
    const [receivingOrder, setReceivingOrder] = useState<PurchaseOrder | null>(
        null,
    );
    const [receivePrices, setReceivePrices] = useState<Record<number, string>>(
        {},
    );
    const [receiveErrors, setReceiveErrors] = useState<
        Record<string, string[]>
    >({});
    const [receiving, setReceiving] = useState(false);

    const getData = async (pageNumber = 1, term = search) => {
        setLoading(true);

        try {
            const res = await axios.get('/admin/purchase-orders/getdata', {
                params: { page: pageNumber, search: term || undefined },
            });
            setOrders(res.data.orders.data);
            setPage(res.data.orders.current_page);
            setLastPage(res.data.orders.last_page);
            setTotal(res.data.orders.total);
            setSuppliers(res.data.suppliers);
            setProducts(res.data.products);
        } catch (error) {
            console.error('Error fetching purchase orders:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timeout = setTimeout(() => getData(1, search), 300);

        return () => clearTimeout(timeout);
    }, [search]);

    const openCreate = () => {
        setEditing(null);
        setForm(emptyForm);
        setItems([{ ...emptyItem }]);
        setErrors({});
        setOpen(true);
    };

    const openEdit = async (order: PurchaseOrder) => {
        try {
            const res = await axios.get(
                `/admin/purchase-orders/${order.id}/show`,
            );
            const full = res.data.order as PurchaseOrder;
            setEditing(full);
            setForm({
                supplier_id: String(full.supplier_id),
                notes: full.notes ?? '',
            });
            setItems(
                full.items.map((item) => ({
                    product_id: String(item.product_id),
                    quantity: String(item.quantity),
                    unit_cost: String(item.unit_cost),
                })),
            );
            setErrors({});
            setOpen(true);
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ??
                    'Failed to load purchase order.',
            );
        }
    };

    const viewOrder = async (order: PurchaseOrder) => {
        try {
            const res = await axios.get(
                `/admin/purchase-orders/${order.id}/show`,
            );
            setViewing(res.data.order as PurchaseOrder);
            setViewOpen(true);
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ??
                    'Failed to load purchase order.',
            );
        }
    };

    const updateItem = (
        index: number,
        field: keyof FormItem,
        value: string,
    ) => {
        setItems((current) =>
            current.map((item, i) =>
                i === index ? { ...item, [field]: value } : item,
            ),
        );
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setErrors({});
        setSaving(true);

        try {
            const payload = {
                supplier_id: form.supplier_id,
                notes: form.notes,
                items: items.map((item) => ({
                    product_id: item.product_id,
                    quantity: Number(item.quantity),
                    unit_cost: Number(item.unit_cost),
                })),
            };

            let res;

            if (editing) {
                res = await axios.put(
                    `/admin/purchase-orders/${editing.id}`,
                    payload,
                );
            } else {
                res = await axios.post('/admin/purchase-orders', payload);
            }

            toast.success(res.data.message);
            setOpen(false);

            if (editing) {
                await getData(page, search);
            } else {
                await getData(1, search);
            }
        } catch (error: any) {
            setErrors(error.response?.data?.errors ?? {});
        } finally {
            setSaving(false);
        }
    };

    const runAction = async (
        order: PurchaseOrder,
        action: 'order' | 'receive' | 'cancel' | 'delete',
    ) => {
        setBusyId(order.id);

        try {
            let res;

            if (action === 'delete') {
                res = await axios.delete(`/admin/purchase-orders/${order.id}`);
            } else {
                res = await axios.post(
                    `/admin/purchase-orders/${order.id}/${action}`,
                );
            }

            toast.success(res.data.message);
            await getData(page, search);
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ??
                    `Failed to ${action} purchase order.`,
            );
        } finally {
            setBusyId(null);
        }
    };

    const openReceive = async (order: PurchaseOrder) => {
        setBusyId(order.id);

        try {
            const res = await axios.get(
                `/admin/purchase-orders/${order.id}/show`,
            );
            const full = res.data.order as PurchaseOrder;
            const prices: Record<number, string> = {};

            for (const item of full.items) {
                prices[item.id] = String(item.product?.selling_price ?? '');
            }

            setReceivingOrder(full);
            setReceivePrices(prices);
            setReceiveErrors({});
            setReceiveOpen(true);
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ??
                    'Failed to load purchase order.',
            );
        } finally {
            setBusyId(null);
        }
    };

    const confirmReceive = async () => {
        if (!receivingOrder) {
            return;
        }

        const payloadItems = receivingOrder.items.map((item) => ({
            purchase_order_item_id: item.id,
            selling_price: Number(receivePrices[item.id] ?? ''),
        }));

        const hasInvalidPrice = payloadItems.some(
            (item) =>
                !Number.isFinite(item.selling_price) || item.selling_price < 0,
        );

        if (hasInvalidPrice) {
            toast.error('Enter a selling price for every item.');
            return;
        }

        setReceiveErrors({});
        setReceiving(true);

        try {
            const res = await axios.post(
                `/admin/purchase-orders/${receivingOrder.id}/receive`,
                { items: payloadItems },
            );

            toast.success(res.data.message);
            setReceiveOpen(false);
            await getData(page, search);
        } catch (error: any) {
            setReceiveErrors(error.response?.data?.errors ?? {});
            toast.error(
                error.response?.data?.message ??
                    'Failed to receive purchase order.',
            );
        } finally {
            setReceiving(false);
        }
    };

    const supplierName = (id: number) =>
        suppliers.find((supplier) => supplier.id === id)?.name ?? 'N/A';

    const grandTotal = items.reduce(
        (sum, item) =>
            sum + Number(item.quantity || 0) * Number(item.unit_cost || 0),
        0,
    );

    return (
        <>
            <Head title="Purchase Orders">
                <meta name="robots" content="noindex, nofollow" />
            </Head>
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between gap-4 rounded-md border border-sidebar-border/70 p-4 dark:border-sidebar-border">
                    <Input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search PO number or supplier..."
                        className="max-w-xs"
                        aria-label="Search purchase orders"
                    />
                    <Button variant="default" onClick={openCreate}>
                        Add New
                    </Button>
                </div>

                <div className="rounded-md border border-sidebar-border/70 p-4 dark:border-sidebar-border">
                    <Table>
                        <TableCaption>List of Purchase Orders</TableCaption>
                        <TableHeader>
                            <TableRow>
                                <TableHead>PO Number</TableHead>
                                <TableHead>Supplier</TableHead>
                                <TableHead>Items</TableHead>
                                <TableHead>Total</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead className="text-right">
                                    Actions
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={7}
                                        className="text-center"
                                    >
                                        <div className="flex justify-center">
                                            <Spinner />
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : orders.length > 0 ? (
                                orders.map((order) => (
                                    <TableRow key={order.id}>
                                        <TableCell className="font-medium">
                                            {order.po_number}
                                        </TableCell>
                                        <TableCell>
                                            {supplierName(order.supplier_id)}
                                        </TableCell>
                                        <TableCell>
                                            {order.items.length}
                                        </TableCell>
                                        <TableCell>
                                            ₱{formatMoney(order.total)}
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant={
                                                    statusVariant[order.status]
                                                }
                                            >
                                                {order.status
                                                    .charAt(0)
                                                    .toUpperCase() +
                                                    order.status.slice(1)}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            {new Date(
                                                order.created_at,
                                            ).toLocaleDateString()}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-9 w-9"
                                                        aria-label={`Actions for ${order.po_number}`}
                                                    >
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem
                                                        onSelect={() =>
                                                            viewOrder(order)
                                                        }
                                                    >
                                                        View
                                                    </DropdownMenuItem>

                                                    {order.status ===
                                                        'draft' && (
                                                        <DropdownMenuItem
                                                            onSelect={() =>
                                                                openEdit(order)
                                                            }
                                                        >
                                                            Edit
                                                        </DropdownMenuItem>
                                                    )}

                                                    {order.status ===
                                                        'draft' && (
                                                        <DropdownMenuItem
                                                            disabled={
                                                                busyId ===
                                                                order.id
                                                            }
                                                            onSelect={() =>
                                                                runAction(
                                                                    order,
                                                                    'order',
                                                                )
                                                            }
                                                        >
                                                            Mark as Ordered
                                                        </DropdownMenuItem>
                                                    )}

                                                    {(order.status ===
                                                        'ordered' ||
                                                        order.status ===
                                                            'draft') && (
                                                        <DropdownMenuItem
                                                            disabled={
                                                                busyId ===
                                                                order.id
                                                            }
                                                            onSelect={() =>
                                                                openReceive(
                                                                    order,
                                                                )
                                                            }
                                                        >
                                                            Receive Stock
                                                        </DropdownMenuItem>
                                                    )}

                                                    {order.status !==
                                                        'received' &&
                                                        order.status !==
                                                            'cancelled' && (
                                                            <>
                                                                <DropdownMenuSeparator />
                                                                <DropdownMenuItem
                                                                    disabled={
                                                                        busyId ===
                                                                        order.id
                                                                    }
                                                                    onSelect={() =>
                                                                        runAction(
                                                                            order,
                                                                            'cancel',
                                                                        )
                                                                    }
                                                                >
                                                                    Cancel PO
                                                                </DropdownMenuItem>
                                                                <DropdownMenuItem
                                                                    className="text-destructive focus:text-destructive"
                                                                    disabled={
                                                                        busyId ===
                                                                        order.id
                                                                    }
                                                                    onSelect={() =>
                                                                        runAction(
                                                                            order,
                                                                            'delete',
                                                                        )
                                                                    }
                                                                >
                                                                    Delete
                                                                </DropdownMenuItem>
                                                            </>
                                                        )}
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell
                                        colSpan={7}
                                        className="text-center"
                                    >
                                        No Purchase Orders Found
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>

                    <div className="mt-4 flex items-center justify-between">
                        <p className="text-sm text-muted-foreground">
                            Page {page} of {lastPage} · {total} purchase orders
                        </p>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                disabled={page <= 1 || loading}
                                onClick={() => getData(page - 1, search)}
                            >
                                Previous
                            </Button>
                            <Button
                                variant="outline"
                                disabled={page >= lastPage || loading}
                                onClick={() => getData(page + 1, search)}
                            >
                                Next
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="max-h-[90vh] [scrollbar-width:none] overflow-y-auto [-ms-overflow-style:none] sm:max-w-3xl [&::-webkit-scrollbar]:hidden">
                    <DialogHeader>
                        <DialogTitle>
                            {editing
                                ? `Edit ${editing.po_number}`
                                : 'New Purchase Order'}
                        </DialogTitle>
                        <DialogDescription>
                            {editing
                                ? 'Update the supplier and line items below.'
                                : 'Select a supplier and add the products to order.'}
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
                            <div className="space-y-2 sm:col-span-2">
                                <Label htmlFor="supplier_id">Supplier</Label>
                                <SearchableSelect
                                    id="supplier_id"
                                    value={form.supplier_id}
                                    onValueChange={(value) =>
                                        setForm({ ...form, supplier_id: value })
                                    }
                                    options={suppliers.map((supplier) => ({
                                        value: String(supplier.id),
                                        label: supplier.name,
                                    }))}
                                    placeholder="Select a supplier"
                                    searchPlaceholder="Search suppliers..."
                                    emptyText="No suppliers found."
                                />
                                <InputError message={errors.supplier_id?.[0]} />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label>Items</Label>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                        setItems([...items, { ...emptyItem }])
                                    }
                                >
                                    <Plus className="mr-1 h-4 w-4" /> Add Item
                                </Button>
                            </div>

                            <div className="space-y-3">
                                {items.map((item, index) => (
                                    <div
                                        key={index}
                                        className="grid grid-cols-1 items-start gap-2 rounded-md border p-3 sm:grid-cols-[1fr_90px_110px_auto]"
                                    >
                                        <div className="space-y-1">
                                            <div className="flex h-5 items-center">
                                                <Label>Product</Label>
                                            </div>
                                            <SearchableSelect
                                                value={item.product_id}
                                                onValueChange={(value) =>
                                                    updateItem(
                                                        index,
                                                        'product_id',
                                                        value,
                                                    )
                                                }
                                                options={products.map(
                                                    (product) => ({
                                                        value: String(
                                                            product.id,
                                                        ),
                                                        label: `${product.name} (${product.sku})`,
                                                    }),
                                                )}
                                                placeholder="Select product"
                                                searchPlaceholder="Search products..."
                                                emptyText="No products found."
                                            />
                                            <InputError
                                                message={
                                                    errors[
                                                        `items.${index}.product_id`
                                                    ]?.[0]
                                                }
                                            />
                                        </div>

                                        <div className="space-y-1">
                                            <div className="flex h-5 items-center">
                                                <Label>Qty</Label>
                                            </div>
                                            <Input
                                                type="number"
                                                min="1"
                                                value={item.quantity}
                                                onChange={(e) =>
                                                    updateItem(
                                                        index,
                                                        'quantity',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Qty"
                                            />
                                            <InputError
                                                message={
                                                    errors[
                                                        `items.${index}.quantity`
                                                    ]?.[0]
                                                }
                                            />
                                        </div>

                                        <div className="space-y-1">
                                            <div className="flex h-5 items-center">
                                                <Label>Unit Cost</Label>
                                            </div>
                                            <Input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                value={item.unit_cost}
                                                onChange={(e) =>
                                                    updateItem(
                                                        index,
                                                        'unit_cost',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="0.00"
                                            />
                                            <InputError
                                                message={
                                                    errors[
                                                        `items.${index}.unit_cost`
                                                    ]?.[0]
                                                }
                                            />
                                        </div>

                                        <div className="space-y-1">
                                            <div className="h-5" />
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                className="h-9 w-9"
                                                disabled={items.length === 1}
                                                onClick={() =>
                                                    setItems(
                                                        items.filter(
                                                            (_, i) =>
                                                                i !== index,
                                                        ),
                                                    )
                                                }
                                                aria-label={`Remove item ${index + 1}`}
                                            >
                                                <Trash2 className="h-4 w-4 text-destructive" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <InputError message={errors.items?.[0]} />
                        </div>

                        <div className="flex justify-end text-sm font-medium">
                            Total: ₱{formatMoney(grandTotal)}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="notes">Notes</Label>
                            <Textarea
                                id="notes"
                                rows={2}
                                value={form.notes}
                                onChange={(e) =>
                                    setForm({ ...form, notes: e.target.value })
                                }
                                placeholder="Optional notes"
                            />
                            <InputError message={errors.notes?.[0]} />
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => setOpen(false)}
                                disabled={saving}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={saving}>
                                {editing
                                    ? 'Update Purchase Order'
                                    : 'Create Purchase Order'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={viewOpen} onOpenChange={setViewOpen}>
                <DialogContent className="max-h-[90vh] [scrollbar-width:none] overflow-y-auto [-ms-overflow-style:none] sm:max-w-3xl [&::-webkit-scrollbar]:hidden">
                    <DialogHeader>
                        <DialogTitle>{viewing?.po_number}</DialogTitle>
                        <DialogDescription>
                            {viewing ? supplierName(viewing.supplier_id) : ''}
                        </DialogDescription>
                    </DialogHeader>

                    {viewing && (
                        <div className="space-y-4">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Product</TableHead>
                                        <TableHead>SKU</TableHead>
                                        <TableHead>Qty</TableHead>
                                        <TableHead>Unit Cost</TableHead>
                                        <TableHead className="text-right">
                                            Line Total
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {viewing.items.map(
                                        (item: PurchaseOrderItem) => (
                                            <TableRow key={item.id}>
                                                <TableCell>
                                                    {item.product?.name ??
                                                        'N/A'}
                                                </TableCell>
                                                <TableCell>
                                                    {item.product?.sku ?? 'N/A'}
                                                </TableCell>
                                                <TableCell>
                                                    {item.quantity}
                                                </TableCell>
                                                <TableCell>
                                                    ₱
                                                    {formatMoney(
                                                        item.unit_cost,
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    ₱
                                                    {formatMoney(
                                                        item.quantity *
                                                            Number(
                                                                item.unit_cost,
                                                            ),
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        ),
                                    )}
                                </TableBody>
                            </Table>

                            <div className="flex justify-end text-sm font-medium">
                                Total: ₱{formatMoney(viewing.total)}
                            </div>

                            {viewing.notes && (
                                <div className="space-y-1">
                                    <Label>Notes</Label>
                                    <p className="text-sm text-muted-foreground">
                                        {viewing.notes}
                                    </p>
                                </div>
                            )}

                            {viewing.status !== 'received' &&
                                viewing.status !== 'cancelled' && (
                                    <DialogFooter>
                                        <Button
                                            variant="outline"
                                            disabled={busyId === viewing.id}
                                            onClick={() =>
                                                runAction(viewing, 'cancel')
                                            }
                                        >
                                            Cancel PO
                                        </Button>
                                        <Button
                                            disabled={busyId === viewing.id}
                                            onClick={() => openReceive(viewing)}
                                        >
                                            Receive Stock
                                        </Button>
                                    </DialogFooter>
                                )}
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            <Dialog open={receiveOpen} onOpenChange={setReceiveOpen}>
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
                    <DialogHeader>
                        <DialogTitle>Receive Stock</DialogTitle>
                        <DialogDescription>
                            Confirm the selling price for each item before
                            receiving. The received batches will use these
                            prices.
                        </DialogDescription>
                    </DialogHeader>

                    {receivingOrder && (
                        <div className="space-y-4">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Product</TableHead>
                                        <TableHead>Qty</TableHead>
                                        <TableHead>Unit Cost</TableHead>
                                        <TableHead>Selling Price</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {receivingOrder.items.map(
                                        (item: PurchaseOrderItem) => (
                                            <TableRow key={item.id}>
                                                <TableCell>
                                                    {item.product?.name ??
                                                        'N/A'}
                                                    <span className="block text-xs text-muted-foreground">
                                                        {item.product?.sku ??
                                                            'N/A'}
                                                    </span>
                                                </TableCell>
                                                <TableCell>
                                                    {item.quantity}
                                                </TableCell>
                                                <TableCell>
                                                    ₱
                                                    {formatMoney(
                                                        item.unit_cost,
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <Input
                                                        type="number"
                                                        step="0.01"
                                                        min="0"
                                                        value={
                                                            receivePrices[
                                                                item.id
                                                            ] ?? ''
                                                        }
                                                        onChange={(e) =>
                                                            setReceivePrices(
                                                                (current) => ({
                                                                    ...current,
                                                                    [item.id]:
                                                                        e.target
                                                                            .value,
                                                                }),
                                                            )
                                                        }
                                                        aria-label={`Selling price for ${item.product?.name ?? 'item'}`}
                                                    />
                                                </TableCell>
                                            </TableRow>
                                        ),
                                    )}
                                </TableBody>
                            </Table>

                            <InputError
                                message={
                                    receiveErrors.items?.[0] ??
                                    receiveErrors['items.0.selling_price']?.[0]
                                }
                            />

                            <DialogFooter>
                                <Button
                                    variant="secondary"
                                    onClick={() => setReceiveOpen(false)}
                                    disabled={receiving}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    onClick={confirmReceive}
                                    disabled={
                                        receiving ||
                                        receivingOrder.items.some(
                                            (item) =>
                                                receivePrices[item.id] ===
                                                    undefined ||
                                                receivePrices[item.id] === '',
                                        )
                                    }
                                >
                                    Receive Stock
                                </Button>
                            </DialogFooter>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}

Index.layout = {
    breadcrumbs: [
        {
            title: 'List of Purchase Orders',
            href: '/admin/purchase-orders',
        },
    ],
};
