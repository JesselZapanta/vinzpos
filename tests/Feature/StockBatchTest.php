<?php

use App\Actions\StockLedger;
use App\Models\Category;
use App\Models\Product;
use App\Models\StockBatch;
use App\Models\StockMovement;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;

uses(RefreshDatabase::class);

function stockBatchUser(): User
{
    return User::create([
        'first_name' => 'Stock',
        'last_name' => 'Batch',
        'role_id' => 1,
        'email' => fake()->unique()->safeEmail(),
        'password' => Hash::make('password'),
        'status' => true,
    ]);
}

function stockBatchProduct(): Product
{
    $category = Category::create([
        'name' => fake()->unique()->word(),
        'status' => true,
    ]);

    return Product::create([
        'sku' => fake()->unique()->numerify('BATCH-#####'),
        'barcode' => fake()->unique()->numerify('95#########'),
        'name' => 'Batch Test Product',
        'category_id' => $category->id,
        'unit' => 'pc',
        'cost_price' => 100,
        'selling_price' => 150,
        'reorder_level' => 1,
        'status' => true,
    ]);
}

test('receiving creates a stock batch and a linked movement', function () {
    $product = stockBatchProduct();

    $batch = app(StockLedger::class)->receive(
        $product,
        4,
        100,
        150,
        'purchase_order',
        1,
        stockBatchUser(),
        'Opening stock',
    );

    $movement = StockMovement::query()->firstOrFail();

    expect((int) $batch->fresh()->product_id)->toBe((int) $product->id)
        ->and((float) $batch->unit_cost)->toBe(100.0)
        ->and((float) $batch->unit_price)->toBe(150.0)
        ->and((int) $movement->batch_id)->toBe((int) $batch->id)
        ->and((int) $movement->quantity)->toBe(4)
        ->and($movement->batch->is($batch))->toBeTrue();
});

test('stock movements store batch facts only on the batch table', function () {
    expect(Schema::getColumnListing('stock_movements'))
        ->not->toContain('product_id')
        ->not->toContain('unit_cost')
        ->not->toContain('unit_price');
});

test('a stock movement cannot be stored without a batch', function () {
    expect(fn () => StockMovement::create([
        'type' => 'opening',
        'quantity' => 1,
        'occurred_at' => now(),
    ]))->toThrow(QueryException::class);
});

test('a batch with movements cannot be deleted', function () {
    $batch = app(StockLedger::class)->receive(
        stockBatchProduct(),
        2,
        100,
        150,
        'purchase_order',
        1,
        stockBatchUser(),
        'Opening stock',
    );

    expect(fn () => $batch->delete())->toThrow(QueryException::class);

    expect(StockBatch::query()->whereKey($batch->id)->exists())->toBeTrue();
});
