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
                        ->where('reference_type', 'purchase_order')
                        ->where('reference_id', $order->id)
                        ->where('product_id', $product->id)
                        ->exists();

                    if (! $exists) {
                        DB::table('stock_movements')->insert([
                            'product_id' => $product->id,
                            'user_id' => $userId,
                            'type' => 'purchase_receipt',
                            'quantity' => $item['quantity'],
                            'unit_cost' => $item['unit_cost'],
                            'reference_type' => 'purchase_order',
                            'reference_id' => $order->id,
                            'notes' => 'Received via '.$order->po_number,
                            'occurred_at' => $order->received_at ?? now(),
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

        DB::table('document_sequences')->updateOrInsert(
            ['document_type' => 'PO', 'period' => now()->format('Y')],
            ['last_number' => 4, 'updated_at' => now(), 'created_at' => now()],
        );
    }
}
