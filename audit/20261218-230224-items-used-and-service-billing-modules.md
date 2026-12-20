# Audit: Implement Items Used on a Job and Cashier Service Billing Modules

**Date**: 2026-12-18 23:02:24
**Task**: Implement two normalized modules: items used on a service job (technician side with stock) and service billing (cashier side). Edit existing migrations for added columns/enums and keep one migration per new table.

## Files Changed

| File | Changes |
|------|---------|
| `database/migrations/2026_11_25_000013_5_create_service_job_items_table.php` | New single migration for `service_job_items` (`service_job_id`, `product_id`, `quantity`, `created_by`, timestamps; unique job/product; placed before stock movements so fresh FK creation works). |
| `database/migrations/2026_11_25_000014_create_stock_movements_table.php` | Edited existing migration: added nullable `service_job_item_id` FK to `service_job_items` (`restrictOnDelete`) and enum types `service_job_use`, `service_job_return`. |
| `database/migrations/2026_12_18_144801_create_service_invoices_table.php` | New single migration for billing header (`invoice_number` unique, job/cashier FKs, status, billed/void fields, notes). |
| `database/migrations/2026_12_18_144803_create_service_invoice_items_table.php` | New single migration for invoice lines (`service_invoice_id`, nullable `service_job_item_id`, description, quantity, unit price, discount; unique name shortened for MySQL). |
| `database/migrations/2026_12_18_144806_create_service_invoice_payments_table.php` | New single migration for invoice payments (`service_invoice_id`, cashier, method, amount, reference, paid_at). |
| `app/Models/ServiceJobItem.php` | New model with product, job, creator, stock movements, invoice items relations. |
| `app/Models/ServiceInvoice.php` | New model with job, cashier, voidedByUser, ordered items, ordered payments relations. |
| `app/Models/ServiceInvoiceItem.php` | New model with derived `line_total` accessor (not stored in DB). |
| `app/Models/ServiceInvoicePayment.php` | New model with invoice and cashier relations. |
| `app/Models/StockMovement.php` | Added `service_job_item_id` fillable and `serviceJobItem()` relation. |
| `app/Models/ServiceJob.php` | Added `items()` (quantity > 0, ordered) and `invoices()` relations. |
| `app/Actions/StockLedger.php` | Added `consumeForJobItem()` and `restoreForJobItem()` FIFO batch methods with `service_job_use` / `service_job_return` movements; restore groups consumed quantities by batch. |
| `app/Http/Requests/Technician/StoreServiceJobItemRequest.php` | Product/quantity validation for adding job items. |
| `app/Http/Requests/Technician/UpdateServiceJobItemRequest.php` | Quantity validation for adjusting job items. |
| `app/Http/Requests/Cashier/StoreServiceInvoiceRequest.php` | Validation for invoice job, notes, part lines, and fee lines. |
| `app/Http/Requests/Cashier/StoreServiceInvoicePaymentRequest.php` | Validation for payment method, amount, reference. |
| `app/Http/Controllers/Technician/JobItemsController.php` | New APIs: product search with on-hand, add item (consume FIFO), adjust quantity (consume/restore delta), remove item (restore + quantity 0); restricted to actively assigned technicians and open jobs. |
| `app/Http/Controllers/Technician/JobsController.php` | Job detail response now includes `items.product`. |
| `app/Http/Controllers/Admin/ServiceJobController.php` | Admin detail query now includes `items.product` and `items.creator`. |
| `app/Http/Controllers/Cashier/ServiceBillingController.php` | New billing APIs: page, jobs/invoices tab data with stats, job detail, create invoice, invoice detail, record payments, void; derived totals/balances; guards duplicate active invoice, cancelled jobs, item membership/quantity/discount, overpayment, paid-invoice void. |
| `routes/web.php` | Added technician product search + job item routes and cashier service-billing routes. |
| `resources/js/types/types.ts` | Added `ServiceJobItem`, product search result, invoice/item/payment types; extended `ServiceJob` with items/items_count/invoices. |
| `resources/js/pages/Technician/Jobs/TechnicianJobItems.tsx` | New item section: read-only list or searchable product picker with quantity/Add and remove action. |
| `resources/js/pages/Technician/Jobs/TechnicianJobDialog.tsx` | Integrated `TechnicianJobItems` in the job detail dialog. |
| `resources/js/pages/Admin/ServiceJob/ServiceJobViewDialog.tsx` | Added read-only Items used section. |
| `resources/js/pages/Cashier/ServiceBilling/Index.tsx` | New cashier Service Billing page with stats, Jobs to bill / Invoices tabs, search, filters, pagination, and actions. |
| `resources/js/pages/Cashier/ServiceBilling/CreateServiceInvoiceDialog.tsx` | New bill dialog: selectable used items with qty/unit price, dynamic fee lines, notes, computed total. |
| `resources/js/pages/Cashier/ServiceBilling/ServiceInvoiceDialog.tsx` | New invoice dialog: lines, totals/paid/balance, payments, payment form, two-step void confirmation. |
| `resources/js/components/app-sidebar.tsx` | Added Cashier `Service → Service Billing` sidebar link. |
| `tests/Feature/ServiceJobItemsTest.php` | New tests for FIFO add/adjust/remove, guards, product search, permissions. |
| `tests/Feature/ServiceBillingTest.php` | New tests for invoice creation/totals, no stock movement, payments/overpayment, void/re-bill, guards and role protection. |
| `public/build/` | Rebuilt production Vite assets. |
| `deploy-byethost/vinzpos-byethost-upload.zip` | Refreshed build, app, routes, migrations, seeders, and JS source. |
| `deploy-byethost/vinzpos-database.sql` | Regenerated dump with new tables and stock movement column/enum. |
| `audit/README.md` | Added this audit as the newest entry. |

