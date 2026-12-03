# Audit: Admin Returns & Refunds module

**Date**: 2026-12-02 19:54:19
**Task**: Implement the Returns & Refunds module for admin, following existing CRUD conventions; forms must search sales by invoice number

## Files Changed
| File | Changes |
|------|---------|
| database/migrations/2026_11_25_022546_create_returns_table.php | Restored `refund_method` and `refund_reference` columns removed from the working tree; they exist in the live schema and committed migration |
| app/Models/SaleReturn.php | New model for `returns` (named `SaleReturn` because `return` is a PHP keyword), with decimal/datetime casts and `sale`, `user`, `items` relations |
| app/Models/ReturnItem.php | New model with decimal/integer casts and `saleReturn`, `saleItem` relations |
| app/Models/Sale.php | Added `returns()` relation |
| app/Models/SaleItem.php | Added `returnItems()` relation |
| app/Actions/CreateReturn.php | New transactional action: locks sale and items, enforces `quantity <= sold − already returned`, uses original `unit_price` for immutable `line_refund`, creates `RET-YYYYMMDD-####`, refund fields, and positive `return` stock movements |
| app/Http/Requests/Admin/StoreReturnRequest.php | New form request validating sale, reason, refund method/reference and item lines |
| app/Http/Controllers/Admin/ReturnController.php | New controller: `index`, `getdata`, `sales` (invoice search), `sale` (remaining quantities), `show`, `store` |
| routes/web.php | Added admin-only `returns` routes |
| resources/js/pages/Admin/Returns/Index.tsx | New admin page: filters, paginated table, detail dialog, and create dialog with debounced invoice-number search, returnable items, refund method/reference |
| resources/js/components/app-sidebar.tsx | Added "Returns & Refunds" admin nav item |
| resources/js/types/types.ts | Added refund/return types and returnable sale types |
| tests/Feature/ReturnsTest.php | 9 new Pest feature tests covering access, invoice search, remaining quantities, refund details, stock restoration, over-return and void rejection, validation, filters and detail view |

## Summary
Built Returns & Refunds as one admin module: a return document carries the refund method/reference and total, its items copy the original sale-item unit price, and stock is restored with `type=return` movements. The create form searches completed sales by invoice number before showing returnable items and refund fields.

## Notes
- Refund method/reference columns were missing from the working-tree migration but present in the live MySQL schema and HEAD; restoring them keeps fresh installs consistent.
- Model is `SaleReturn` (table `returns`) because `Return` is a reserved PHP keyword.
- Verified live: page loads with sidebar entry, invoice search returns matching sales, selecting one shows item rows with remaining quantities and refund inputs; no browser console errors.
- 9/9 new tests and 7/7 Sales History tests pass; Pint, scoped PHPStan, `types:check`, `vp check` and production build pass.
- Cashier return UI was intentionally out of scope for this task; admin-only routes are enforced by middleware.
