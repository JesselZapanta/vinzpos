# Audit: Printable Service Invoice and Payment Recording Removal

**Date**: 2026-12-19 14:41:12
**Task**: Add a POS-style printable service invoice and remove Record payment (method and reference as well), deleting/editing the payment migration instead of adding a new one with no backfill.

## Files Changed

| File | Changes |
|------|---------|
| `database/migrations/2026_12_18_144806_create_service_invoice_payments_table.php` | Deleted the payment table migration (no new migration created, no backfill). |
| `app/Models/ServiceInvoicePayment.php` | Deleted. |
| `app/Http/Requests/Cashier/StoreServiceInvoicePaymentRequest.php` | Deleted. |
| `app/Models/ServiceInvoice.php` | Removed the `payments()` relationship. |
| `app/Http/Controllers/Cashier/ServiceBillingController.php` | `index()` now passes store receipt settings to Inertia; stats replace `collected` with `voided`; removed `storePayment()`; `void()` no longer checks payments; removed payment relations from `invoiceRelations()`; `hydrateInvoice()` now only adds derived `total`. |
| `routes/web.php` | Removed `POST /cashier/service-billing/{id}/payments`. |
| `resources/js/types/types.ts` | Removed `ServiceInvoicePaymentMethod`, `ServiceInvoicePayment`, and `paid_total`/`balance`/`payments` from `ServiceInvoice`. |
| `resources/js/pages/Cashier/ServiceBilling/Index.tsx` | Accepts `store` prop and passes it to the invoice dialog; stats card `Collected` replaced with `Voided invoices` (Ban icon); updated billing copy; removed Balance line from invoice total column. |
| `resources/js/pages/Cashier/ServiceBilling/ServiceInvoiceDialog.tsx` | Removed payment form/state/history/method/reference/amount inputs, paid/balance summary, payment imports; added **Print invoice** button (`window.print()`) and POS-style `.print-receipt` thermal block with store header/address/TIN/contact, title, VOID marker when voided, invoice number/date/job/customer/service/cashier, item lines with discounts, total, notes, receipt footer; issued invoices can be voided regardless of payments. |
| `tests/Feature/ServiceBillingTest.php` | Removed the payment-recording test and payment references; asserts responses omit payments/paid_total/balance; checks `stats.voided`, double-void rejection, void + re-bill flow. |
| Local database (`vinzpos`) | Dropped `service_invoice_payments` (contained 2 payment rows) and removed the payment migration row; existing service invoices preserved as issued. |
| `deploy-byethost/vinzpos-database.sql` | Regenerated from local DB: 33 tables, no `service_invoice_payments` table or migration row. |
| `public/build/` | Rebuilt production Vite assets. |
| `deploy-byethost/vinzpos-byethost-upload.zip` | Refreshed package with updated frontend/build/controller/routes and removed payment files. |
| `audit/README.md` | Added this audit as the newest entry. |

## Summary

- Service invoices now print through the same print pipeline as POS receipts: hidden `.print-receipt` block visible only under `@media print`, 57mm receipt width, and a **Print invoice** action in the invoice dialog.
- Record payment is fully removed: no payment route, controller, request, model, table, migration, types, UI form, payment history, or paid/balance totals.
- Invoice totals remain derived from invoice lines; `Void invoice` is available for issued invoices.
- Service billing stats now show **Service jobs**, **Billed jobs**, **Issued invoices**, and **Voided invoices**.

## Verification

- `vendor/bin/pint --dirty --format agent` — passed.
- `php artisan test --compact tests/Feature/ServiceBillingTest.php` — 3 passed, 76 assertions.
- `npm run build` — passed.
- `npm run types:check` — passed.
- Browser check (read-only on existing invoice `SJB-2026-0001`):
  - Service Billing page shows **Voided invoices** instead of **Collected**.
  - Invoice dialog has no Record payment, payment inputs, Paid, Balance, or Payments section.
  - **Print invoice** button: desktop `135×40px`, mobile `308×44px`; mobile 390px dialog `358px`, `scrollWidth = 390`.
  - Print media: `.print-receipt` `display: block`, `visibility: visible`, width `215px` (~57mm), height `467px`, dialog visibility hidden, white background.
  - Printed receipt includes `Vinz Computer Store`, address/TIN/contact, `Service Invoice`, invoice/job/customer/service/cashier, item lines, **Total ₱44,550.00**, and receipt footer — no payment text.
  - Screenshots: `service-invoice-dialog.png`, `service-invoice-dialog-390.png`, `service-invoice-print.png` (temp folder).
- `php artisan route:list --path=cashier/service-billing` — 6 routes, no payment route.
- Deploy zip refreshed: `tar -tf` exit 0, 11,928 entries, 20.6 MB; manifests match local; payment model/request/migration absent; zip dialog has print block and no Record payment; controller has store settings and no payments; routes lack payments endpoint.
- Local DB final check: `service_invoice_payments` absent; invoices 1 and 2 remain `issued`.

## Notes

- Deleting the payments migration/table removes the two locally recorded payments with no backfill, as requested.
- `deploy-byethost/vinzpos-database.sql` was regenerated with `mysqldump -u root --skip-comments vinzpos` after dropping the table and migration row.
- Existing service job/invoice records were not modified during browser verification.
- Nothing was committed or pushed.
