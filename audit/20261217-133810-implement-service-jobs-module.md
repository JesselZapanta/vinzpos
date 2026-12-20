# Audit: Implement Service Jobs Assignment Module

**Date**: 2026-12-17 13:38:10
**Task**: Implement the entire service jobs / technician assignment module using the normalized `service_types`, `service_jobs`, and `service_job_assignments` tables.

## Files Changed

| File | Changes |
|------|---------|
| `app/Models/ServiceType.php` | New model with `status` cast and `serviceJobs()` relationship. |
| `app/Models/ServiceJob.php` | New model with status/priority constants, customer/service type/creator/assignment relationships, `latestAssignment()`, `assignedTo()` scope, and assignment helper. |
| `app/Models/ServiceJobAssignment.php` | New model with job, technician, and `assignedByUser()` relationships. |
| `app/Models/Customer.php` | Added `serviceJobs()` relationship. |
| `app/Actions/AssignServiceJob.php` | New action that records assignment history and moves `pending` jobs to `scheduled`. |
| `database/seeders/ServiceTypeSeeder.php` | New seeder for the 7 standard service types. |
| `database/seeders/DatabaseSeeder.php` | Added `ServiceTypeSeeder` to the seed list. |
| `app/Http/Requests/Admin/StoreServiceJobRequest.php` | Validation for job creation, existing/new customer, assignment fields. |
| `app/Http/Requests/Admin/UpdateServiceJobRequest.php` | Validation for editing job details/status/customer. |
| `app/Http/Requests/Admin/AssignServiceJobRequest.php` | Validation for assigning/reassigning a technician. |
| `app/Http/Requests/Technician/UpdateJobStatusRequest.php` | Technician status validation (`in_progress`, `waiting_for_parts`, `completed`). |
| `app/Http/Controllers/Admin/ServiceJobController.php` | New admin API: paginated listing/filtering/stats, show, create, update, delete, assign/reassign, cancel; customer creation; technician role checks; `SJ-YYYY-0001` numbering. |
| `app/Http/Controllers/Technician/JobsController.php` | New technician API: only currently assigned jobs, search/status filter, stats, show, and status updates. |
| `app/Http/Controllers/Technician/DashboardController.php` | Replaced static dashboard response with real assigned-job stats, active jobs, and today's schedule. |
| `routes/web.php` | Added 8 admin service-job routes and 4 technician job routes. |
| `resources/js/types/types.ts` | Added service job, assignment, stats, and technician summary types. |
| `resources/js/components/service-jobs/utils.ts` | Shared status/priority metadata, filters, name and date formatters. |
| `resources/js/components/service-jobs/StatusBadge.tsx` | Shared status and priority badges. |
| `resources/js/pages/Admin/ServiceJob/Index.tsx` | Admin service jobs page with stats, filters, list, and dialogs. |
| `resources/js/pages/Admin/ServiceJob/ServiceJobTable.tsx` | Admin job table with search, status/technician filters, pagination, actions, and delete confirmation. |
| `resources/js/pages/Admin/ServiceJob/ServiceJobFormDialog.tsx` | Create/edit dialog with customer select/new customer, service type, priority, schedule, status, and optional initial assignment. |
| `resources/js/pages/Admin/ServiceJob/AssignServiceJobDialog.tsx` | Assign/reassign dialog with technician select and assignment notes. |
| `resources/js/pages/Admin/ServiceJob/ServiceJobViewDialog.tsx` | Job details, assignment history, edit/assign/cancel actions. |
| `resources/js/pages/Technician/dashboard.tsx` | Dynamic dashboard with real stats, active assigned jobs, and today's schedule. |
| `resources/js/pages/Technician/Jobs/Index.tsx` | Technician “My jobs” page with stats, filters, table, and job dialog. |
| `resources/js/pages/Technician/Jobs/TechnicianJobTable.tsx` | Technician assigned-jobs table with search/status filter, pagination, and Open action. |
| `resources/js/pages/Technician/Jobs/TechnicianJobDialog.tsx` | Technician job details, assignment notes, and status update form. |
| `resources/js/components/app-sidebar.tsx` | Added admin Service Jobs link and technician My Jobs link. |
| `tests/Feature/ServiceJobManagementTest.php` | New admin/API test suite. |
| `tests/Feature/TechnicianJobsTest.php` | New technician job access, assignment history, and status test suite. |
| `public/build/` | Rebuilt production Vite assets. |
| `deploy-byethost/vinzpos-byethost-upload.zip` | Refreshed build assets, app, routes, migrations, seeders, and JS source. |
| `deploy-byethost/vinzpos-database.sql` | Regenerated database dump including the 3 new tables and 7 seeded service types. |
| `audit/README.md` | Added this audit as the newest entry. |

