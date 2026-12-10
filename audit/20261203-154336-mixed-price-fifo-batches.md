# Audit: Mixed selling prices per FIFO batch

**Date**: 2026-12-03 15:43:36
**Task**: Make old stock keep its old selling price after a repriced reorder, split mixed-price sales, and show unit prices on receipts

## Files Changed
| File | Changes |
|------|---------|
| database/migrations/2026_12_03_071755_add_unit_price_to_stock_movements_table.php | Added nullable `unit_price` to `stock_movements` |
| app/Models/StockMovement.php | Added `unit_price` fillable |
| app/Actions/StockLedger.php | Receipts capture the selling price; `priceTiers()` exposes FIFO tiers; `consume()` returns allocations and stamps sale movements with price; restore/reconsume copy original price |
| app/Actions/CreateSale.php | Subtotal from FIFO price tiers; creates one `sale_item` per price tier and consumes matching batches |
| app/Http/Controllers/Admin/PurchaseOrderController.php | Receiving passes current `selling_price` into the batch |
| app/Http/Controllers/Cashier/PosController.php | Exposes `price_tiers` on each product |
| resources/js/pages/Cashier/Pos/ProductCard.tsx | Shows oldest FIFO price and a `Multiple prices` badge when tiers differ |
| resources/js/pages/Cashier/Pos/types.ts | Added `cartLinePricing()` and receipt `unitPrice` |
| resources/js/pages/Cashier/Pos/Index.tsx | Cart subtotal and receipt payload use tier pricing |
| resources/js/pages/Cashier/Pos/CurrentSale.tsx | Cart line shows full price breakdown |
| resources/js/pages/Cashier/Pos/ReceiptDialog.tsx | Shows unit price per item in preview and print; fixed duplicate React keys |
| resources/js/pages/Admin/SalesHistory/Index.tsx | Rebuilt receipt shows unit price per item |
| resources/js/pages/Cashier/SalesHistory/Index.tsx | Same |
| app/Actions/ReportQueries.php | Sales by product aggregates tiers into one product row; stock movements expose Lot Price; cost/margin retained |
| app/Http/Controllers/Admin/ReportController.php | Added Lot Price column |
| resources/js/pages/Admin/Reports/Index.tsx | Added `lot_price` money key (cashier page already shared) |
| database/seeders/PurchaseOrderSeeder.php | Seeded batches store `unit_price`; fixed grouped select |
| SYSTEM.md | Documented batch selling prices, receipt unit prices and repricing behavior |
| FIFO_BATCH_PLAN.md | Added §14 for mixed-price extension |
| tests/Feature/FifoStockTest.php | New tests for mixed-price checkout, POS price tiers, tier-specific refunds and existing FIFO behavior |
| Existing return/void/report/POS tests | Updated legacy helpers to use `StockLedger` with unit prices |

## Summary
A repriced reorder no longer revalues old stock. Each receipt batch stores its selling price; POS displays the oldest price with a multiple-price badge; cart and checkout charge 1 old + 2 new at their respective prices; sale items are split by price tier; receipts print unit price per item.

## Notes
- Verified live with a mixed-price laptop: card showed `₱34,500.00` + `Multiple prices`, cart showed `1 × ₱34,500.00 + 2 × ₱45,000.00`, checkout produced two sale lines (1 @ 34,500 and 2 @ 45,000), and the remaining 2 units showed the new price.
- 58/58 relevant tests pass; Pint, scoped PHPStan, `types:check`, `vp check` and production build pass.
- Ran `migrate:fresh --seed`; every movement has both `batch_id` and `unit_price`.
- Uncommitted/unpushed.
