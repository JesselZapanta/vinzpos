# Audit: Designed PDF and CSV report exports

**Date**: 2026-12-10 15:48:27
**Task**: Add PDF and CSV exports to reports and make sure both exported files are designed, not raw data dumps.

## Files Changed
| File | Changes |
|------|---------|
| composer.json / composer.lock | Added `dompdf/dompdf` v3.1.6 for server-side PDF generation. |
| app/Actions/ReportExportFormatter.php | New shared formatter: report labels/descriptions, period labels, money/number/date formatting, KPI mapping, totals rows, and CSV cell values. |
| app/Actions/ReportQueries.php | `csv()` now writes a UTF-8 BOM plus optional title/meta rows and a footer, and remains backward compatible for cashier exports. |
| app/Http/Controllers/Admin/ReportController.php | CSV export now emits a designed report layout; new `pdf()` action renders the branded Blade view with Dompdf, A4 landscape, and page numbers. |
| routes/web.php | Added `admin.reports.pdf`. |
| resources/views/reports/pdf.blade.php | New branded PDF layout: dark header, store details, KPI cards, striped data table, totals row, footer, and page numbers. |
| resources/js/pages/Admin/Reports/ReportToolbar.tsx | Replaced the single export button with an Export dropdown offering CSV spreadsheet and PDF report. |
| resources/js/pages/Admin/Reports/Index.tsx | Builds separate CSV and PDF export URLs from the active filters. |
| tests/Feature/ReportsTest.php | Export test now verifies the designed CSV layout, the TOTAL row, PDF content type/signature, and PDF validation. |

## Summary
- Both exports now carry the store brand, report title, period, generated timestamp, currency note, and report metadata.
- PDF exports include KPI cards, a styled table with repeated headers, zebra rows, a highlighted totals row, and page numbering (`Page X of Y`).
- CSV exports include a UTF-8 BOM, title/meta rows, human-readable headers, formatted values, a totals row where applicable, and a generated-by footer.
- The report UI exposes both formats through an Export dropdown; links retain the current report type and date range.
- Dompdf uses DejaVu Sans so the peso sign and special characters render correctly.

## Notes
- PDF is A4 landscape to fit wide reports such as stock movements; verified summary (1 page) and movements (2 pages with repeated headers).
- The dompdf dependency was required for server-side PDFs; no other dependency changes were made.
- `npx vp check`, `npm run types:check`, `npm run build`, and Pint pass.
- Pest: `ReportsTest` passes — 7 tests, 99 assertions.
- Browser-verified the Export menu, downloaded CSV (meta, headers, money values, TOTAL row) and PDFs (summary, products, movements) rendered through Chrome's PDF viewer.
