# Audit: Add Nullable Customer Contact for Service Jobs Only

**Date**: 2026-12-17 19:49:58
**Task**: Edit the customers migration file to add nullable `contact`; only use/require this field on the New service job customer input, not on POS.

## Files Changed

| File | Changes |
|------|---------|
| `database/migrations/2026_11_25_000004_create_customers_table.php` | Added nullable `contact` string(100) column after `tin`. |
| `app/Models/Customer.php` | Added `contact` to fillable fields. |
| `app/Http/Requests/Admin/StoreServiceJobRequest.php` | Added `customer.contact` nullable validation and included it in allowed customer keys. |
| `app/Http/Requests/Admin/UpdateServiceJobRequest.php` | Added `customer.contact` nullable validation and included it in allowed customer keys. |
| `app/Http/Controllers/Admin/ServiceJobController.php` | Normalizes/saves customer `contact`; compares contact when deciding whether to keep or recreate the customer on update; includes `contact` in admin customer selects. |
| `app/Http/Controllers/Technician/DashboardController.php` | Includes customer `contact` in loaded customer fields. |
| `app/Http/Controllers/Technician/JobsController.php` | Includes customer `contact` in loaded customer fields. |
| `resources/js/types/types.ts` | Added optional `contact` on `Customer` type. |
| `resources/js/pages/Admin/ServiceJob/ServiceJobFormDialog.tsx` | Added full-width `Contact (optional)` input below TIN with placeholder `Phone or email`; sends `customer.contact` on create/edit. |
| `resources/js/pages/Admin/ServiceJob/ServiceJobViewDialog.tsx` | Displays customer contact when present. |
| `resources/js/pages/Technician/Jobs/TechnicianJobDialog.tsx` | Displays customer contact when present. |
| `tests/Feature/ServiceJobManagementTest.php` | Added contact save/display/update-change assertions. |
| `public/build/` | Rebuilt production Vite assets. |
| `deploy-byethost/vinzpos-byethost-upload.zip` | Refreshed build, migrations, app, routes, seeders, and JS source. |
| `deploy-byethost/vinzpos-database.sql` | Regenerated dump with `customers.contact`. |
| `audit/README.md` | Added this audit as the newest entry. |

## Summary

- `customers.contact` is nullable (`varchar(100) NULL`) and added in the customers migration file.
- Local database updated with `ALTER TABLE customers ADD COLUMN contact VARCHAR(100) NULL AFTER tin`.
- Service job Customer details now shows:
  - Row 1: Last name + First name (2 columns)
  - Row 2: TIN (optional) full width
  - Row 3: Contact (optional) full width
- Contact is optional on the service job form, sent as `customer.contact` on create/edit.
- Editing a customer’s contact along with other customer details creates a new linked customer record, preserving old history.
- POS was not changed: no contact input in POS and no contact fields sent by POS.
- Existing POS customer validation still only allows `first_name`, `last_name`, `tin`.

## Verification

- `php artisan test --compact tests/Feature/ServiceJobManagementTest.php tests/Feature/TechnicianJobsTest.php tests/Feature/TechnicianDashboardTest.php` — **18 passed, 214 assertions**.
- `npm run types:check` — passed.
- `npm run build` — passed.
- `vendor/bin/pint --dirty --format agent` — passed.
- Browser check:
  - Labels include `Contact (optional)` after `TIN (optional)`.
  - Placeholder shows `Phone or email`.
  - Entered `juan@example.com`; saved customer has `contact = juan@example.com`.
  - 390px mobile check: `innerWidth = 390`, `scrollWidth = 390`.
- Temporary browser-test job/customer/sequence cleaned up; local DB back to 0 jobs, 0 assignments, 1 existing customer, 7 service types.
- Deploy zip check: `tar -tf` exit 0, 11,872 entries, 20.4 MB; manifests match local; zip customers migration, service job request, and form include `contact`; POS `CurrentSale.tsx` has no contact.
- SQL dump includes `customers.contact` varchar(100) column.

## Notes

- Contact is optional (`nullable`) on service jobs; POS customer entry remains first name, last name, optional TIN only.
- Nothing was committed or pushed.
