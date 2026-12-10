import { Head, router } from '@inertiajs/react';
import { store as storeSale } from '@/actions/App/Http/Controllers/Cashier/PosController';
import axios from 'axios';
import { ChevronLeft, ChevronRight, Search, ShoppingCart } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { pos } from '@/routes/cashier';
import type { Product } from '@/types/types';

import CurrentSale from './CurrentSale';
import ProductCard from './ProductCard';
import ReceiptDialog from './ReceiptDialog';
import {
    cartLinePricing,
    type CartItem,
    type Paginated,
    type ReceiptData,
    type StoreInfo,
} from './types';

type PosProps = {
    products: Paginated<Product>;
    search: string;
    store: StoreInfo | null;
};

export default function Pos({
    products,
    search: initialSearch,
    store,
}: PosProps) {
    const [search, setSearch] = useState(initialSearch);
    const [cart, setCart] = useState<CartItem[]>([]);
    const [discount, setDiscount] = useState('0');
    const [customerFirstName, setCustomerFirstName] = useState('');
    const [customerLastName, setCustomerLastName] = useState('');
    const [customerTin, setCustomerTin] = useState('');
    const [receipt, setReceipt] = useState<ReceiptData | null>(null);
    const [receivedAmount, setReceivedAmount] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [printReceipt, setPrintReceipt] = useState(false);
    const [showAllProducts, setShowAllProducts] = useState(false);
    const [quantityDrafts, setQuantityDrafts] = useState<
        Record<number, string>
    >({});
    const cartRef = useRef<CartItem[]>(cart);

    useEffect(() => {
        cartRef.current = cart;
    }, [cart]);

    const changeQuantityDraft = (productId: number, value: string) => {
        setQuantityDrafts((current) => ({ ...current, [productId]: value }));
    };

    const clearQuantityDraft = (productId: number) => {
        setQuantityDrafts((current) => {
            if (!(productId in current)) {
                return current;
            }

            const next = { ...current };
            delete next[productId];

            return next;
        });
    };

    const commitQuantity = (productId: number, value: string) => {
        const item = cartRef.current.find(
            (entry) => entry.product.id === productId,
        );

        if (!item) {
            clearQuantityDraft(productId);
            return;
        }

        const quantity = Number(value);

        if (!Number.isInteger(quantity) || quantity < 1) {
            toast.error('Quantity must be a whole number of at least 1.');
            clearQuantityDraft(productId);
            return;
        }

        const onHand = item.product.on_hand ?? 0;

        if (quantity > onHand) {
            toast.error(`No items left for ${item.product.name}.`);
            clearQuantityDraft(productId);
            return;
        }

        const next = cartRef.current.map((entry) => {
            if (entry.product.id !== productId) {
                return entry;
            }

            return { ...entry, quantity };
        });

        cartRef.current = next;
        setCart(next);
        clearQuantityDraft(productId);
    };

    const isSearching = search.trim() !== '';
    let viewMoreLabel = 'View more';

    if (showAllProducts) {
        viewMoreLabel = 'View less';
    }

    useEffect(() => {
        if (search === initialSearch) {
            return;
        }

        const timer = setTimeout(() => {
            router.get(
                pos.url({ query: { search } }),
                {},
                {
                    preserveState: true,
                    preserveScroll: true,
                    replace: true,
                },
            );
        }, 300);

        return () => clearTimeout(timer);
    }, [search, initialSearch]);

    useEffect(() => {
        if (!printReceipt || !receipt) {
            return;
        }

        window.print();
        setPrintReceipt(false);
        setReceipt(null);
    }, [printReceipt, receipt]);

    const goToPage = (page: number) => {
        router.get(
            pos.url({ query: { search, page } }),
            {},
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    const addToCart = (product: Product) => {
        const onHand = product.on_hand ?? 0;

        if (onHand <= 0) {
            toast.error(`No items left for ${product.name}.`);
            return;
        }

        const current = cartRef.current;
        const existing = current.find((item) => item.product.id === product.id);

        if ((existing?.quantity ?? 0) + 1 > onHand) {
            toast.error(`No items left for ${product.name}.`);
            return;
        }

        let next: CartItem[];

        if (existing) {
            next = current.map((item) => {
                if (item.product.id !== product.id) {
                    return item;
                }

                return { ...item, quantity: item.quantity + 1 };
            });
            toast.success(`${product.name} quantity increased.`);
        } else {
            next = [...current, { product, quantity: 1 }];
            toast.success(`${product.name} added to sale.`);
        }

        cartRef.current = next;
        setCart(next);
        clearQuantityDraft(product.id);
    };

    const updateQuantity = (productId: number, delta: number) => {
        const current = cartRef.current;
        const item = current.find((entry) => entry.product.id === productId);

        if (!item) {
            return;
        }

        if (delta > 0) {
            const onHand = item.product.on_hand ?? 0;

            if (item.quantity + delta > onHand) {
                toast.error(`No items left for ${item.product.name}.`);
                return;
            }
        }

        const next = current
            .map((entry) => {
                if (entry.product.id !== productId) {
                    return entry;
                }

                return { ...entry, quantity: entry.quantity + delta };
            })
            .filter((entry) => entry.quantity > 0);

        cartRef.current = next;
        setCart(next);
        clearQuantityDraft(productId);

        if (delta > 0) {
            toast.success(`${item.product.name} quantity increased.`);
        }
    };

    const removeItem = (productId: number) => {
        const current = cartRef.current;
        const item = current.find((entry) => entry.product.id === productId);
        let itemName = 'Item';

        if (item) {
            itemName = item.product.name;
        }

        const next = current.filter((entry) => entry.product.id !== productId);

        cartRef.current = next;
        setCart(next);
        clearQuantityDraft(productId);
        toast.success(`${itemName} removed from sale.`);
    };

    const subtotal = cart.reduce(
        (sum, item) => sum + cartLinePricing(item.product, item.quantity).total,
        0,
    );

    const parsedDiscount = Number(discount);
    let discountValue = 0;

    if (Number.isFinite(parsedDiscount) && parsedDiscount > 0) {
        discountValue = parsedDiscount;
    }

    let total = subtotal - discountValue;

    if (total < 0) {
        total = 0;
    }

    const taxRate = Number(store?.tax_rate ?? 0);
    const pricesIncludeTax = Boolean(store?.prices_include_tax);
    let taxIncluded = 0;

    if (pricesIncludeTax && taxRate > 0) {
        taxIncluded = Math.round(total * (taxRate / 100) * 100) / 100;
        total = Math.round((total + taxIncluded) * 100) / 100;
    }

    let cartLabel = 'No items';

    if (cart.length === 1) {
        cartLabel = '1 item';
    } else if (cart.length > 1) {
        cartLabel = `${cart.length} items`;
    }

    let canCompleteSale = false;

    if (
        receipt &&
        receivedAmount !== '' &&
        Number(receivedAmount) >= receipt.total
    ) {
        canCompleteSale = true;
    }

    const cartQuantities = new Map<number, number>(
        cart.map((item) => [item.product.id, item.quantity]),
    );

    const openReceipt = () => {
        if (cart.length === 0) {
            toast.error('Add at least one item to the cart.');
            return;
        }

        let customerName = 'Walk-in';

        if (customerFirstName || customerLastName) {
            customerName = `${customerFirstName} ${customerLastName}`.trim();
        }

        const now = new Date();
        const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;

        setReceipt({
            number: `INV-${stamp}-${String(Math.floor(Math.random() * 9000) + 1000)}`,
            date: now.toLocaleString(),
            customer: customerName,
            cashier: 'Cashier',
            items: cart.map((item) => ({
                name: item.product.name,
                quantity: item.quantity,
                unitPrice: Number(
                    item.product.price_tiers?.[0]?.unit_price ??
                        item.product.selling_price,
                ),
                lineTotal: cartLinePricing(item.product, item.quantity).total,
            })),
            subtotal,
            discount: discountValue,
            tax: taxIncluded,
            total,
        });
        setReceivedAmount('');
    };

    const completeSale = async () => {
        const received = Number(receivedAmount);

        if (received < total) {
            toast.error('Received amount must be at least the total.');
            return;
        }

        setSubmitting(true);

        try {
            const response = await axios.post(storeSale.url(), {
                items: cart.map((item) => ({
                    product_id: item.product.id,
                    quantity: item.quantity,
                })),
                customer: {
                    first_name: customerFirstName || null,
                    last_name: customerLastName || null,
                    tin: customerTin || null,
                },
                discount_total: discountValue,
                payment_method: 'cash',
            });

            const sale = response.data.sale;
            let customerName = 'Walk-in';

            if (sale.customer?.first_name || sale.customer?.last_name) {
                customerName =
                    `${sale.customer?.first_name ?? ''} ${sale.customer?.last_name ?? ''}`.trim();
            }

            let cashierName = 'Cashier';

            if (sale.cashier?.first_name || sale.cashier?.last_name) {
                cashierName =
                    `${sale.cashier?.first_name ?? ''} ${sale.cashier?.last_name ?? ''}`.trim();
            }

            setReceipt({
                number: sale.invoice_number,
                date: new Date(sale.sold_at).toLocaleString(),
                customer: customerName,
                cashier: cashierName,
                items: sale.items.map((item: any) => ({
                    name: item.product_name,
                    quantity: item.quantity,
                    unitPrice: Number(item.unit_price),
                    lineTotal: Number(item.line_total),
                })),
                subtotal: Number(sale.subtotal),
                discount: Number(sale.discount_total),
                tax: Number(sale.tax_total),
                total: Number(sale.total),
            });
            setPrintReceipt(true);
            cartRef.current = [];
            setCart([]);
            setDiscount('0');
            setCustomerFirstName('');
            setCustomerLastName('');
            setCustomerTin('');
            toast.success(response.data.message ?? 'Sale completed.');
            router.reload({ only: ['products'] });
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ?? 'Failed to complete sale.',
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <>
            <Head title="Point of Sale" />

            <div className="flex flex-col [@media(min-width:1024px)_and_(min-height:700px)_and_(pointer:fine)]:h-[calc(100svh-5rem)] [@media(min-width:1024px)_and_(min-height:700px)_and_(pointer:fine)]:flex-none [@media(min-width:1024px)_and_(min-height:700px)_and_(pointer:fine)]:overflow-hidden [@media(min-width:1024px)_and_(min-height:700px)_and_(pointer:fine)]:group-has-data-[collapsible=icon]/sidebar-wrapper:h-[calc(100svh-4rem)]">
                <div className="grid min-h-0 flex-1 grid-cols-1 items-start lg:grid-cols-[minmax(0,1fr)_380px] xl:grid-cols-[minmax(0,1fr)_420px] [@media(min-width:1024px)_and_(min-height:700px)_and_(pointer:fine)]:items-stretch">
                    <section className="flex min-h-0 min-w-0 flex-col">
                        <div className="flex shrink-0 flex-col gap-2 border-b bg-background px-4 py-3 sm:flex-row sm:items-center sm:px-6">
                            <div className="relative min-w-0 flex-1">
                                <Search
                                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                                    aria-hidden="true"
                                />
                                <Input
                                    type="search"
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                    placeholder="Search name, SKU or barcode"
                                    aria-label="Search products"
                                    className="h-11 rounded-lg pl-9 lg:h-10"
                                />
                            </div>
                            <p className="hidden shrink-0 text-xs text-muted-foreground tabular-nums xl:block">
                                {products.total} products
                            </p>
                        </div>

                        <div className="min-h-0 flex-1 overflow-visible bg-muted/20 px-4 py-4 sm:px-6 [@media(min-width:1024px)_and_(min-height:700px)_and_(pointer:fine)]:overflow-y-auto [@media(min-width:1024px)_and_(min-height:700px)_and_(pointer:fine)]:overscroll-contain">
                            {products.data.length === 0 ? (
                                <Card className="hidden md:block">
                                    <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
                                        <ShoppingCart
                                            className="h-8 w-8 text-muted-foreground"
                                            aria-hidden="true"
                                        />
                                        <p className="text-sm text-muted-foreground">
                                            No products match your search.
                                        </p>
                                    </CardContent>
                                </Card>
                            ) : (
                                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3">
                                    {products.data.map((product, index) => (
                                        <ProductCard
                                            key={product.id}
                                            product={product}
                                            quantityInCart={
                                                cartQuantities.get(
                                                    product.id,
                                                ) ?? 0
                                            }
                                            hiddenOnSmall={
                                                !isSearching &&
                                                !showAllProducts &&
                                                index >= 2
                                            }
                                            onAdd={addToCart}
                                        />
                                    ))}
                                </div>
                            )}

                            {!isSearching && products.data.length > 2 && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() =>
                                        setShowAllProducts(!showAllProducts)
                                    }
                                    className="mt-3 min-h-11 w-full md:hidden"
                                >
                                    {viewMoreLabel}
                                </Button>
                            )}
                        </div>

                        {products.last_page > 1 && (
                            <div className="flex shrink-0 items-center justify-between gap-2 border-t bg-background px-4 py-2 sm:px-6">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    disabled={products.current_page <= 1}
                                    onClick={() =>
                                        goToPage(products.current_page - 1)
                                    }
                                    aria-label="Previous page"
                                    className="min-h-11 sm:min-h-8"
                                >
                                    <ChevronLeft className="h-4 w-4" />
                                    <span className="hidden sm:inline">
                                        Previous
                                    </span>
                                </Button>
                                <span className="text-xs text-muted-foreground tabular-nums">
                                    Page {products.current_page} of{' '}
                                    {products.last_page} · {products.total}{' '}
                                    products
                                </span>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    disabled={
                                        products.current_page >=
                                        products.last_page
                                    }
                                    onClick={() =>
                                        goToPage(products.current_page + 1)
                                    }
                                    aria-label="Next page"
                                    className="min-h-11 sm:min-h-8"
                                >
                                    <span className="hidden sm:inline">
                                        Next
                                    </span>
                                    <ChevronRight className="h-4 w-4" />
                                </Button>
                            </div>
                        )}
                    </section>

                    <CurrentSale
                        cart={cart}
                        cartLabel={cartLabel}
                        customerFirstName={customerFirstName}
                        customerLastName={customerLastName}
                        customerTin={customerTin}
                        discount={discount}
                        subtotal={subtotal}
                        taxRate={taxRate}
                        taxIncluded={taxIncluded}
                        total={total}
                        onFirstNameChange={setCustomerFirstName}
                        onLastNameChange={setCustomerLastName}
                        onTinChange={setCustomerTin}
                        onDiscountChange={setDiscount}
                        quantityDrafts={quantityDrafts}
                        onQuantityDraftChange={changeQuantityDraft}
                        onCommitQuantity={commitQuantity}
                        onQuantityChange={updateQuantity}
                        onRemoveItem={removeItem}
                        onCheckout={openReceipt}
                    />
                </div>
            </div>

            <ReceiptDialog
                receipt={receipt}
                receivedAmount={receivedAmount}
                canCompleteSale={canCompleteSale}
                submitting={submitting}
                cartLabel={cartLabel}
                store={store}
                onReceivedChange={setReceivedAmount}
                onCancel={() => setReceipt(null)}
                onComplete={completeSale}
            />
        </>
    );
}

Pos.layout = {
    breadcrumbs: [
        {
            title: 'Point of Sale',
            href: pos(),
        },
    ],
};
