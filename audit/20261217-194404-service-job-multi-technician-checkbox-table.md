# Audit: Multi-Technician Checkbox Table for Service Job Assignment

**Date**: 2026-12-17 19:44:04
**Task**: Change the “Assign technician (optional)” section of the service job form to show a table of all technicians with checkboxes allowing multiple selection.

## Files Changed

| File | Changes |
|------|---------|
| `database/migrations/2026_12_17_051252_create_service_job_assignments_table.php` | Added nullable `released_at` timestamp to distinguish active vs released assignments. |
| `app/Models/ServiceJobAssignment.php` | Added `released_at` fillable/cast/docblock. |
| `app/Models/ServiceJob.php` | Added `activeAssignments()` relation; updated `scopeAssignedTo()` and `isCurrentlyAssignedTo()` to use active assignments instead of only the latest row. |
| `app/Actions/AssignServiceJob.php` | Added `replace()` to release all active assignments and create new active assignments for the selected technicians. |
| `app/Http/Requests/Admin/StoreServiceJobRequest.php` | Replaced `technician_id` with `technician_ids` array validation (`integer`, `distinct`, `exists`). |
| `app/Http/Requests/Admin/AssignServiceJobRequest.php` | Changed assign/reassign validation to `technician_ids` array (required, min 1, distinct). |
| `app/Http/Controllers/Admin/ServiceJobController.php` | Loads `activeAssignments.technician`, filters unassigned/technician using active assignments, creates multiple assignments on store, and assigns/reassigns multiple technicians with release history. |
| `resources/js/types/types.ts` | Added `released_at` on assignments and `active_assignments` on jobs. |
| `resources/js/components/service-jobs/utils.ts` | Added `activeTechnicianNames()` and `hasActiveTechnicians()` helpers. |
| `resources/js/components/service-jobs/TechnicianCheckboxTable.tsx` | New reusable technician table with initials, row text, and multi-select checkboxes. |
| `resources/js/pages/Admin/ServiceJob/ServiceJobFormDialog.tsx` | Replaced technician dropdown with technician checkbox table, selected count badge, and `technician_ids` payload. |
| `resources/js/pages/Admin/ServiceJob/AssignServiceJobDialog.tsx` | Rebuilt assign/reassign dialog with checkbox table, pre-checked current active technicians, and multi-select payload. |
| `resources/js/pages/Admin/ServiceJob/ServiceJobTable.tsx` | Displays all active technician names, keeps Unassigned badge when none, and updates actions to Assign/Reassign technicians. |
| `resources/js/pages/Admin/ServiceJob/ServiceJobViewDialog.tsx` | Shows all current technicians, marks active history rows Current and released rows Released, and updates action labels. |
| `tests/Feature/ServiceJobManagementTest.php` | Updated tests for `technician_ids`; added tests for creating with multiple technicians, assigning multiple, and replacing the assigned set with release history. |
| `tests/Feature/TechnicianJobsTest.php` | Updated assignment helper for release state; added test verifying shared jobs appear for each active technician and disappear after release. |
| `public/build/` | Rebuilt production Vite assets. |
| `deploy-byethost/vinzpos-byethost-upload.zip` | Refreshed build, app, routes, migrations, seeders, and JS source. |
| `deploy-byethost/vinzpos-database.sql` | Regenerated dump including `service_job_assignments.released_at`. |
| `audit/README.md` | Added this audit as the newest entry. |

## Summary

- **Create job form**
  - “Assign technicians (optional)” now shows a table with all active technician accounts.
  - Each technician row has a checkbox; multiple technicians can be checked.
  - Selected count badge updates as checkboxes are toggled; clicking the row or checkbox toggles selection.
  - Assignment notes appear when at least one technician is selected.
  - Creating with selected technicians sets status to Scheduled and creates an active assignment for each; leaving all unchecked keeps the job Pending.
- **Assign/Reassign dialog**
  - Also uses the technician checkbox table with current active technicians pre-checked.
  - Supports selecting a new set of technicians; submitting releases previous active rows and records new active assignments in history.
- **Technician visibility**
  - `scopeAssignedTo()` now checks active assignments, so all technicians currently assigned to a job see it on their dashboard and My Jobs list.
  - Releasing an assignment removes the job from that technician’s list while keeping it for other active technicians.
- **Local database**
  - Applied `ALTER TABLE service_job_assignments ADD COLUMN released_at TIMESTAMP NULL AFTER assigned_at` to the existing local table.

## Verification

- `php artisan test --compact tests/Feature/ServiceJobManagementTest.php tests/Feature/TechnicianJobsTest.php tests/Feature/TechnicianDashboardTest.php` — **18 passed, 212 assertions**.
- `npm run types:check` — passed.
- `npm run build` — passed.
- `vendor/bin/pint --dirty --format agent` — passed.
- Browser E2E:
  - Technician table rendered 3 rows: Anna Garcia, Maria Santos, Mark Reyes.
  - Selected Maria Santos and Anna Garcia via checkboxes.
  - Created job through the UI; row showed `Anna Garcia, Maria Santos` with Scheduled status.
  - View dialog showed both technicians as Current with 2 active assignment history rows and notes.
  - Reassign dialog opened with both checkboxes pre-checked (`2 selected`).
- Temporary UI-test job, customer, and SJ sequence row were cleaned up; local DB has 0 service jobs, 0 assignments, 1 existing customer, 7 service types.
- Deploy zip check: `tar -tf` exit 0, 11,872 entries, 20.4 MB; manifests match local build; new checkbox table and updated controller/migration/form present.
- SQL dump has been regenerated and includes `released_at`.

## Notes

- Selecting no technicians in the Assign/Reassign dialog is disabled; job creation allows no technicians (Pending).
- Existing completed/cancelled job reassignment restriction remains.
- No commit or push was performed.
