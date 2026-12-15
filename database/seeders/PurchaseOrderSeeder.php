<?php

namespace Database\Seeders;

use App\Models\PurchaseOrder;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class PurchaseOrderSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $userId = DB::table('users')->where('role_id', 1)->value('id');

        $orders = [
            [
                'po_number' => 'PO-2026-0001',
                'supplier_id' => 1,
                'status' => 'cancelled',
                'notes' => 'Cancelled - supplier out of stock.',
                'ordered_at' => '2026-11-25 09:00:00',
                'items' => [
                    ['name' => 'ASUS Vivobook 15 Laptop', 'quantity' => 2, 'unit_cost' => 27000],
                ],
            ],
            [
                'po_number' => 'PO-2026-0002',
                'supplier_id' => 1,
                'status' => 'received',
                'notes' => 'Stocking laptops and memory.',
                'ordered_at' => '2026-11-26 10:30:00',
                'received_at' => '2026-11-27 14:00:00',
                'items' => [
                    ['name' => 'ASUS Vivobook 15 Laptop', 'quantity' => 5, 'unit_cost' => 27500],
                    ['name' => 'Kingston 8GB DDR4 RAM', 'quantity' => 20, 'unit_cost' => 1350],
                ],
            ],
            [
                'po_number' => 'PO-2026-0003',
                'supplier_id' => 7,
                'status' => 'received',
                'notes' => 'Peripherals restock from Ozamiz.',
                'ordered_at' => '2026-11-28 08:15:00',
                'received_at' => '2026-11-29 11:45:00',
                'items' => [
                    ['name' => 'Logitech USB Keyboard', 'quantity' => 15, 'unit_cost' => 620],
                    ['name' => 'Logitech Wireless Mouse', 'quantity' => 20, 'unit_cost' => 500],
                    ['name' => 'Cat6 LAN Cable', 'quantity' => 100, 'unit_cost' => 30],
                ],
            ],
            [
                'po_number' => 'PO-2026-0004',
                'supplier_id' => 1,
                'status' => 'ordered',
                'notes' => 'Awaiting delivery.',
                'ordered_at' => '2026-11-30 09:00:00',
                'items' => [
                    ['name' => 'Samsung 512GB SSD', 'quantity' => 10, 'unit_cost' => 2750],
                ],
            ],
        ];

        foreach ($orders as $data) {
            $items = $data['items'];
            unset($data['items']);

            $order = PurchaseOrder::updateOrCreate(
                ['po_number' => $data['po_number']],
                [...$data, 'user_id' => $userId],
            );

            $productIds = [];

            foreach ($items as $item) {
                $product = DB::table('products')->where('name', $item['name'])->first();

                if (! $product) {
                    continue;
                }

                $productIds[] = $product->id;

                DB::table('purchase_order_items')->updateOrInsert(
                    [
                        'purchase_order_id' => $order->id,
                        'product_id' => $product->id,
                    ],
                    [
                        'quantity' => $item['quantity'],
                        'unit_cost' => $item['unit_cost'],
                        'updated_at' => now(),
                        'created_at' => now(),
                    ],
                );
            }

            if (! empty($productIds)) {
                DB::table('purchase_order_items')
                    ->where('purchase_order_id', $order->id)
                    ->whereNotIn('product_id', $productIds)
                    ->delete();
            }

            if ($order->status === 'received') {
                foreach ($items as $item) {
                    $product = DB::table('products')->where('name', $item['name'])->first();

                    if (! $product) {
                        continue;
                    }

                    $exists = DB::table('stock_movements')
                        ->join('stock_batches', 'stock_batches.id', '=', 'stock_movements.batch_id')
                        ->where('stock_movements.reference_type', 'purchase_order')
                        ->where('stock_movements.reference_id', $order->id)
                        ->where('stock_batches.product_id', $product->id)
                        ->exists();

                    if (! $exists) {
                        $receivedAt = $order->received_at ?? now();
                        $batchId = DB::table('stock_batches')->insertGetId([
                            'product_id' => $product->id,
                            'unit_cost' => $item['unit_cost'],
                            'unit_price' => $product->selling_price,
                            'received_at' => $receivedAt,
                            'notes' => 'Received via '.$order->po_number,
                            'created_at' => now(),
                            'updated_at' => now(),
                        ]);

                        DB::table('stock_movements')->insert([
                            'batch_id' => $batchId,
                            'user_id' => $userId,
                            'type' => 'purchase_receipt',
                            'quantity' => $item['quantity'],
                            'reference_type' => 'purchase_order',
                            'reference_id' => $order->id,
                            'notes' => 'Received via '.$order->po_number,
                            'occurred_at' => $receivedAt,
                            'created_at' => now(),
                            'updated_at' => now(),
                        ]);

                        DB::table('products')
                            ->where('id', $product->id)
                            ->update(['cost_price' => $item['unit_cost']]);
                    }
                }
            }
        }

        $period = now()->format('Y');
        $latestPoNumber = DB::table('purchase_orders')
            ->where('po_number', 'like', 'PO-'.$period.'-%')
            ->max('po_number');
        $lastNumber = $latestPoNumber === null
            ? 0
            : (int) substr($latestPoNumber, -4);

        $productsWithoutStock = DB::table('products')
            ->leftJoin('stock_batches', 'stock_batches.product_id', '=', 'products.id')
            ->leftJoin('stock_movements', 'stock_movements.batch_id', '=', 'stock_batches.id')
            ->select('products.id', 'products.reorder_level', 'products.cost_price', 'products.selling_price')
            ->selectRaw('COALESCE(SUM(stock_movements.quantity), 0) as on_hand')
            ->groupBy('products.id', 'products.reorder_level', 'products.cost_price', 'products.selling_price')
            ->having('on_hand', '<=', 0)
            ->orderBy('products.id')
            ->get();

        $supplierIds = DB::table('suppliers')
            ->where('status', 1)
            ->orderBy('id')
            ->pluck('id')
            ->all();

        if ($productsWithoutStock->isNotEmpty() && $supplierIds !== []) {
            foreach ($productsWithoutStock->chunk(6) as $index => $chunk) {
                $lastNumber++;
                $poNumber = 'PO-'.$period.'-'.str_pad((string) $lastNumber, 4, '0', STR_PAD_LEFT);
                $supplierId = $supplierIds[$index % count($supplierIds)];
                $now = now();

                DB::table('purchase_orders')->updateOrInsert(
                    ['po_number' => $poNumber],
                    [
                        'supplier_id' => $supplierId,
                        'user_id' => $userId,
                        'status' => 'received',
                        'notes' => 'Opening stock for POS.',
                        'ordered_at' => $now,
                        'received_at' => $now,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ],
                );

                $orderId = DB::table('purchase_orders')->where('po_number', $poNumber)->value('id');

                foreach ($chunk as $product) {
                    $quantity = max((int) $product->reorder_level * 2, 10);

                    DB::table('purchase_order_items')->updateOrInsert(
                        [
                            'purchase_order_id' => $orderId,
                            'product_id' => $product->id,
                        ],
                        [
                            'quantity' => $quantity,
                            'unit_cost' => $product->cost_price,
                            'created_at' => $now,
                            'updated_at' => $now,
                        ],
                    );

                    $movementExists = DB::table('stock_movements')
                        ->join('stock_batches', 'stock_batches.id', '=', 'stock_movements.batch_id')
                        ->where('stock_movements.reference_type', 'purchase_order')
                        ->where('stock_movements.reference_id', $orderId)
                        ->where('stock_batches.product_id', $product->id)
                        ->exists();

                    if (! $movementExists) {
                        $batchId = DB::table('stock_batches')->insertGetId([
                            'product_id' => $product->id,
                            'unit_cost' => $product->cost_price,
                            'unit_price' => $product->selling_price,
                            'received_at' => $now,
                            'notes' => 'Received via '.$poNumber,
                            'created_at' => $now,
                            'updated_at' => $now,
                        ]);

                        DB::table('stock_movements')->insert([
                            'batch_id' => $batchId,
                            'user_id' => $userId,
                            'type' => 'purchase_receipt',
                            'quantity' => $quantity,
                            'reference_type' => 'purchase_order',
                            'reference_id' => $orderId,
                            'notes' => 'Received via '.$poNumber,
                            'occurred_at' => $now,
                            'created_at' => $now,
                            'updated_at' => $now,
                        ]);
                    }
                }
            }
        }

        DB::table('document_sequences')->updateOrInsert(
            ['document_type' => 'PO', 'period' => $period],
            ['last_number' => $lastNumber, 'updated_at' => now(), 'created_at' => now()],
        );
    }
}
