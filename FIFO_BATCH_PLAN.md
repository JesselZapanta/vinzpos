# FIFO / Batch Costing Implementation Plan

**Status:** Plan only — not implemented.
**Date:** 2026-12-03

## 1. Goal

Track inventory cost by purchase lot so that the **oldest stock is sold first (FIFO)** and inventory value is based on actual lot costs rather than the latest `products.cost_price`.

Example to support:

| Lot | Qty | Unit cost |
|---|---:|---:|
| Original stock | 3 | ₱4,000 |
| Reorder | 5 | ₱4,500 |

Selling 1 unit:

- FIFO cost of sale = ₱4,000
- Remaining value = `2 × ₱4,000 + 5 × ₱4,500 = ₱30,500`
- Customer still pays the selling price, e.g. ₱5,000

## 2. Chosen design: ledger-only batches

`stock_movements` remains the **single source of truth**. Do **not** add a `stock_batches` table with a mutable `quantity_remaining`.

Add two nullable columns to `stock_movements`:

| Column | Purpose |
|---|---|
| `batch_id` | Points to the receipt movement that created the lot. A receipt movement sets it to its own `id`. |
| `sale_item_id` | Identifies which sale line consumed or restored a movement. Required for exact return/void restoration. |

Batch remaining is **derived**, never stored:

```sql
SELECT batch_id, SUM(quantity) AS remaining
FROM stock_movements
WHERE batch_id IS NOT NULL
GROUP BY batch_id
```

Product on-hand stays unchanged:

```sql
SUM(quantity) GROUP BY product_id
```

This avoids the dual-write risk: there is only one table being written. The only concurrency concern is batch allocation, handled with row locks.

## 3. Current behavior being replaced

- `PurchaseOrderController@receive` inserts a `purchase_receipt` movement and overwrites `products.cost_price` with the latest `unit_cost` (`app/Http/Controllers/Admin/PurchaseOrderController.php`, lines ~177–199).
- `CreateSale` inserts one `sale` movement per sale line with `unit_cost = product.cost_price` (`app/Actions/CreateSale.php`, line ~145).
- `CreateReturn` inserts one `return` movement with `unit_cost = product.cost_price`.
- `VoidSaleController` inserts one `void_reversal` movement with `unit_cost = product.cost_price`.
- `ReportQueries::inventory()` values stock as `SUM(movement.quantity * products.cost_price)`.

`products.cost_price` should remain as the **latest purchase cost** for display, but it will no longer drive costing or valuation.

## 4. Migration

New migration, e.g. `2026_12_03_XXXXXX_add_batch_columns_to_stock_movements_table.php`:

```php
Schema::table('stock_movements', function (Blueprint $table) {
    $table->foreignId('batch_id')->nullable()->after('id')->constrained('stock_movements');
    $table->foreignId('sale_item_id')->nullable()->after('batch_id')->constrained();
    $table->index(['product_id', 'batch_id']);
    $table->index('sale_item_id');
});
```

- Self-referencing FK is safe because stock movements are never deleted.
- `sale_item_id` is nullable because receipts/adjustments are not sales.
- No new enum values are needed; existing `opening`, `purchase_receipt`, `sale`, `return`, `void_reversal`, `adjustment_in`, `adjustment_out` remain valid.

No backfill script: installs use `migrate:fresh --seed`. The seeder must produce correct batch IDs (see §8).

## 5. Shared stock service

Create `app/Actions/StockLedger.php` (in the existing Actions folder — no new base folder). All stock writes go through it.

```php
class StockLedger
{
    public function receive(Product $product, int $quantity, float $unitCost, string $referenceType, int $referenceId, User $user): void;
    public function consume(Product $product, int $quantity, SaleItem $saleItem, User $user): array; // returns allocations
    public function restore(SaleItem $saleItem, int $quantity, string $referenceType, int $referenceId, User $user): void;
    public function reverse(SaleItem $saleItem, string $referenceType, int $referenceId, User $user): void;
}
```

Rules:

