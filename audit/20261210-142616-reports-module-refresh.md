# Audit: Reports module refresh

**Date**: 2026-12-10 14:26:16
**Task**: Improve the admin Reports module and bring it to the same standard as the other refreshed modules.

## Files Changed
| File | Changes |
|------|---------|
| app/Http/Controllers/Admin/ReportController.php | Summary adds an average sale; every report now returns totals (products, cashiers, returns, low stock, movements) for KPI cards. |
| app/Http/Controllers/Cashier/ReportController.php | Kept the cashier report API consistent: summary adds an average sale and products/returns return totals. |
| resources/js/pages/Admin/Reports/Index.tsx | Rewritten page shell with hero, report tabs, date toolbar, KPI cards, debounced fetching, and CSV export link. |
| resources/js/pages/Admin/Reports/reports.ts | Report definitions, icons, date preset helpers, active preset detection, and range labels. |
| resources/js/pages/Admin/Reports/ReportTypeTabs.tsx | New scrollable report-type tab bar with icons. |
| resources/js/pages/Admin/Reports/ReportToolbar.tsx | New date range inputs, preset chips, and export action; inventory/low stock show a current-snapshot notice instead. |
| resources/js/pages/Admin/Reports/ReportKpis.tsx | New KPI cards used by every report type. |
| resources/js/pages/Admin/Reports/ReportTable.tsx | New generic report table with money/date/number formatting, alignment, skeleton loading, mobile scroll hint, and empty state. |
| tests/Feature/ReportsTest.php | Extended coverage for summary average and the new totals payloads. |

## Summary
- Reports now open on a shared hero + report workspace with:
  - Scrollable report tabs (summary, products, cashiers, inventory, low stock, movements, returns)
  - Date presets: Today, 7 days, 30 days, This month, All time
  - KPI cards tailored to each report
  - CSV export using the active filters
- The table formats money with ₱, dates with locale formatting, and numbers with separators; numeric columns are right-aligned.
- Inventory and low-stock reports are treated as current snapshots: the date inputs are replaced with a notice because those queries ignore dates.
- Backend totals now power the KPI cards instead of being computed in the browser.
- Mobile-first: KPI cards stack values under labels so amounts never truncate, tabs scroll horizontally, the toolbar wraps, and wide tables scroll horizontally with a hint.

## Notes
- Report data fetching is debounced at 250ms and cancels stale responses.
- The cashier report API gained the same totals shape for consistency; its page was not redesigned in this task.
- Verified with `npx vp check`, `npm run types:check`, `npm run build`, and Pint.
- Pest: `ReportsTest` passes — 7 tests, 86 assertions.
- Browser-verified: summary KPIs/table, 7-day preset, product/inventory/low-stock/returns tabs, current-snapshot mode, export link params, KPI amounts on 390px/320px, and no horizontal page overflow.
