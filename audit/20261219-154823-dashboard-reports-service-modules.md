# Audit: Dashboard and Reports Service Module Integration

**Date**: 2026-12-19 15:48:23
**Task**: Update the dashboard and reports module since new service modules were added.

## Files Changed

| File | Changes |
|------|---------|
| `app/Actions/ReportQueries.php` | Added `serviceJobOverview()`, `serviceBillingSummary(?int $cashierId)`, `recentServiceJobs()`, `recentServiceInvoices(?int $cashierId)`, `serviceJobsReport()`, `serviceInvoicesReport(?int $cashierId)`, plus `activeTechniciansByJob()` and `serviceInvoiceTotalsSubquery()` helpers. |
| `app/Actions/ReportExportFormatter.php` | Added `Service jobs` / `Service invoices` labels and descriptions; added money keys (`total`, `issued_total`, `void_total`), number keys (`jobs`, `open`, `completed`, `unassigned`, `invoices`, `issued`, `voided`), `isDateColumn()`, date formatting for `scheduled_at` / `billed_at` / `created_at`, and KPI sets for both new reports. |
| `app/Actions/ReportExcelExport.php` | Uses `isDateColumn()` for date cells/column widths; wraps text for `title`, `customer`, `technicians`; widths for new report columns. |
| `app/Http/Controllers/Admin/DashboardController.php` | Passes `serviceJobs`, `serviceBilling`, `recentServiceJobs`, `recentServiceInvoices` to the admin dashboard. |
| `app/Http/Controllers/Cashier/DashboardController.php` | Passes `serviceBilling` and `recentServiceInvoices` scoped to the signed-in cashier. |
| `app/Http/Controllers/Admin/ReportController.php` | Accepts `service_jobs` and `service_invoices` report types; builds service jobs report (date filter on `created_at`) and service invoices report (date filter on `billed_at`) with totals/KPIs. |
| `app/Http/Controllers/Cashier/ReportController.php` | Accepts `service_invoices` scoped to the signed-in cashier; returns rows/totals/KPIs. |
| `resources/js/types/types.ts` | Added dashboard service billing/invoice/job types and extended dashboard payload types. |
| `resources/js/pages/Admin/dashboard.tsx` | Added **Service jobs & billing** panel (Open jobs, Unassigned, Issued invoices, Billed total + recent service jobs with status/priority/technicians), service/billed hero pills, and stock movement labels/tones for `service_job_use` and `service_job_return`. |
| `resources/js/pages/Cashier/dashboard.tsx` | Added **Service invoices** panel (issued/voided counts and totals + recent service invoices), hero service bill pill, quick action **Service billing**, and updated copy. |
| `resources/js/components/reports/reports.ts` | Added `service_jobs` and `service_invoices` report definitions/tabs. |
| `resources/js/components/reports/kpis.ts` | Added KPI cards for service jobs (Service jobs, Open jobs, Completed, Unassigned) and service invoices (Invoices, Issued total, Voided invoices, Voided total). |
| `resources/js/components/reports/ReportTable.tsx` | Added money/number/date key handling for new columns; wrapping for new text columns. |
| `resources/js/pages/Admin/Reports/Index.tsx`, `resources/js/pages/Cashier/Reports/Index.tsx` | Updated copy; cashier report tabs include `service_invoices` (no `service_jobs`). |
| `tests/Feature/ReportsTest.php` | Added service data helpers and tests covering admin dashboard/report data + Excel/PDF exports and cashier dashboard/report scoping + exports. |
| `public/build/` | Rebuilt production Vite assets. |
| `deploy-byethost/vinzpos-byethost-upload.zip` | Refreshed package with updated frontend/build/PHP files. |
| `audit/README.md` | Added this audit as the newest entry. |

## Summary

- Admin dashboard now shows a **Service jobs & billing** section with open/unassigned job counts, issued invoice count, billed total, and the five latest service jobs with priority/status/technicians; hero pills summarize open/unassigned services and billed total.
- Cashier dashboard now shows a **Service invoices** panel scoped to the signed-in cashier with issued/voided counts and totals plus recent invoices, a service billing quick action, and a service pill in the hero.
- Admin reports add **Service jobs** (created-date range; job details, status, technicians, schedule, created) and **Service invoices** (billed-date range; invoice, job, customer, cashier, status, billed date, total) with KPI cards and Excel/PDF exports.
- Cashier reports add **Service invoices** scoped to the signed-in cashier with Excel/PDF exports.
- Recent stock movements on the admin dashboard label service job stock movements (`Service job use` / `Service job return`) and tone them appropriately.

## Verification

- `vendor/bin/pint --dirty --format agent` — passed.
- `php artisan test --compact tests/Feature/ReportsTest.php tests/Feature/ServiceBillingTest.php` — 15 passed, 302 assertions (includes the 2 new service report/dashboard tests).
- `npm run types:check` — passed.
- `npm run build` — passed.
- Browser checks (read-only):
  - Admin dashboard: Service panel rendered (`2` total jobs, `0` open, `0` unassigned, `2` issued invoices, `₱51,400.00` billed total); recent jobs list showed `SJ-2026-0002` / `SJ-2026-0001`; hero services/billed pills present; mobile 390px `scrollWidth = 390`.
  - Admin reports: tabs include **Service jobs** and **Service invoices**; Service jobs report showed 2 rows and KPI cards; Service invoices report showed 2 rows with Invoices `2`, Issued total `₱51,400.00`, Voided `0`, Export button; mobile 390px `scrollWidth = 390`.
  - Cashier dashboard: Service invoices panel showed 2 issued invoices / `₱51,400.00` billed / 0 voided, recent `SJB-2026-0002` and `SJB-2026-0001`, Open billing link, hero pill, quick action; mobile 390px `scrollWidth = 390`.
  - Cashier reports: tabs show Sales summary, Sales by product, Service invoices, Returns (no Service jobs); Service invoices report showed 2 rows and KPI cards; mobile 390px `scrollWidth = 390`.
  - Screenshots: `admin-dashboard-services.png`, `admin-dashboard-services-390.png`, `admin-reports-service-invoices.png`, `cashier-dashboard-service-billing.png`, `cashier-dashboard-service-billing-390.png`, `cashier-reports-service-invoices.png` (temp folder).
- Deploy zip refreshed: `tar -tf` exit 0, 11,928 entries, 20.6 MB; manifests match local; zip contains updated queries/controllers/formatter/dashboard/report files.

## Notes

- Service jobs report filters by job `created_at`; service invoices report filters by `billed_at`.
- Cashier service billing metrics, recent invoices, and report rows are filtered server-side by `cashier_id = authenticated cashier`.
- Existing sales, product, cashier, inventory, low stock, movement, and returns reports are unchanged.
- Nothing was committed or pushed.
