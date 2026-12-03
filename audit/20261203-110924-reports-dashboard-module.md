# Audit: Reports and Dashboard module for admin and cashier

**Date**: 2026-12-03 11:09:24
**Task**: Implement reports with CSV export and dashboard aggregates for admin and cashier

## Files Changed
| File | Changes |
|------|---------|
| app/Actions/ReportQueries.php | New shared SQL-aggregate service: sales summary, sales by product, sales by cashier, returns, inventory valuation, low stock, stock movements, recent sales/movements and CSV generation |
| app/Http/Controllers/Admin/ReportController.php | New admin controller: index, data, export; seven report types with date filters |
| app/Http/Controllers/Cashier/ReportController.php | New cashier controller: index, data, export; limited to summary/products/returns and scoped to the cashier's own sales |
| app/Http/Controllers/Admin/DashboardController.php | Passes today's summary, low stock, recent sales and recent movements to the page |
| app/Http/Controllers/Cashier/DashboardController.php | Same props scoped to the cashier's own sales; no movement ledger for cashiers |
| routes/web.php | Added six admin/cashier report routes |
| resources/js/pages/Admin/Reports/Index.tsx | Report selector, date filters, dynamic table and CSV export link |
| resources/js/pages/Cashier/Reports/Index.tsx | Same UI with the three cashier-visible reports |
| resources/js/pages/Admin/dashboard.tsx | Replaced placeholders with KPI cards, low stock, recent sales and recent movements |
| resources/js/pages/Cashier/dashboard.tsx | Replaced placeholders with scoped KPI cards, recent sales and low stock |
| resources/js/components/app-sidebar.tsx | Added Reports navigation for admin and cashier |
| resources/js/types/types.ts | Added `ReportColumn`, `ReportResult` and `DashboardData` |
| tests/Feature/ReportsTest.php | 6 new tests covering role access, scoping, void exclusion, refund netting, product/cashier/inventory/low-stock/movement/returns reports, CSV export and validation |

## Summary
Reports are computed with SQL aggregates over the operational tables only — no report-only tables. Voided sales are excluded from gross sales; refunds from `return_items.line_refund` reduce net sales. Admins get all seven reports plus dashboard activity; cashiers get sales summary, sales by product and their own returns, with dashboards scoped to their own sales.

## Notes
- Low stock includes products with zero or negative on-hand at or below reorder level; existing seeded data has 13 such products.
- Verified live for both roles: dashboards render KPI cards and lists; reports pages load data tables and export links; admin session restored after the cashier check.
- 36/36 tests (Reports, Void Sale, Returns, Cashier Returns), Pint, scoped PHPStan, `types:check`, `vp check` and production build pass.
- Uncommitted/unpushed.
