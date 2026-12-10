# Audit: Themed Excel report export

**Date**: 2026-12-10 16:08:43
**Task**: Explain why CSV cannot carry colors/formatting, then add a spreadsheet export that matches the system theme.

## Files Changed
| File | Changes |
|------|---------|
| composer.json / composer.lock | Added `phpoffice/phpspreadsheet` v5.12 for styled `.xlsx` files. |
| app/Actions/ReportExcelExport.php | New themed Excel builder: navy header band, yellow accent, colored KPI cards, blue table header, zebra rows, totals row, frozen header, auto-filter, and landscape print setup. |
| app/Http/Controllers/Admin/ReportController.php | Added `excel()`; downloads a generated `.xlsx` with the current filters. |
| routes/web.php | Added `admin.reports.excel`. |
| resources/js/pages/Admin/Reports/ReportToolbar.tsx | Export dropdown now offers Excel (themed), PDF, and CSV (plain data). |
| resources/js/pages/Admin/Reports/Index.tsx | Builds the Excel export URL from the active filters. |
| tests/Feature/ReportsTest.php | New Excel test verifies the MIME type, ZIP/XLSX signature, brand fill, table header fill, and totals fill. |

## Summary
- CSV is plain text and by definition cannot store cell colors, fonts, or borders; that is why the CSV export only has structured metadata and formatted values.
- Added a real Excel export where theme design is possible:
  - Navy `#0B1220` brand header with store name and yellow `#FFD400` accent
  - KPI cards tinted blue, amber, green, and slate
  - Blue `#0B4EA2` table headers with white bold text
  - Alternating `#F7F8F4` row fills, thin borders, right-aligned numeric cells
  - Amber `#FFF4C2` totals row with strong borders
  - Frozen header, auto-filter, column sizing, landscape fit-to-width
  - Currency cells use `₱#,##0.00`; count cells use `#,##0`
- The export menu now clearly separates **Excel report (themed)**, **PDF report**, and **CSV (plain data)** so expectations are explicit.

## Notes
- Verified the workbook with PhpSpreadsheet (fills/headers) and rendered an HTML preview of both the summary and product workbooks to inspect the theme.
- `npx vp check`, `npm run types:check`, `npm run build`, and Pint pass.
- Pest: `ReportsTest` passes — 8 tests, 108 assertions.
- Chrome-verified the 3-option export menu and downloaded both summary and product workbooks.
