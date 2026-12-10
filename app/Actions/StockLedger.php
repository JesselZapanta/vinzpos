<?php

namespace App\Actions;

use App\Models\Product;
use App\Models\SaleItem;
use App\Models\StockMovement;
use App\Models\User;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class StockLedger
{
    /**
     * Record a receipt and mark it as its own FIFO batch.
     */
    public function receive(
        Product $product,
        int $quantity,
        float $unitCost,
        float $unitPrice,
        string $referenceType,
        int $referenceId,
        User $user,
        string $notes,
    ): StockMovement {
        return DB::transaction(function () use ($product, $quantity, $unitCost, $unitPrice, $referenceType, $referenceId, $user, $notes) {
            $this->lockProduct((int) $product->id);

            $movement = StockMovement::create([
                'product_id' => $product->id,
                'user_id' => $user->id,
                'type' => 'purchase_receipt',
                'quantity' => $quantity,
                'unit_cost' => $unitCost,
                'unit_price' => $unitPrice,
                'reference_type' => $referenceType,
                'reference_id' => $referenceId,
                'notes' => $notes,
                'occurred_at' => now(),
            ]);

            $movement->update(['batch_id' => $movement->id]);

            return $movement;
        });
    }

    /**
     * Consume stock from the oldest batches first.
     *
     * @return array<int, array{batch_id: int, quantity: int, unit_cost: float, unit_price: float}>
     */
    public function consume(
        Product $product,
        int $quantity,
        SaleItem $saleItem,
        User $user,
        string $notes,
    ): array {
        return DB::transaction(function () use ($product, $quantity, $saleItem, $user, $notes) {
            $this->lockProduct((int) $product->id);
            $batches = $this->openBatches((int) $product->id);
            $remaining = $quantity;
            $allocations = [];

            foreach ($batches as $batch) {
                if ($remaining <= 0) {
                    break;
                }

                $take = min($remaining, (int) $batch->remaining);

                if ($take <= 0) {
                    continue;
                }

                StockMovement::create([
                    'product_id' => $product->id,
                    'user_id' => $user->id,
                    'type' => 'sale',
                    'quantity' => -$take,
                    'unit_cost' => $batch->unit_cost,
                    'unit_price' => $batch->unit_price,
                    'batch_id' => $batch->batch_id,
                    'sale_item_id' => $saleItem->id,
                    'reference_type' => 'sale',
                    'reference_id' => $saleItem->sale_id,
                    'notes' => $notes,
                    'occurred_at' => now(),
                ]);

                $allocations[] = [
                    'batch_id' => (int) $batch->batch_id,
                    'quantity' => $take,
                    'unit_cost' => (float) $batch->unit_cost,
                    'unit_price' => (float) $batch->unit_price,
                ];

                $remaining -= $take;
            }

            if ($remaining > 0) {
                throw ValidationException::withMessages([
                    'items' => "Insufficient batch stock for {$product->name}.",
                ]);
            }

            return $allocations;
        });
    }

    /**
     * Return units to the batches they originally came from.
     */
    public function restore(
        SaleItem $saleItem,
        int $quantity,
        User $user,
        string $referenceType,
        int $referenceId,
        string $notes,
    ): void {
        DB::transaction(function () use ($saleItem, $quantity, $user, $referenceType, $referenceId, $notes) {
            $this->lockProduct((int) $saleItem->product_id);
            $remaining = $quantity;

            $restoredByBatch = DB::table('stock_movements')
                ->where('sale_item_id', $saleItem->id)
                ->where('quantity', '>', 0)
                ->whereIn('type', ['return', 'void_reversal'])
                ->selectRaw('batch_id, SUM(quantity) restored')
                ->groupBy('batch_id')
                ->pluck('restored', 'batch_id');

            $consumed = DB::table('stock_movements')
                ->where('sale_item_id', $saleItem->id)
                ->where('type', 'sale')
                ->where('quantity', '<', 0)
                ->orderBy('id')
                ->get(['batch_id', 'quantity', 'unit_cost', 'unit_price']);

            foreach ($consumed as $movement) {
                if ($remaining <= 0) {
                    break;
                }

                $available = abs((int) $movement->quantity)
                    - (int) ($restoredByBatch->get($movement->batch_id, 0));

                if ($available <= 0) {
                    continue;
                }

                $take = min($remaining, $available);

                StockMovement::create([
                    'product_id' => $saleItem->product_id,
                    'user_id' => $user->id,
                    'type' => $referenceType === 'void_reversal' ? 'void_reversal' : 'return',
                    'quantity' => $take,
                    'unit_cost' => $movement->unit_cost,
                    'unit_price' => $movement->unit_price,
                    'batch_id' => $movement->batch_id,
                    'sale_item_id' => $saleItem->id,
                    'reference_type' => $referenceType,
                    'reference_id' => $referenceId,
                    'notes' => $notes,
                    'occurred_at' => now(),
                ]);

                $remaining -= $take;
            }

            if ($remaining > 0) {
                throw ValidationException::withMessages([
                    'items' => 'No consumed batch stock left to restore.',
                ]);
            }
        });
    }

    /**
     * Re-consume the batches restored by a void.
     */
    public function reconsume(
        SaleItem $saleItem,
        User $user,
        int $referenceId,
        string $notes,
    ): void {
        DB::transaction(function () use ($saleItem, $user, $referenceId, $notes) {
            $this->lockProduct((int) $saleItem->product_id);

            $restored = DB::table('stock_movements')
                ->where('sale_item_id', $saleItem->id)
                ->where('type', 'void_reversal')
                ->where('quantity', '>', 0)
                ->orderBy('id')
                ->get(['batch_id', 'quantity', 'unit_cost', 'unit_price']);

            foreach ($restored as $movement) {
                StockMovement::create([
                    'product_id' => $saleItem->product_id,
                    'user_id' => $user->id,
                    'type' => 'void_reversal',
                    'quantity' => -abs((int) $movement->quantity),
                    'unit_cost' => $movement->unit_cost,
                    'unit_price' => $movement->unit_price,
                    'batch_id' => $movement->batch_id,
                    'sale_item_id' => $saleItem->id,
                    'reference_type' => 'sale',
                    'reference_id' => $referenceId,
                    'notes' => $notes,
                    'occurred_at' => now(),
                ]);
            }
        });
    }

    /**
     * Reprice only the receipt batches that still have stock remaining.
     */
    public function repriceOpenBatches(int $productId, float $unitPrice): void
    {
        $batchIds = DB::table('stock_movements as m')
            ->join('stock_movements as b', 'b.id', '=', 'm.batch_id')
            ->where('m.product_id', $productId)
            ->select('m.batch_id')
            ->groupBy('m.batch_id')
            ->havingRaw('SUM(m.quantity) > 0')
            ->pluck('m.batch_id')
            ->all();

        if ($batchIds === []) {
            return;
        }

        DB::table('stock_movements')
            ->whereIn('id', $batchIds)
            ->update(['unit_price' => $unitPrice]);
    }

    /**
     * Open batches with their current quantity, cost and price.
     *
     * @return array<int, array{batch_id: int, remaining: int, unit_cost: float, unit_price: float, occurred_at: string}>
     */
    public function openBatchesForProduct(int $productId): array
    {
        return $this->openBatches($productId)
            ->map(fn ($row) => [
                'batch_id' => (int) $row->batch_id,
                'remaining' => (int) $row->remaining,
                'unit_cost' => (float) $row->unit_cost,
                'unit_price' => (float) $row->unit_price,
                'occurred_at' => (string) $row->occurred_at,
            ])
            ->all();
    }

    /**
     * Reprice one specific open batch.
     */
    public function repriceBatch(int $productId, int $batchId, float $unitPrice): void
    {
        $this->lockProduct($productId);

        $isReceipt = DB::table('stock_movements')
            ->where('id', $batchId)
            ->where('product_id', $productId)
            ->whereColumn('id', 'batch_id')
            ->exists();

        if (! $isReceipt) {
            throw ValidationException::withMessages([
                'batch_prices' => 'The selected batch does not belong to this product.',
            ]);
        }

        $remaining = (int) DB::table('stock_movements')
            ->where('batch_id', $batchId)
            ->sum('quantity');

        if ($remaining <= 0) {
            throw ValidationException::withMessages([
                'batch_prices' => 'Sold-out batches cannot be repriced.',
            ]);
        }

        DB::table('stock_movements')
            ->where('id', $batchId)
            ->update(['unit_price' => $unitPrice]);
    }

    /**
     * FIFO price tiers currently available for a product.
     *
     * @return array<int, array{batch_id: int, unit_price: float, remaining: int}>
     */
    public function priceTiers(int $productId): array
    {
        return $this->openBatches($productId)
            ->map(fn ($row) => [
                'batch_id' => (int) $row->batch_id,
                'unit_price' => (float) $row->unit_price,
                'remaining' => (int) $row->remaining,
            ])
            ->all();
    }

    private function lockProduct(int $productId): void
    {
        Product::query()->whereKey($productId)->lockForUpdate()->firstOrFail();
    }

    /**
     * @return Collection<int, \stdClass>
     */
    private function openBatches(int $productId)
    {
        return DB::table('stock_movements as m')
            ->join('stock_movements as b', 'b.id', '=', 'm.batch_id')
            ->where('m.product_id', $productId)
            ->whereNotNull('m.batch_id')
            ->selectRaw('m.batch_id, SUM(m.quantity) remaining, b.unit_cost, b.unit_price, b.occurred_at')
            ->groupBy('m.batch_id', 'b.unit_cost', 'b.unit_price', 'b.occurred_at')
            ->havingRaw('SUM(m.quantity) > 0')
            ->orderBy('b.occurred_at')
            ->orderBy('m.batch_id')
            ->get();
    }
}
