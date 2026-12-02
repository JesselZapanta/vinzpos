# Audit: Show on-hand stock in Products table

**Date**: 2026-12-01 09:48:20
**Task**: Add a subquery in ProductController::getdata() summing stock_movements.quantity per product and display `on_hand` in the Products table

## Files Changed
| File | Changes |
|------|---------|
| app/Http/Controllers/Admin/ProductController.php | `getdata()` now adds a correlated subquery selecting `COALESCE(SUM(quantity), 0)` from `stock_movements` as `on_hand`, with an integer cast |
| resources/js/pages/Admin/Product/Index.tsx | Added a `Stock` column after `Price`, rendering `product.on_hand ?? 0`; updated both table colSpans from 10 to 11 |
| resources/js/types/types.ts | Added optional `on_hand: number` to the `Product` type |

## Summary
Products now display current stock alongside their reorder level. The value is derived from the existing `stock_movements` ledger via a correlated subquery, so no migration or `stock_quantity` column was needed. Verified by executing the query against the database and confirming values are returned.

## Notes
- `npm run types:check` and `npm run build` pass; Pint passes.
- PHPStan reports five pre-existing "missing return type" errors on all `ProductController` methods; none were introduced by this change and they were left untouched.
- `on_hand` is optional in the `Product` type because other endpoints (e.g. product lists in forms) still return products without it; the table falls back to `0`.
- The temporary verification script used to test the Eloquent query was deleted.
