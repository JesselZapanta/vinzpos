# Audit: Admin Void Sales module

**Date**: 2026-12-03 09:17:10
**Task**: Implement admin-only void sale, with a server-side search input for selecting the sale

## Files Changed
| File | Changes |
|------|---------|
| app/Actions/VoidSale.php | New transactional action: locks the sale, rejects already-voided sales and sales with returns, sets `status = voided`, creates positive `void_reversal` stock movements, and keeps all records |
| app/Http/Controllers/Admin/VoidSaleController.php | New controller with `index`, `getdata`, `search`, `show` and `store`; searches by invoice, customer and sale-item product name/SKU server-side |
| app/Http/Requests/Admin/StoreVoidSaleRequest.php | New form request validating `sale_id` |
| routes/web.php | Added admin-only `/void-sales` routes and the controller import |
| resources/js/pages/Admin/VoidSales/Index.tsx | New page: compact toolbar/list, server-side search input in the void dialog, sale-detail card, sale-items table, Void/View actions, role-aware badges and `Index.layout` breadcrumbs |
| resources/js/components/app-sidebar.tsx | Added "Void Sales" admin nav item |
| resources/js/types/types.ts | Added optional `returns_count` to `Sale` |
| tests/Feature/VoidSaleTest.php | 9 new tests covering access, getdata and server-side search, detail view, stock reversal, return/double-void rejection and validation |

## Summary
Admins can void a completed sale with no returns. Voiding changes status only and writes `void_reversal` movements that restore stock; sale items, payments and history are retained. The form's search input queries the server by invoice number, customer or product, and only shows results after typing.

## Notes
- No `voids` table exists in the spec, so there is no new Eloquent model; the domain operation is the `VoidSale` action over the existing `Sale` model and `StockMovement`.
- Verified live: server-side search fires one request and returns matching invoices; a sale with returns disables Void, a sale without returns enables it; detail card and item table render; no console errors.
- 9/9 new tests pass; Pint, scoped PHPStan, `types:check`, `vp check` and production build pass.
- Cashier cannot access any void endpoint (middleware); all work is uncommitted/unpushed.
