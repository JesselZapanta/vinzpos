<?php

namespace App\Actions;

use App\Models\Product;
use App\Models\SaleItem;
use App\Models\ServiceJobItem;
use App\Models\StockBatch;
use App\Models\StockMovement;
use App\Models\User;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class StockLedger
{
    /**
     * Record a receipt and its FIFO batch.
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
    ): StockBatch {
        return DB::transaction(function () use ($product, $quantity, $unitCost, $unitPrice, $referenceType, $referenceId, $user, $notes) {
            $this->lockProduct((int) $product->id);
            $receivedAt = now();

            $batch = StockBatch::create([
                'product_id' => $product->id,
                'unit_cost' => $unitCost,
                'unit_price' => $unitPrice,
                'received_at' => $receivedAt,
                'notes' => $notes,
            ]);

            StockMovement::create([
                'batch_id' => $batch->id,
                'user_id' => $user->id,
                'type' => 'purchase_receipt',
                'quantity' => $quantity,
                'reference_type' => $referenceType,
                'reference_id' => $referenceId,
                'notes' => $notes,
                'occurred_at' => $receivedAt,
            ]);

            return $batch;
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
                    'batch_id' => $batch->batch_id,
                    'user_id' => $user->id,
                    'type' => 'sale',
                    'quantity' => -$take,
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
     * Consume stock FIFO for a service job item usage.
     *
     * @return array<int, array{batch_id: int, quantity: int, unit_cost: float, unit_price: float}>
     */
    public function consumeForJobItem(
        Product $product,
        int $quantity,
        ServiceJobItem $jobItem,
        User $user,
        string $notes,
    ): array {
        return DB::transaction(function () use ($product, $quantity, $jobItem, $user, $notes) {
            $this->lockProduct((int) $product->id);
            $batches = $this->openBatches((int) $product->id);
            $available = (int) $batches->sum('remaining');

            if ($available < $quantity) {
                throw ValidationException::withMessages([
                    'quantity' => "Insufficient stock for {$product->name}. Available: {$available}.",
                ]);
            }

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
                    'batch_id' => $batch->batch_id,
                    'user_id' => $user->id,
                    'type' => 'service_job_use',
                    'quantity' => -$take,
                    'service_job_item_id' => $jobItem->id,
                    'reference_type' => 'service_job',
                    'reference_id' => $jobItem->service_job_id,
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
                ->get(['batch_id', 'quantity']);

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
                    'batch_id' => $movement->batch_id,
                    'user_id' => $user->id,
                    'type' => $referenceType === 'void_reversal' ? 'void_reversal' : 'return',
                    'quantity' => $take,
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
     * Restore units consumed by a service job item back to their original batches.
     */
    public function restoreForJobItem(
        ServiceJobItem $jobItem,
        int $quantity,
        User $user,
        string $notes,
    ): void {
        DB::transaction(function () use ($jobItem, $quantity, $user, $notes) {
            $this->lockProduct((int) $jobItem->product_id);
            $remaining = $quantity;

            $restoredByBatch = DB::table('stock_movements')
                ->where('service_job_item_id', $jobItem->id)
                ->where('quantity', '>', 0)
                ->where('type', 'service_job_return')
                ->selectRaw('batch_id, SUM(quantity) restored')
                ->groupBy('batch_id')
                ->pluck('restored', 'batch_id');

            $consumedBatches = DB::table('stock_movements')
                ->where('service_job_item_id', $jobItem->id)
                ->where('type', 'service_job_use')
                ->where('quantity', '<', 0)
                ->selectRaw('batch_id, SUM(ABS(quantity)) consumed, MIN(id) first_id')
                ->groupBy('batch_id')
                ->orderBy('first_id')
                ->get();

            foreach ($consumedBatches as $consumed) {
                if ($remaining <= 0) {
                    break;
                }

                $available = (int) $consumed->consumed
                    - (int) ($restoredByBatch->get($consumed->batch_id, 0));

                if ($available <= 0) {
                    continue;
                }

                $take = min($remaining, $available);

                StockMovement::create([
                    'batch_id' => $consumed->batch_id,
                    'user_id' => $user->id,
                    'type' => 'service_job_return',
                    'quantity' => $take,
                    'service_job_item_id' => $jobItem->id,
                    'reference_type' => 'service_job',
                    'reference_id' => $jobItem->service_job_id,
                    'notes' => $notes,
                    'occurred_at' => now(),
                ]);

                $remaining -= $take;
            }

            if ($remaining > 0) {
                throw ValidationException::withMessages([
                    'quantity' => 'No consumed batch stock left to return.',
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
                ->get(['batch_id', 'quantity']);

            foreach ($restored as $movement) {
                StockMovement::create([
                    'batch_id' => $movement->batch_id,
                    'user_id' => $user->id,
                    'type' => 'void_reversal',
                    'quantity' => -abs((int) $movement->quantity),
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
     * Reprice only the batches that still have stock remaining.
     */
    public function repriceOpenBatches(int $productId, float $unitPrice): void
    {
        $batchIds = DB::table('stock_movements as m')
            ->join('stock_batches as b', 'b.id', '=', 'm.batch_id')
            ->where('b.product_id', $productId)
            ->select('m.batch_id')
            ->groupBy('m.batch_id')
            ->havingRaw('SUM(m.quantity) > 0')
            ->pluck('m.batch_id')
            ->all();

        if ($batchIds === []) {
            return;
        }

        DB::table('stock_batches')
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

        $batch = StockBatch::query()
            ->whereKey($batchId)
            ->where('product_id', $productId)
            ->first();

        if (! $batch) {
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

        $batch->update(['unit_price' => $unitPrice]);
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

    /**
     * Current on-hand quantity for a product across all batches.
     */
    public function onHand(int $productId): int
    {
        return (int) DB::table('stock_movements')
            ->join('stock_batches', 'stock_batches.id', '=', 'stock_movements.batch_id')
            ->where('stock_batches.product_id', $productId)
            ->sum('stock_movements.quantity');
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
            ->join('stock_batches as b', 'b.id', '=', 'm.batch_id')
            ->where('b.product_id', $productId)
            ->selectRaw('m.batch_id, SUM(m.quantity) remaining, b.unit_cost, b.unit_price, b.received_at as occurred_at')
            ->groupBy('m.batch_id', 'b.unit_cost', 'b.unit_price', 'b.received_at')
            ->havingRaw('SUM(m.quantity) > 0')
            ->orderBy('b.received_at')
            ->orderBy('m.batch_id')
            ->get();
    }
}
