# Audit: Move sale options out of getdata and clean up returns spec

**Date**: 2026-12-02 21:31:06
**Task**: Stop getdata() from loading all completed sales on every list fetch, and remove refund_method / refund_reference from SYSTEM.md

## Files Changed
| File | Changes |
|------|---------|
| app/Http/Controllers/Admin/ReturnController.php | `getdata()` now returns only `returns`; added `sales()` endpoint returning completed sale options for the combobox |
| routes/web.php | Restored `GET /admin/returns/sales` named `returns.sales` |
| resources/js/pages/Admin/Returns/Index.tsx | Removed `setSales` from `getreturns()`; added `loadSales()` called once when Add Return opens |
| tests/Feature/ReturnsTest.php | Assert getdata has no `sales` key; sale-option test now uses `returns.sales`; cashier forbidden test covers the new route |
| SYSTEM.md | Removed `refund_method` and `refund_reference` rows from the `returns` schema table |

## Summary
The returns list no longer fetches every completed sale on each search or pagination change. Sale options are fetched once when the Add Return dialog opens, keeping the PO-style `SearchableSelect` behavior. The spec document now matches the removed refund columns.

## Notes
- Verified live: `/admin/returns/getdata` response has only the `returns` key; opening Add Return loads the sale combobox with invoice options; no console errors.
- 9/9 Returns tests pass; Pint, scoped PHPStan, `types:check`, `vp check` and production build pass.
- The forward migrations that dropped the two refund columns are still absent from disk; local DB and fresh installs are correct, but other already-migrated environments would need the columns dropped.