- Every method runs inside `DB::transaction`.
- Acquire a product-level lock before computing allocation:
  `Product::whereKey($product->id)->lockForUpdate()->firstOrFail();`
- `receive()` inserts one positive movement with `batch_id = self` and `unit_cost = receipt cost`.
- `consume()` reads remaining by batch ordered by `occurred_at, id`, allocates FIFO, and inserts one negative movement per consumed batch, each with `batch_id`, `sale_item_id`, and that batch's `unit_cost`.
- `restore()` finds the sale line's negative movements ordered by `id`, allocates the returned quantity against those same batches, and inserts positive movements with the same `batch_id` and `unit_cost`.
- `reverse()` restores all batches originally consumed by a sale line (used by void/reverse).

No other file writes `stock_movements` directly. Existing direct creates in `PurchaseOrderController`, `CreateSale`, `CreateReturn` and `VoidSaleController` are replaced with service calls.

## 6. Backend changes by file

| File | Change |
|---|---|
| `database/migrations/...` | Add `batch_id`, `sale_item_id` and indexes |
| `app/Actions/StockLedger.php` | New shared locked allocation/ledger service |
| `app/Actions/CreateSale.php` | Replace movement creation with `StockLedger::consume()` per sale line; keep selling price, tax, invoice and stock validation unchanged |
| `app/Http/Controllers/Admin/PurchaseOrderController.php` | Replace direct movement creation in `receive()` with `StockLedger::receive()`; keep `products.cost_price` update for display |
| `app/Actions/CreateReturn.php` | Replace return movement creation with `StockLedger::restore()`; keep line refund from `sale_items.unit_price` and return-number generation |
| `app/Http/Controllers/Admin/VoidSaleController.php` | Replace void/reverse movement creation with `StockLedger::reverse()` / `restore()` |
| `app/Actions/ReportQueries.php` | Update `inventory()`, `stockMovements()` and optionally `salesByProduct()` (see §7) |
| `database/seeders/PurchaseOrderSeeder.php` | Ensure seeded positive movements set `batch_id = self` |
| `SYSTEM.md` | Update §5.6: remove “batch-exact valuation is a future enhancement”; describe FIFO valuation via `stock_movements.batch_id`; update stock-movements schema table with new columns |

## 7. Reports and dashboard changes

### Inventory valuation

Replace `SUM(sm.quantity * p.cost_price)` with a batch-based calculation:

- join `stock_movements m` to `stock_movements batch ON batch.id = m.batch_id`
- `remaining = SUM(m.quantity) GROUP BY batch.id`
- `cost_value = SUM(remaining * batch.unit_cost)`
- `selling_value = SUM(remaining * product.selling_price)`
- ignore batches with `remaining <= 0`

This makes valuation match FIFO layers.

### Stock movement history

Add columns for Batch (id or a short label) and Lot cost (`batch.unit_cost`). The existing dynamic table in `resources/js/pages/Admin/Reports/Index.tsx` will render them automatically; add any new money keys (e.g. `lot_cost`) to its `moneyKeys` list.

### Sales by product

Optionally add COGS and margin:

- negative `sale` movements grouped by `sale_item_id`
- `cost = SUM(ABS(quantity) * unit_cost)`
- `margin = net revenue − cost`

This is optional for v1 but is the natural place to expose the benefit of FIFO.

### Low stock and dashboards

Unchanged — they use `SUM(stock_movements.quantity)` per product, which still represents on-hand correctly.

## 8. Seeder

`PurchaseOrderSeeder` currently inserts `opening` / `purchase_receipt` movements directly with `quantity` and `unit_cost`. After insert, set `batch_id = $movement->id` and save. If it seeds sales, those must also call `StockLedger::consume()` so batches are consumed.

No special backfill is needed because installs use `migrate:fresh --seed`.

## 9. Concurrency and consistency rules

