# Audit: Single-column Returns dialogs with Purchase-Order-style sale select

**Date**: 2026-12-02 20:18:38
**Task**: Make the Returns dialogs one column and replace the inline recent-sales list with the same combobox used by the Purchase Orders product select

## Files Changed
| File | Changes |
|------|---------|
| resources/js/pages/Admin/Returns/Index.tsx | Both create and detail dialogs are single-column (`space-y-4`) at the retained `sm:max-w-4xl` width; removed the search box and inline sale results; added `SearchableSelect` wired to sale options from `getdata` with `searchPlaceholder="Search invoice number..."`; removed `saleSearch` / `searchingSales` state and the related debounced request |
| app/Http/Controllers/Admin/ReturnController.php | `getdata()` now returns completed sale options alongside returns; removed the unused `sales()` search endpoint |
| routes/web.php | Removed `GET /admin/returns/sales`; kept `GET /admin/returns/sales/{id}` for loading returnable items |
| tests/Feature/ReturnsTest.php | Replaced the endpoint search test with a `getdata` sale-options test that also checks voided sales are excluded; updated the cashier forbidden assertion |

## Summary
The Add Return form no longer shows recent sales up front. It uses the same `SearchableSelect` combobox as the Purchase Orders product field, filtering by invoice number when opened. Both dialogs are now single-column while keeping the wider 896 px dialog.

## Notes
- Verified live: no invoice list rendered before opening the combobox, all completed sales available in the dropdown, searching `INV-20261202-0038` selects the sale and loads its items, dialog width 896 px with zero CSS grids, no console errors.
- 9/9 Returns tests pass; Pint, scoped PHPStan, `types:check`, `vp check` and production build pass.