## Summary

### Module 1 — Items used on a job

- Technician **My Jobs / All Jobs** detail dialog has an **Items used** section.
- Assigned technicians can search active products by name/SKU/barcode, see on-hand stock, add quantities, adjust quantity via API (`PUT`), and remove an item.
- Stock is consumed FIFO via `stock_movements` (`service_job_use`, negative quantities) linked by `service_job_item_id`; removing/reducing restores original batches (`service_job_return`, positive quantities).
- Completed/cancelled jobs lock item changes (400); non-assigned technicians get 404.
- Admin Service Job view shows items used read-only.
- No product name/SKU/cost is copied onto stock movements; product is derived through batch/item.

### Module 2 — Cashier Service Billing

- New cashier sidebar: **Service → Service Billing** at `/cashier/service-billing`.
- Page tabs:
  - **Jobs to bill** — search, All/Unbilled/Billed filter, item count, job status, Bill job / View bill action.
  - **Invoices** — search, All/Issued/Void filter, job/cashier/total/balance/status, open invoice action.
- Stats: Service jobs, Billed jobs, Issued invoices, Collected (from payment sum).
- Create invoice:
  - Bills used job items (all checked by default; editable billed qty and unit price) plus optional multiple manual fee lines.
  - Derived invoice total preview; notes; creates `SJB-YYYY-0001` invoice number.
  - No stock movement is created at billing.
  - Guards: cancelled job, existing issued invoice, item from another job, quantity over used quantity, discount over line subtotal, no lines.
- Invoice dialog:
  - Lines, derived total/paid/balance, payment history.
  - Partial/full payments via cash/GCash/Maya/card/bank transfer; overpayment rejected.
  - Void allowed only for unpaid issued invoices; voided invoices cannot accept payments; job can be re-billed after void.

## Verification

- `php artisan test --compact tests/Feature/ServiceTypeManagementTest.php tests/Feature/ServiceJobManagementTest.php tests/Feature/ServiceJobItemsTest.php tests/Feature/ServiceBillingTest.php tests/Feature/TechnicianJobsTest.php tests/Feature/TechnicianDashboardTest.php` — **32 passed, 452 assertions**.
- `npm run types:check` — passed.
- `npm run build` — passed.
- `vendor/bin/pint --dirty --format agent` — passed.
- Read-only browser check:
  - Cashier `/cashier/service-billing` loaded with sidebar link, 4 stats cards, tabs, 1 existing job row, and Bill job action.
  - Bill dialog opened for the existing job with items empty state, Add fee line, notes, invoice total, and Create invoice.
  - Mobile 390px billing page: `innerWidth = 390`, `scrollWidth = 390`.
  - Technician `/technician/jobs` dialog showed Items used section and product search; searching `ASUS` displayed `ASUS Prime B450M Motherboard` (Stock 12, Add) and `ASUS Vivobook 15 Laptop` (Stock 5, Add).
  - Existing user job data was not modified during browser verification.
- Local migration/schema updates applied: `service_job_items`, `service_invoices`, `service_invoice_items`, `service_invoice_payments` created; local `stock_movements` altered with `service_job_item_id` + new enum values.
- Deploy zip check: `tar -tf` exit 0, 11,926 entries, 20.6 MB; manifests match local; all new migrations/controllers/pages/route helpers present.
- SQL dump includes all 4 new tables and `stock_movements.service_job_item_id`.

## Notes

- One migration per new table; existing `stock_movements` migration was edited for the added FK column/enum instead of creating an alter migration. `service_job_items` migration is timestamped before `stock_movements` so fresh migration creates the FK target first.
- Derived values (line total, invoice total, paid total, balance) are computed, not stored.
- No PHP/DB normalization-breaking snapshot fields were added to billing lines; product data is resolved through `service_job_items → products`, customer through `service_jobs → customers`.
- Nothing was committed or pushed.