1. All stock operations take a product row lock inside one transaction.
2. Lock is acquired **before** reading batch remaining.
3. Batch allocation is computed from committed ledger rows; the locking read must come first so the aggregate sees the latest state.
4. Every negative movement must have a non-null `batch_id` and `sale_item_id`.
5. Every positive movement from receive must set `batch_id = self`.
6. Batch remaining must never be negative; validation still blocks `quantity > on_hand` before allocation.

Invariant to enforce in tests:

```
SUM(stock_movements.quantity) per product
    == SUM(remaining per batch) for that product
```

## 10. Tests

New `tests/Feature/FifoStockTest.php`:

1. Two receipts at different costs; sale consumes the older batch first.
2. Sale spanning two batches writes multiple movements with correct `batch_id` / `unit_cost`.
3. Partial return restores units to the original batch at original cost.
4. Full return restores all consumed batches.
5. Void restores all consumed batches; reverse void re-consumes them.
6. Inventory valuation equals `2×4000 + 5×4500` in the example.
7. Low stock still uses total on-hand.
8. Overselling is still rejected when total on-hand is insufficient.
9. Seeder invariant: each product's on-hand equals sum of batch remainders.
10. Stock movement report exposes batch ID and lot cost.

Run with existing checks:

```
php artisan test --compact tests/Feature/FifoStockTest.php tests/Feature/PosCheckoutTest.php tests/Feature/ReturnsTest.php tests/Feature/VoidSaleTest.php tests/Feature/ReportsTest.php
vendor/bin/pint --dirty --format agent
vendor/bin/phpstan analyse --no-progress --memory-limit=1G <changed php files>
npm run types:check
npm run build
```

## 11. Rollout steps

1. Add the migration and run `php artisan migrate` locally (or `migrate:fresh --seed`).
2. Add `StockLedger` and update seeder first; verify seeded invariant.
3. Update receive, sale, return and void paths one at a time, running tests after each.
4. Update reports.
5. Update `SYSTEM.md`.
6. Full test/static/build verification.
7. Manual browser check: PO receive → POS sale → return → void → reports valuation.

## 12. Out of scope

- Serial numbers or IMEI tracking.
- Expiry dates / FEFO.
- Multi-location stock.
- Backfilling existing databases (fresh installs only).
- Changing discounts, tax, invoice numbering, roles or UI outside POS/reports/receipts. Selling price is now captured per batch — see §14.

## 13. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Concurrent sales consume the same batch | Product row lock in one transaction before allocation |
| A future stock path writes only the ledger without batch info | All writes go through `StockLedger`; add an invariant test and code review rule |
| Return after original batch is exhausted | Restore using recorded `batch_id`; batches are never deleted |
| More movement rows per sale | Acceptable; ledger is append-only and reports are SQL-aggregated |
| Group-by cost at scale | Allowed by spec: add a rebuildable derived cache later, never a second source of truth |

## 14. Mixed selling prices per batch

Cost FIFO alone was insufficient: editing `products.selling_price` still revalued all on-hand units. Implemented extension:

- `stock_movements.unit_price` captures the selling price at receipt time. Editing a product changes only future batches.
- `StockLedger::priceTiers()` exposes FIFO tiers (`batch_id`, `unit_price`, `remaining`).
- POS product cards show the oldest available price with a `Multiple prices` badge when tiers differ; the cart shows a `1 × ₱old + 2 × ₱new` breakdown and uses it for subtotal.
- Checkout creates one `sale_item` per price tier, each with its own `unit_price`, and charges the correct FIFO tiers.
- Returns refund the exact tier's `unit_price`; void/reverse still restore the original batch at original cost.
- Receipts and Sale History print unit price per item, not only the line total.
- Reports aggregate sale items by product (not by line) and expose Lot Price alongside Lot Cost.
- Product editing has an **Update unsold stock price** checkbox: when checked, `StockLedger::repriceOpenBatches()` updates only batches with remaining stock; sold history stays untouched.
- When unchecked, the edit dialog lists each open batch with its remaining quantity, cost and an editable price. `StockLedger::repriceBatch()` updates that single batch, so old and new batches can keep different prices.
