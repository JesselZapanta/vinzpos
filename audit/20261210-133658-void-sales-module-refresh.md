# Audit: Void sales module refresh

**Date**: 2026-12-10 13:36:58
**Task**: Bring the admin Void Sales module to the same standard as the other refreshed modules while preserving voiding and void reversal.

## Files Changed
| File | Changes |
|------|---------|
| app/Http/Controllers/Admin/VoidSaleController.php | `getdata` now returns directory `stats` (total voided, voided amount, units voided, reversible count). |
| resources/js/pages/Admin/VoidSales/Index.tsx | Rewritten as a page shell: hero with stat cards, fetch/debounce logic, search and pagination state, plus new/detail dialog orchestration. |
| resources/js/pages/Admin/VoidSales/VoidSaleTable.tsx | New component: search toolbar, responsive voided-sales table, returns status, skeletons, empty state, pagination, view and reverse actions. |
| resources/js/pages/Admin/VoidSales/NewVoidDialog.tsx | New void dialog with server-side sale search, sale details, items, and confirmation. |
| resources/js/pages/Admin/VoidSales/VoidSaleDetailDialog.tsx | New detail/reverse dialog with sale details, items, and the reverse confirmation. |
| resources/js/pages/Admin/VoidSales/DetailCard.tsx | Shared detail card used by both dialogs. |
| resources/js/pages/Admin/VoidSales/utils.ts | Shared customer/cashier/date formatters. |
| tests/Feature/VoidSaleTest.php | Voided-sale listing test now also asserts the stats payload. |

## Summary
- Void sales now use the shared layout: `Index.tsx` page shell + `VoidSaleTable` + new/detail dialogs.
- Hero stats: total voided sales, voided amount, units voided, and reversible count.
- The void flow is preserved: search completed sales only, review the sale and items, then confirm the void. Reversible only while no returns exist.
- The detail dialog keeps the sale details and item lines; the reverse mode requires confirmation and restores the sale to completed while deducting restored stock.
- The reverse action is disabled in the table when a sale has returns, matching the backend guard.
- The table is mobile-first: Invoice + Actions with date, customer, cashier, item count, total, and returns flag on phones; Items/Total/Returns from `sm`; Customer from `md`; Cashier from `lg`; Date from `xl`.
- At 390px and 320px the table fits without horizontal scroll, and both view and reverse actions stay visible.

## Notes
- The dev database had no voided sales, so visual verification used a temporary voided-sale record (no stock movements) that was deleted afterward.
- The new void dialog was verified through search, sale selection, and detail display, then cancelled without voiding; the reverse dialog was verified and cancelled without reversing.
- Verified with `npx vp check`, `npm run types:check`, `npm run build`, and Pint.
- Pest: `VoidSaleTest` passes — 12 tests, 72 assertions.
