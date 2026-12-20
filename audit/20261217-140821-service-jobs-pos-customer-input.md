# Audit: Match Service Job Customer Input to POS Module

**Date**: 2026-12-17 14:08:21
**Task**: Edit the admin `/admin/service-jobs` module so customer entry matches the POS module: admin inputs Last name, First name, and TIN.

## Files Changed

| File | Changes |
|------|---------|
| `app/Http/Requests/Admin/StoreServiceJobRequest.php` | Replaced `customer_id`/`new_customer` validation with required `customer` array: required `last_name`, required `first_name`, optional `tin`. |
| `app/Http/Requests/Admin/UpdateServiceJobRequest.php` | Same customer input validation for job updates. |
| `app/Http/Controllers/Admin/ServiceJobController.php` | Removed `customers` dropdown data from `getdata`; creates a `Customer` from the entered last name/first name/TIN on job create; on update keeps the linked customer when details are unchanged and creates a new linked customer when changed. |
| `resources/js/pages/Admin/ServiceJob/ServiceJobFormDialog.tsx` | Replaced existing/new customer selector with POS-style customer card containing Last name, First name, and TIN (optional) inputs with POS placeholders. |
| `resources/js/pages/Admin/ServiceJob/Index.tsx` | Removed the now-unused customers state and form prop. |
| `tests/Feature/ServiceJobManagementTest.php` | Updated create/update/validation tests for nested customer input and added a test covering customer changes creating a new linked record only when changed. |
| `public/build/` | Rebuilt production Vite assets. |
| `deploy-byethost/vinzpos-byethost-upload.zip` | Refreshed build, app, routes, migrations, seeders, and JS source. |
| `deploy-byethost/vinzpos-database.sql` | Regenerated current database dump. |
| `audit/README.md` | Added this audit as the newest entry. |

## Summary

- Admin service-job create/edit dialog now has the same customer input pattern as POS:
  - Header/card styling with the `UserRound` icon and `CUSTOMER DETAILS` label.
  - **Last name** input (placeholder `Dela Cruz`) — required.
  - **First name** input (placeholder `Juan`) — required.
  - **TIN (optional)** input (placeholder `TIN number`) — optional.
- Removed the existing-customer searchable dropdown and the existing/new customer mode toggle from the service-job form.
- Backend request payload now uses:
  ```json
  {
    "customer": {
      "last_name": "Dela Cruz",
      "first_name": "Juan",
      "tin": "123-456-789"
    }
  }
  ```
- Creating a job creates a `Customer` record from the entered details and links `service_jobs.customer_id`.
- Editing a job:
  - If Last name, First name, and TIN are unchanged, the existing linked customer is kept.
  - If any customer detail changes, a new `Customer` record is created and linked so historical customer data remains intact.

## Verification

- `php artisan test --compact tests/Feature/ServiceJobManagementTest.php tests/Feature/TechnicianJobsTest.php tests/Feature/TechnicianDashboardTest.php` — **15 passed, 171 assertions**.
- `npm run types:check` — passed.
- `npm run build` — passed.
- `vendor/bin/pint --dirty --format agent` — passed.
- Browser check (admin, headless Edge):
  - Dialog labels in order: `Last name *`, `First name *`, `TIN (optional)`.
  - Placeholders: `Dela Cruz`, `Juan`, `TIN number`.
  - Customer dropdown (`#customer_id`) no longer exists.
  - Created a job through the UI with customer `Dela Cruz, Juan, 123-456-789`; toast `Service job created successfully`; row showed `Juan Dela Cruz` and `TIN 123-456-789`.
  - 390px mobile check: `innerWidth = 390`, `scrollWidth = 390`.
- Temporary browser-test job, customer, and SJ sequence row were cleaned up; local DB is back to 0 service jobs, 0 assignments, 1 existing customer, 7 service types.
- Deploy zip check: `tar -tf` exit 0, 11,869 entries, 20.4 MB; manifests match local build; zip form contains `customer_last_name` and `TIN (optional)` and no `new_customer`; zip request uses `customer.last_name`.

## Notes

- First name and last name are required for service jobs; TIN remains optional like POS.
- Other uncommitted landing page, CCTV, technician, and Byet deployment work remains in the working tree. Nothing was committed or pushed.
