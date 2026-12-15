# Audit: Extract FIFO Batches into `stock_batches`

**Date**: 2026-12-12 22:09:02
**Task**: Fully implement the `stock_batches` normalization refactor without changing application behavior, and add tests.

## Files Changed

| File | Changes |
|------|---------|
| `database/migrations/2026_11_25_000013_create_stock_batches_table.php` | New `stock_batches` table: product FK, FIFO unit cost, selling price, received timestamp, notes, timestamps, and product/received index. |
| `database/migrations/2026_11_25_000014_create_stock_movements_table.php` | Renamed from `000013`; `batch_id` now references `stock_batches`, is non-null, and `product_id`, `unit_cost`, and `unit_price` were removed. Indexes reworked around batch/date. |
| `database/migrations/2026_11_25_000015_create_document_sequences_table.php` | Renamed from `000014` to preserve migration order after the new batch table. |
| `database/migrations/2026_11_25_000016_create_store_settings_table.php` | Renamed from `000015` to preserve migration order after the new batch table. |
| `app/Models/StockBatch.php` | New model with product/movements relations and decimal/datetime casts. |
| `app/Models/StockMovement.php` | `batch()` now targets `StockBatch`; removed `product_id`, `unit_cost`, `unit_price` from fillable and removed the old product relation. |
| `app/Models/Product.php` | Added `stockBatches()` relation. |
| `app/Actions/StockLedger.php` | Receipts create a `StockBatch`; FIFO consumption, restoration, re-consumption, repricing, price tiers, and open-batch reads now use `stock_batches`. Added `onHand()` for product stock totals. `receive()` now returns `StockBatch`. |
| `app/Actions/CreateSale.php` | On-hand validation now uses `StockLedger::onHand()`; no direct movement/product query. |
| `app/Actions/ReportQueries.php` | Sales cost, inventory valuation, low stock, stock movement list, and recent movements now join `stock_batches`; lot cost/price still come from the batch. |
| `app/Http/Controllers/Admin/ProductController.php` | Product on-hand, low-stock count, reference checks, and delete protection now use `stock_batches`. |
| `app/Http/Controllers/Cashier/PosController.php` | POS on-hand subquery now joins `stock_batches`. |
| `database/seeders/PurchaseOrderSeeder.php` | Receipts create explicit batch rows first, then movements referencing them; opening-stock and received-order idempotency checks use batch/product joins. Removed the old `batch_id = id` backfill. |
| `tests/Feature/FifoStockTest.php` | Assertions now read cost/price from batches or sale items; reprice test uses a real sale so sold-history behavior is still covered. |
| `tests/Feature/PurchaseOrderReceivingTest.php` | Receiving test verifies the batch selling price and product instead of movement columns. |
| `tests/Feature/ProductManagementTest.php` | Direct stock movements now create a batch first. |
| `tests/Feature/Cashier/PosCheckoutTest.php` | Stock assertions resolve products through batches. |
| `tests/Feature/ReturnsTest.php` | Return movement assertions verify the referenced batch product; on-hand queries use batches. |
| `tests/Feature/CashierReturnsTest.php` | Imported `StockMovement` and updated return assertions for batches. |
| `tests/Feature/VoidSaleTest.php` | Void/reverse assertions and on-hand queries now use batch relations. |
| `tests/Feature/StockBatchTest.php` | New tests: receipt creates batch + movement, movement requires a batch, movement table no longer stores batch facts, and batch deletion is restricted while movements exist. |
| `audit/README.md` | Added this audit as the newest entry. |

## Summary

FIFO batches are now a first-class table. `stock_batches` owns product identity, unit cost, selling price, received timestamp, and notes. `stock_movements` is now the event ledger only: batch reference, movement type, quantity, sale item, user, reference metadata, notes, and occurrence time.

The self-referencing `stock_movements.batch_id` and the duplicated `product_id`/`unit_cost`/`unit_price` columns are gone. All readers were moved to batch joins, while API/UI response shapes were kept unchanged, so no React changes were required.

## Verification

- `php artisan migrate:fresh --seed --no-interaction` — passed with **26 migrations**.
- Seed integrity: **28 batches**, **28 movements**, **0 null batch references**, **0 batches without movements**, **0 sale/batch product mismatches**.
- Seeded data: 3 roles, 3 users, 28 products, 8 suppliers, 8 purchase orders, 28 batches, 28 movements.
- Targeted tests: `FifoStockTest`, `PurchaseOrderReceivingTest`, `ProductManagementTest`, `Cashier/PosCheckoutTest`, `ReturnsTest`, `CashierReturnsTest`, `VoidSaleTest`, `ReportsTest`, `StockBatchTest` — **72 passed, 434 assertions**.
- Full suite: **103 passed, 594 assertions, 2 skipped, 33 pre-existing errors**. The errors are the known test-isolation failures where auth/settings tests use SQLite in-memory without `RefreshDatabase` (`no such table: users`); no new failure category was introduced.
- `vendor/bin/pint --dirty --format agent` — passed.
- `npm run types:check` — passed.
- `npm run build` — passed.
- No frontend files changed.

## Notes

- `stock_movements.batch_id` is now non-null. Every real movement in the application is created with a batch.
- Invoice snapshots in `sale_items` (`product_name`, `sku`, `unit_price`, line totals) and sale/return totals were intentionally left unchanged.
- `users.role_id` foreign key and polymorphic `reference_type`/`reference_id` replacement remain separate normalization steps; they were not part of this batch-table refactor.
- The refactor assumes a fresh rebuild, which matches the project’s `migrate:fresh --seed` workflow. A live database with existing data would need an additive batch/backfill/switch/drop sequence.
- `vinzpos.sql` and the previously generated `vinzpos-erd.*` files still describe the old schema and should be regenerated if they are kept as project artifacts.
