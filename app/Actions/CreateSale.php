<?php

namespace App\Actions;

use App\Exceptions\OutOfStockException;
use App\Models\Customer;
use App\Models\Payment;
use App\Models\Product;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\StockMovement;
use App\Models\StoreSetting;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class CreateSale
{
    public function __construct(
        public GenerateDocumentNumber $sequences,
        public StockLedger $stockLedger,
    ) {}

    /**
     * Create a completed sale from the cashier's cart.
     *
     * @param  array<string, mixed>  $data
     */
    public function handle(array $data, User $cashier): Sale
    {
        $store = StoreSetting::query()->first([
            'tax_rate',
            'prices_include_tax',
            'invoice_prefix',
        ]);

        $taxRate = $store ? (float) $store->tax_rate : 0;
        $prefix = $store?->invoice_prefix ?: 'INV';
        $pricesIncludeTax = $store ? (bool) $store->prices_include_tax : true;
        $items = $this->normalizeItems($data['items'] ?? []);
        $customerData = $this->normalizeCustomer($data['customer'] ?? []);
        $discountTotal = (float) ($data['discount_total'] ?? 0);
        $paymentMethod = (string) ($data['payment_method'] ?? 'cash');
        $referenceNumber = $data['reference_number'] ?? null;

        return DB::transaction(function () use (
            $items,
            $customerData,
            $discountTotal,
            $paymentMethod,
            $referenceNumber,
            $cashier,
            $taxRate,
            $prefix,
            $pricesIncludeTax,
        ): Sale {
            $products = Product::query()
                ->whereIn('id', array_column($items, 'product_id'))
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $lines = [];
            $subtotal = 0;

            foreach ($items as $item) {
                $product = $products->get($item['product_id']);

                if (! $product) {
                    throw new OutOfStockException('A product in the cart is no longer available.');
                }

                $onHand = (int) StockMovement::query()
                    ->where('product_id', $product->id)
                    ->sum('quantity');

                if ($onHand <= 0) {
                    throw new OutOfStockException("No items left for {$product->name}.");
                }

                if ($item['quantity'] > $onHand) {
                    throw new OutOfStockException("No items left for {$product->name}.");
                }

                $remaining = $item['quantity'];
                $tiers = [];

                foreach ($this->stockLedger->priceTiers((int) $product->id) as $tier) {
                    if ($remaining <= 0) {
                        break;
                    }

                    $take = min($remaining, $tier['remaining']);

                    if ($take <= 0) {
                        continue;
                    }

                    $tiers[] = [
                        'quantity' => $take,
                        'unit_price' => $tier['unit_price'],
                        'line_total' => round($tier['unit_price'] * $take, 2),
                    ];

                    $remaining -= $take;
                }

                if ($remaining > 0) {
                    throw new OutOfStockException("No items left for {$product->name}.");
                }

                $lineTotal = round(array_sum(array_column($tiers, 'line_total')), 2);

                $subtotal += $lineTotal;
                $lines[] = [
                    'product' => $product,
                    'tiers' => $tiers,
                ];
            }

            $subtotal = round($subtotal, 2);
            $discount = round(min($discountTotal, $subtotal), 2);
            $total = round(max($subtotal - $discount, 0), 2);
            $tax = 0;

            if ($pricesIncludeTax && $taxRate > 0) {
                $tax = round($total * ($taxRate / 100), 2);
                $total = round($total + $tax, 2);
            }

            $customer = $customerData !== [] ? Customer::create($customerData) : null;

            $invoiceDate = now()->format('Ymd');
            $invoiceNumber = sprintf(
                '%s-%s-%04d',
                $prefix,
                $invoiceDate,
                $this->sequences->nextNumber('INV', $invoiceDate),
            );

            $sale = Sale::create([
                'invoice_number' => $invoiceNumber,
                'cashier_id' => $cashier->id,
                'customer_id' => $customer?->id,
                'status' => 'completed',
                'subtotal' => $subtotal,
                'discount_total' => $discount,
                'tax_total' => $tax,
                'total' => $total,
                'sold_at' => now(),
            ]);

            foreach ($lines as $line) {
                $product = $line['product'];

                foreach ($line['tiers'] as $tier) {
                    $saleItem = SaleItem::create([
                        'sale_id' => $sale->id,
                        'product_id' => $product->id,
                        'product_name' => $product->name,
                        'sku' => $product->sku,
                        'quantity' => $tier['quantity'],
                        'unit_price' => $tier['unit_price'],
                        'discount_amount' => 0,
                        'line_total' => $tier['line_total'],
                    ]);

                    $this->stockLedger->consume(
                        $product,
                        $tier['quantity'],
                        $saleItem,
                        $cashier,
                        "Sold via {$invoiceNumber}",
                    );
                }
            }

            Payment::create([
                'sale_id' => $sale->id,
                'method' => $paymentMethod,
                'amount' => $total,
                'reference_number' => is_string($referenceNumber) ? $referenceNumber : null,
            ]);

            return $sale->load(['items', 'customer', 'cashier']);
        });
    }

    /**
     * Normalize validated cart lines into integers.
     *
     * @return array<int, array{product_id: int, quantity: int}>
     */
    private function normalizeItems(mixed $items): array
    {
        if (! is_array($items)) {
            return [];
        }

        $normalized = [];

        foreach ($items as $item) {
            if (! is_array($item)) {
                continue;
            }

            $normalized[] = [
                'product_id' => (int) ($item['product_id'] ?? 0),
                'quantity' => (int) ($item['quantity'] ?? 0),
            ];
        }

        return $normalized;
    }

    /**
     * Normalize optional walk-in customer fields.
     *
     * @return array<string, string>
     */
    private function normalizeCustomer(mixed $customer): array
    {
        if (! is_array($customer)) {
            return [];
        }

        $fields = [];

        foreach (['first_name', 'last_name', 'tin'] as $field) {
            $value = $customer[$field] ?? null;

            if (is_string($value) && $value !== '') {
                $fields[$field] = $value;
            }
        }

        return $fields;
    }
}