## Summary

- **Admin Service Jobs module**
  - `/admin/service-jobs`: stats for total, pending, scheduled, in progress, completed; search by job number/title/description/customer/TIN/service type; filters for status and technician/unassigned; pagination.
  - Create jobs with existing customer or inline new customer, service type, title, description, priority, schedule, optional initial technician + assignment notes.
  - Edit job details/status, cancel jobs, delete only pending/cancelled jobs.
  - Assign/reassign technicians with full `service_job_assignments` history; latest assignment determines current technician.
  - View job dialog shows customer, service type, priority, schedule, current technician, description, and full assignment history.
- **Technician module**
  - Dashboard now displays real assigned active jobs, today's schedule, and real stats.
  - `/technician/jobs` lists only jobs whose latest assignment belongs to the signed-in technician.
  - Technician can open an assigned job and update status to In progress, Waiting for parts, or Completed; completed/cancelled jobs are locked.
  - Old technicians lose access after reassignment because queries use the latest assignment.
- **Reference data**
  - Added and ran `ServiceTypeSeeder` locally; 7 active service types now exist (Computer Repair, CCTV Installation, CCTV Maintenance, WiFi Vendo Installation, Internet Connection Setup, Network Cabling, Other).

## Verification

- `php artisan test --compact tests/Feature/ServiceJobManagementTest.php tests/Feature/TechnicianJobsTest.php tests/Feature/TechnicianDashboardTest.php` — **14 passed, 158 assertions**.
- `npm run types:check` — passed.
- `npm run build` — passed.
- `vendor/bin/pint --dirty --format agent` — passed.
- `php artisan db:seed --class=ServiceTypeSeeder` — seeded 7 active service types.
- Browser E2E (Edge headless, logged in as admin): created a real job through the UI with existing customer, service type, schedule, technician Maria Santos, and assignment notes; job appeared as `SJ-2026-0001` with Scheduled status; assignment history dialog showed Maria Santos, Vinz Tech, notes, and Current badge.
- Browser E2E (logged in as technician): dashboard and `/technician/jobs` showed only the assigned job; opened job dialog; changed status to Waiting for parts through the UI; toast and table refreshed to `WAITING FOR PARTS`.
- Mobile 390px checks on admin and technician pages: `innerWidth = 390`, `scrollWidth = 390` (no horizontal overflow).
- Temporary browser-test job and sequence row were cleaned up afterward; local DB has 0 service jobs, 0 assignments, and 7 service types.
- Deploy zip check: `tar -tf` exit 0, 11,871 entries, 20.4 MB; manifests match local build; all new models, controllers, migrations, seeders, source files, and generated routes present.
- SQL dump check: 30 tables, includes `service_types`, `service_jobs`, `service_job_assignments` and seeded service types; no test service job rows.

## Notes

- No job-part usage, attachments, checklists, billing, or admin service-type management UI was added; those remain future modules.
- The local `customers` table was not modified; inline new-customer fields only use existing `first_name`, `last_name`, and `tin` columns.
- Targeted tests were run, not the full suite (existing project has known unrelated SQLite test-isolation issues).
- No commit or push was performed. Earlier uncommitted landing page, CCTV, technician-dashboard, and Byet deployment work remains in the working tree.
