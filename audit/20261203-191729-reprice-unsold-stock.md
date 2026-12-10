# Audit: Reprice unsold stock when editing a product

**Date**: 2026-12-03 19:17:30
**Task**: Fix Acer PRD-00003 showing the old price after the product was repriced, and add an option to reprice unsold batches

## Files Changed
| File | Changes |
|------|---------|
| app/Actions/StockLedger.php | Added `repriceOpenBatches()`: updates `unit_price` only on receipt batches whose remaining quantity is above zero |
| app/Http/Controllers/Admin/ProductController.php | Product update accepts `reprice_batches`; when true it reprices open batches to the new selling price; added return types |
| app/Http/Requests/Admin/UpdateProductRequest.php | Added optional boolean `reprice_batches` rule |
| resources/js/pages/Admin/Product/Index.tsx | Added "Update unsold stock price" checkbox in the edit form (checked by default) with explanatory text |
| tests/Feature/FifoStockTest.php | Added test proving reprice updates open batches while sold movement history keeps its original price |
| SYSTEM.md | Documented the reprice option |
| FIFO_BATCH_PLAN.md | Documented the reprice behavior |

## Summary
Changing a product's selling price can now optionally update all receipt batches that still have stock. Sold history and zero-stock batches are untouched. Acer PRD-00003's open batch 30 was repriced from ₱30,500 to ₱45,000; POS now shows ₱45,000 for the remaining 3 units.

## Notes
- Verified live in POS: `Acer Aspire 5 Laptop — ₱45,000.00 — 3 pc left`, no "Multiple prices" badge because only one open batch remains.
- 12/12 FIFO tests pass; Pint, scoped PHPStan, `types:check`, `vp check` and production build pass.
- Uncommitted/unpushed.
