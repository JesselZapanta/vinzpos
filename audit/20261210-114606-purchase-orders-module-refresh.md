# Audit: Purchase orders module refresh

**Date**: 2026-12-10 11:46:06
**Task**: Bring the admin Purchase Orders module to the same standard as Users, Suppliers, and the catalog modules while preserving the PO workflow and stock receiving.

## Files Changed
| File | Changes |
|------|---------|
| app/Http/Controllers/Admin/PurchaseOrderController.php | `getdata` now filters by status and returns directory `stats` (total, draft, ordered, received, cancelled). |
| resources/js/components/searchable-select.tsx | Added an optional `className` prop so the trigger can match the h-10 form fields. |
| resources/js/pages/Admin/PurchaseOrder/Index.tsx | Rewritten as a page shell: hero with live stat cards, fetch/debounce logic, status filter and pagination state, plus orchestration for the form, view, and receive dialogs. |
| resources/js/pages/Admin/PurchaseOrder/PurchaseOrderTable.tsx | New component: search and shadcn status filter, PO/supplier/items/total/status/created columns, skeletons, empty state, pagination, action menu, and delete confirmation. |
| resources/js/pages/Admin/PurchaseOrder/PurchaseOrderFormDialog.tsx | New create/edit dialog with supplier and product searchable selects, line item rows, totals, notes, and validation errors. |
| resources/js/pages/Admin/PurchaseOrder/PurchaseOrderViewDialog.tsx | New detail dialog with status, dates, line items, total, notes, and cancel/receive actions. |
| resources/js/pages/Admin/PurchaseOrder/ReceiveStockDialog.tsx | New receiving dialog with per-item selling prices, validation, and refresh callback. |
| tests/Feature/PurchaseOrderManagementTest.php | New feature tests for status filtering/stats and the draft-only delete guard. |

## Summary
- Purchase orders now use the shared layout: `Index.tsx` page shell + table + dedicated form, view, and receive dialogs.
- Directory stats: total orders, draft, ordered, and received (cancelled stays available through the status filter).
- The table keeps the existing workflow: view, edit drafts, mark drafts as ordered, receive stock for draft/ordered POs, cancel, and delete drafts only. Delete now opens a confirmation dialog.
- The form keeps the searchable supplier/product selects, add/remove line items, quantity and unit cost, computed order total, and notes.
- The receive dialog keeps the per-item selling price confirmation used by the stock ledger and blocks receiving until every price is filled.
- The table is mobile-first: PO Number + Actions with supplier, total, item count, date, and status dot on phones; Items/Total/Status from `sm`; Supplier from `md`; Created from `lg`. At 390px and 320px the table fits without horizontal scroll and the action menu stays visible.

## Notes
- Only draft orders show Edit and Delete, matching the backend rules; ordered/received/cancelled orders only expose valid actions.
- Browser verification covered create, view, edit (quantity and total update), delete confirmation, the ordered-order action menu, opening the receive dialog with prefilled selling prices (cancelled without mutating stock), status filtering/clearing, and mobile layouts.
- `npx vp check`, `npm run types:check`, `npm run build`, and Pint pass.
- Pest: purchase order, receiving, and supplier suites pass — 6 tests, 33 assertions.
