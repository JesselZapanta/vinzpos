# Audit: Stock products inside PurchaseOrderSeeder

**Date**: 2026-12-01 09:59:08
**Task**: Undo the separate PosStockSeeder and add the POS stock data directly to PurchaseOrderSeeder

## Files Changed
| File | Changes |
|------|---------|
| database/seeders/PurchaseOrderSeeder.php | Added a block that finds products with zero on-hand stock, creates received POs of 6 items, writes `purchase_receipt` movements, and computes the PO sequence from the highest existing PO instead of hardcoding `4` |

## Summary
Removed `PosStockSeeder.php` and its `DatabaseSeeder` registration. The same stock-restocking logic now lives in `PurchaseOrderSeeder`, keeping all PO seed data in one file as requested. The existing database already contains the stocked data from the removed seeder (8 POs, 28 movements, 28 products with stock), and re-running `PurchaseOrderSeeder` confirmed it is idempotent — no duplicate POs or movements and the sequence stayed at 9.

## Notes
- The previous audit entry for the separate seeder was removed; the audit index entry for the Products stock column task was restored after the undo.
- `php artisan db:seed --class=PurchaseOrderSeeder --force` and Pint pass.
- On a fresh `migrate:fresh --seed`, the block will create POs starting after the four original ones, so no PO numbers are reused.
