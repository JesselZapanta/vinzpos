# Audit: Purchase Order Seeder

**Date**: 2026-11-30 16:00:00
**Task**: Add a seeder for purchase orders with realistic data

## Files Changed
| File | Changes |
|------|---------|
| database/seeders/PurchaseOrderSeeder.php | New — 4 POs (cancelled, received ×2, ordered) with line items; received POs create `purchase_receipt` stock movements and update product cost prices; syncs PO sequence to 4 |
| database/seeders/DatabaseSeeder.php | Added `PurchaseOrderSeeder` after `SupplierSeeder` |

## Summary
Created an idempotent PO seeder using `updateOrCreate` on `po_number`. Uses existing seeded suppliers (CDO Computer Supply, Ozamiz Peripheral Hub) and products. Received POs create matching stock movements and update product cost prices so the Inventory module will have data. Ran `migrate:fresh --seed` successfully and verified 4 POs, 7 line items, 5 stock movements, and PO sequence at 4.

## Notes
- Seeder uses `DB::table()` queries to work with `WithoutModelEvents`.
- Pint passes.
