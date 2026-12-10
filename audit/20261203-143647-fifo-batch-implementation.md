# Audit: FIFO/batch costing implementation

**Date**: 2026-12-03 14:36:47
**Task**: Implement the FIFO/batch plan after `migrate:fresh --seed`, keep it consistent with existing modules, and check the result

## Files Changed
| File | Changes |
|------|---------|
| database/migrations/2026_12_03_061123_add_batch_columns_to_stock_movements_table.php | Added nullable `batch_id` and `sale_item_id` plus indexes to `stock_movements` |
| app/Actions/StockLedger.php | New shared locked service: `receive`, `consume`, `restore`, `reconsume`; all stock writes now go through it |
| app/Actions/CreateSale.php | Replaced direct sale movement with FIFO batch consumption per sale line |
| app/Actions/CreateReturn.php | Replaced direct return movement with batch restoration to original batches |
| app/Http/Controllers/Admin/PurchaseOrderController.php | Receiving now uses `StockLedger::receive()`; kept latest `cost_price` for display |
| app/Http/Controllers/Admin/VoidSaleController.php | Void/reverse void now restore/reconsume original batches via `StockLedger` |
| app/Models/StockMovement.php | Added batch/sale-item fillable fields, relations and generic PHPDoc types |
| app/Models/PurchaseOrder.php | Added generic PHPDoc types to relations and fixed `$appends` type |
| app/Actions/ReportQueries.php | Inventory valuation uses FIFO batch costs; sales-by-product adds cost/margin; movement ledger exposes batch and lot cost |
| app/Http/Controllers/Admin/ReportController.php | Added Cost/Margin and Batch/Lot Cost report columns |
| app/Http/Controllers/Cashier/ReportController.php | Added Cost/Margin columns for cashier sales-by-product |
| resources/js/pages/Admin/Reports/Index.tsx | Added new money keys for cost/margin/lot cost |
| resources/js/pages/Cashier/Reports/Index.tsx | Same money-key update |
| database/seeders/PurchaseOrderSeeder.php | Seeded receipt movements now set `batch_id = self` |
| SYSTEM.md | Updated valuation, schema, normalisation and deferred-items text for implemented FIFO |
| tests/Feature/FifoStockTest.php | 8 new FIFO tests: oldest batch first, multi-batch sale, return restoration, void/reverse, valuation, invariant, ledger columns, margin |
| tests/Feature/{ReturnsTest,CashierReturnsTest,VoidSaleTest,ReportsTest,Cashier/PosCheckoutTest}.php | Updated legacy test helpers to create batches through `StockLedger` |

## Summary
Implemented ledger-only FIFO costing: `stock_movements` remains the single source of truth, receipts are their own batches via `batch_id`, and sales consume oldest batches first. Returns and voids restore to the original batches at original cost. Valuation and reports now use batch costs; no second mutable stock table exists.

## Notes
- Ran `php artisan migrate:fresh --seed --force` twice (before and after implementation). All seeded movements have `batch_id`; no orphaned movements.
- Verified: 62/62 relevant tests pass; Pint, scoped PHPStan, `types:check`, `vp check` and production build pass.
- Browser check: Inventory Valuation shows batch-based cost value ₱3,765,400.00; Stock Movements table shows Batch and Lot Cost columns; no console errors.
- `DashboardTest` remains a pre-existing failure (missing `RefreshDatabase`, writes `users.name`), unrelated to this change.
- Uncommitted/unpushed.
