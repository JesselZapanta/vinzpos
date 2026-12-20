# Audit: Add Services CRUD Module for `service_types`

**Date**: 2026-12-17 20:08:23
**Task**: Add a Services CRUD module (“Service details”) for the `service_types` table.

## Files Changed

| File | Changes |
|------|---------|
| `app/Http/Controllers/Admin/ServiceTypeController.php` | New admin controller: index page, paginated/filterable `getdata` with job counts and stats, create, update, and safe delete blocked when service jobs reference the service. |
| `app/Http/Requests/Admin/StoreServiceTypeRequest.php` | New validation: unique required `name` (max 100) and required boolean `status`. |
| `app/Http/Requests/Admin/UpdateServiceTypeRequest.php` | New validation: unique `name` ignoring current ID and required boolean `status`. |
| `routes/web.php` | Added admin routes: `admin.services`, `admin.services.getdata`, `admin.services.create`, `admin.services.update`, `admin.services.delete`. |
| `resources/js/components/app-sidebar.tsx` | Added **Services** link under the Service section (after Service Jobs) with `ListChecks` icon. |
| `resources/js/types/types.ts` | Extended `ServiceType` with `service_jobs_count`, `created_at`, and `updated_at`. |
| `resources/js/pages/Admin/Service/Index.tsx` | New Services page with stats, search, status filter, pagination, create/edit dialog wiring. |
| `resources/js/pages/Admin/Service/ServiceTable.tsx` | New Services table showing name, service job count, active/inactive status, created date, edit/delete actions, delete confirmation, and mobile-first layout. |
| `resources/js/pages/Admin/Service/ServiceFormDialog.tsx` | New create/edit dialog for service details: service name and active status, with job-usage count when editing. |
| `tests/Feature/ServiceTypeManagementTest.php` | New tests for filtering/stats/job counts, create/update/unique validation, safe deletion, and role protection. |
| `public/build/` | Rebuilt production Vite assets. |
| `deploy-byethost/vinzpos-byethost-upload.zip` | Refreshed build, app, routes, migrations, seeders, and JS source. |
| `deploy-byethost/vinzpos-database.sql` | Regenerated current database dump. |
| `audit/README.md` | Added this audit as the newest entry. |

## Summary

- **Admin route:** `/admin/services`
- **Sidebar nav:** `Service → Services`
- **Stats cards:** Total services, Active, Inactive, Service jobs.
- **List/table “Service details”:**
  - Search by service name.
  - Filter by all/active/inactive status.
  - Shows service job count, active/inactive badge, and created date.
  - Pagination (10 per page).
  - Edit and delete actions; delete is disabled when service jobs use the service, with backend protection as well.
- **Create/Edit dialog:**
  - Service name (required, unique, max 100).
  - Active service checkbox; inactive services stay hidden when creating/editing service jobs.
  - Shows count of service jobs using the service when editing.
- Existing service types (7 seeded: CCTV Installation, CCTV Maintenance, Computer Repair, Internet Connection Setup, Network Cabling, Other, WiFi Vendo Installation) appear in the module.

## Verification

- `php artisan test --compact tests/Feature/ServiceTypeManagementTest.php tests/Feature/ServiceJobManagementTest.php tests/Feature/TechnicianJobsTest.php tests/Feature/TechnicianDashboardTest.php` — **22 passed, 264 assertions**.
- `npm run types:check` — passed.
- `npm run build` — passed.
- `vendor/bin/pint --dirty --format agent` — passed.
- Browser E2E (admin at `/admin/services`):
  - Page loaded with 7 services, Services sidebar link, Service details card, and 4 stats cards.
  - Created `Test Service UI` through the dialog → toast `Service created successfully`; row appeared.
  - Edited to `Test Service UI Edited` and unchecked Active → toast `Service updated successfully`; row showed `0 INACTIVE`.
  - Deleted via confirmation dialog → toast `Service deleted successfully`; row removed and list returned to 7 services.
  - Existing WiFi Vendo job count (1) remained untouched; its delete button stayed disabled.
  - Mobile 390px check: `innerWidth = 390`, `scrollWidth = 390`.
- Deploy zip check: `tar -tf` exit 0, 11,886 entries, 20.5 MB; manifests match local; new controller, request, pages, and generated route helper present.
- SQL dump refreshed.

## Notes

- Service name is unique; validation errors are shown under the form field.
- Deleting a service referenced by a service job is blocked both in UI and API with HTTP 400.
- No commit or push was performed.
