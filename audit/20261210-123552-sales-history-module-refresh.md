# Audit: Sales history module refresh

**Date**: 2026-12-10 12:35:52
**Task**: Bring the admin Sales History module to the same standard as the other refreshed modules while preserving receipt printing.

## Files Changed
| File | Changes |
|------|---------|
| app/Http/Controllers/Admin/SalesHistory.php | `getdata` now returns directory `stats` (total, completed, voided, revenue) scoped to the active filters. |
| resources/js/pages/Admin/SalesHistory/Index.tsx | Rewritten as a page shell: hero with stat cards, filtered fetch/debounce logic, filter and pagination state, and the sale view dialog. |
| resources/js/pages/Admin/SalesHistory/SaleTable.tsx | New component: search, status, cashier, and date filters, responsive table, skeletons, empty state, pagination, and view action. |
| resources/js/pages/Admin/SalesHistory/SaleViewDialog.tsx | New detail dialog with the two-column items/summary layout, print receipt markup, and Print receipt button. |
| resources/js/pages/Admin/SalesHistory/utils.ts | Shared cashier/customer/date formatters and sale status styling. |
| tests/Feature/SalesHistoryTest.php | Filter tests now also assert the stats payload, including filtered revenue. |

## Summary
- Sales history now uses the shared layout: `Index.tsx` page shell + `SaleTable` + `SaleViewDialog`.
- Hero stats: total sales, completed, voided, and revenue. Stats follow the current search, status, cashier, and date filters.
- Filters moved into the table toolbar and use the standard shadcn selects and h-10 inputs, with a clear action.
- The table is mobile-first: Invoice + Actions with date, customer, cashier, item count, total, and status dot on phones; Items/Total/Status from `sm`; Customer from `md`; Cashier from `lg`; Date from `xl`.
- The detail dialog keeps the sale items table, totals, payment amount, and receipt printing. On mobile the item list expands naturally and the dialog scrolls as a whole; the compact items table no longer scrolls horizontally on desktop.

## Notes
- Receipt printing still renders `.print-receipt` for `window.print()`; the markup is unchanged apart from living in the dialog component.
- Verified with `npx vp check`, `npm run types:check`, `npm run build`, and Pint.
- Pest: `SalesHistoryTest` passes — 7 tests, 37 assertions.
- Browser-verified: stats load, the view dialog shows items and totals, the print button/receipt block exist, status filtering and clearing work (stats update with the filter), and the table/dialog fit at 1440px, 390px, and 320px without overflow.
