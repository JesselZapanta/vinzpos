# Audit: Per-batch price editing

**Date**: 2026-12-03 20:03:08
**Task**: Let admins set a different selling price per open batch so 1 old unit can stay at ₱65,000 while 3 new units are ₱85,000

## Files Changed
| File | Changes |
|------|---------|
| app/Actions/StockLedger.php | Added `openBatchesForProduct()` and `repriceBatch()`; single-batch reprice validates ownership and remaining stock |
| app/Http/Controllers/Admin/ProductController.php | Added `batches()` endpoint; product update applies `batch_prices` when the bulk reprice checkbox is unchecked |
| app/Http/Requests/Admin/UpdateProductRequest.php | Added validation for `batch_prices.*.batch_id` and `.unit_price` |
| routes/web.php | Added `GET /admin/products/{id}/batches` |
| resources/js/pages/Admin/Product/Index.tsx | Edit dialog loads open batches and shows quantity, cost, received date and an editable price per batch; payload sends `batch_prices` |
| tests/Feature/FifoStockTest.php | Added test that repricing one batch leaves the other open batch unchanged |
| SYSTEM.md / FIFO_BATCH_PLAN.md | Documented per-batch pricing |

## Summary
The product edit dialog now supports selective repricing. With the bulk checkbox unchecked, each open batch has its own price input. Acer batch 34 remains ₱65,000 (1 unit) and batch 37 was set to ₱85,000 (3 units).

## Notes
- Verified live: POS card shows `1 pc @ ₱65,000.00` and `3 pc @ ₱85,000.00`.
- 13/13 FIFO tests pass; Pint, scoped PHPStan, `types:check`, `vp check` and build pass.
- Uncommitted/unpushed.
