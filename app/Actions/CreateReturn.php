<?php

namespace App\Actions;

use App\Models\ReturnItem;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\SaleReturn;
use App\Models\StockMovement;
use App\Models\StoreSetting;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CreateReturn
{
    public function __construct(public GenerateDocumentNumber $sequences) {}

    /**
     * Create a return document from a completed sale and restore its stock.
     *
     * @param  array<string, mixed>  $data
     */
    public function handle(array $data, User $user): SaleReturn
    {
        $saleId = (int) $data['sale_id'];
        $reason = (string) $data['reason'];
        $items = $this->normalizeItems($data['items'] ?? []);

        return DB::transaction(function () use (
            $saleId,
            $reason,
            $items,
            $user,
        ): SaleReturn {
            $sale = Sale::query()
                ->whereKey($saleId)
                ->lockForUpdate()
                ->firstOrFail();

            if ($sale->status !== 'completed') {
                throw ValidationException::withMessages([
                    'sale_id' => 'Only completed sales can be returned.',
                ]);
            }

            $saleItems = SaleItem::query()
                ->where('sale_id', $sale->id)
                ->with('product:id,cost_price')
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $returnedQuantities = ReturnItem::query()
                ->whereIn('sale_item_id', $saleItems->keys())
                ->get(['sale_item_id', 'quantity'])
                ->groupBy('sale_item_id')
                ->map(fn ($rows) => $rows->sum('quantity'));

            $lines = [];
            $totalRefund = 0;
            $seen = [];

            foreach ($items as $item) {
                $saleItem = $saleItems->get($item['sale_item_id']);

                if (! $saleItem) {
                    throw ValidationException::withMessages([
                        'items' => 'This item does not belong to the selected sale.',
                    ]);
                }

                if (in_array($saleItem->id, $seen, true)) {
                    throw ValidationException::withMessages([
                        'items' => 'This item was already added to the return.',
                    ]);
                }

                $seen[] = $saleItem->id;
                $remaining = $saleItem->quantity - (int) $returnedQuantities->get($saleItem->id, 0);

                if ($item['quantity'] > $remaining) {
                    throw ValidationException::withMessages([
                        'items' => "Only {$remaining} unit(s) of {$saleItem->product_name} can still be returned.",
                    ]);
                }

                $lineRefund = round((float) $saleItem->unit_price * $item['quantity'], 2);
                $totalRefund += $lineRefund;
                $lines[] = [
                    'sale_item' => $saleItem,
                    'quantity' => $item['quantity'],
                    'line_refund' => $lineRefund,
                ];
            }

            $totalRefund = round($totalRefund, 2);
            $period = now()->format('Ymd');
            $prefix = StoreSetting::query()->value('return_prefix') ?: 'RET';
            $returnNumber = sprintf(
                '%s-%s-%04d',
                $prefix,
                $period,
                $this->sequences->nextNumber('RET', $period),
            );

            $return = SaleReturn::create([
                'return_number' => $returnNumber,
                'sale_id' => $sale->id,
                'user_id' => $user->id,
                'reason' => $reason,
                'total_refund' => $totalRefund,
                'returned_at' => now(),
            ]);

            foreach ($lines as $line) {
                $saleItem = $line['sale_item'];

                ReturnItem::create([
                    'return_id' => $return->id,
                    'sale_item_id' => $saleItem->id,
                    'quantity' => $line['quantity'],
                    'line_refund' => $line['line_refund'],
                ]);

                StockMovement::create([
                    'product_id' => $saleItem->product_id,
                    'user_id' => $user->id,
                    'type' => 'return',
                    'quantity' => $line['quantity'],
                    'unit_cost' => $saleItem->product->cost_price,
                    'reference_type' => 'return',
                    'reference_id' => $return->id,
                    'notes' => "Returned via {$returnNumber}",
                    'occurred_at' => now(),
                ]);
            }

            return $return->load([
                'sale:id,invoice_number',
                'user:id,first_name,last_name',
                'items',
            ]);
        });
    }

    /**
     * Normalize validated return lines into integers.
     *
     * @return array<int, array{sale_item_id: int, quantity: int}>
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
                'sale_item_id' => (int) ($item['sale_item_id'] ?? 0),
                'quantity' => (int) ($item['quantity'] ?? 0),
            ];
        }

        return $normalized;
    }
}
