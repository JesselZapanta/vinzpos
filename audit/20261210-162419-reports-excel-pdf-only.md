# Audit: Reports export options reduced to Excel and PDF

**Date**: 2026-12-10 16:24:19
**Task**: Remove CSV export from admin reports; keep only Excel and PDF, and simplify the Excel label.

## Files Changed
| File | Changes |
|------|---------|
| app/Http/Controllers/Admin/ReportController.php | Removed the admin CSV `export()` action and the unused `StreamedResponse` import. |
| routes/web.php | Removed `admin.reports.export`. PDF and Excel routes remain. |
| app/Actions/ReportExportFormatter.php | Removed the now-unused `csvValue()` helper and simplified `totalsRow()` to display values only. |
| resources/js/pages/Admin/Reports/ReportToolbar.tsx | Export menu now contains only **Excel** and **PDF**; removed the CSV item, CSV href prop, and the “(themed)” wording. |
| resources/js/pages/Admin/Reports/Index.tsx | Removed the CSV URL/prop and kept Excel/PDF links from the active filters. |
| resources/js/pages/Admin/dashboard.tsx | Dashboard Export button now points to the Excel report instead of the removed admin CSV route. |
| tests/Feature/ReportsTest.php | Removed admin CSV assertions and kept PDF/Excel coverage. |

## Summary
- Admin reports now export only:
  - **Excel** (themed workbook)
  - **PDF** (branded report)
- The Export menu labels are now plain “Excel” and “PDF”.
- The dashboard export shortcut uses the same Excel endpoint with the active period.
- Cashier reports keep their existing CSV endpoint; that surface was not in scope.

## Notes
- `ReportQueries::csv()` and the cashier `reports.export` route remain for the cashier module.
- `npx vp check`, `npm run types:check`, `npm run build`, and Pint pass.
- Pest: `ReportsTest` passes — 8 tests, 98 assertions.
- Chrome-verified the admin Export menu shows exactly Excel and PDF, and the dashboard Export points to `/admin/reports/excel`.
