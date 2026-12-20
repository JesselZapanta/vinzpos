# Audit: Fix Service Job Form Field Sizes and Dialog Width Usage

**Date**: 2026-12-17 15:10:54
**Task**: Fix the `/admin/service-jobs` form so input fields have equal sizes and fill the dialog width like the other dialog forms.

## Files Changed

| File | Changes |
|------|---------|
| `resources/js/pages/Admin/ServiceJob/ServiceJobFormDialog.tsx` | Added full-width select trigger styling for Priority, Status, and Technician selects; made the scheduled date/time field full width when creating; added fallback default service type selection when data loads after dialog opens. |
| `resources/js/pages/Admin/ServiceJob/AssignServiceJobDialog.tsx` | Made the technician select trigger full width. |
| `resources/js/pages/Technician/Jobs/TechnicianJobDialog.tsx` | Made the job status select trigger full width. |
| `public/build/` | Rebuilt production Vite assets. |
| `deploy-byethost/vinzpos-byethost-upload.zip` | Refreshed build assets and updated frontend source. |
| `audit/README.md` | Added this audit as the newest entry. |

## Summary

- Root cause: the shared shadcn `SelectTrigger` defaults to `w-fit`, so the Priority, Status, Technician, and job-status selects shrank to their content while other inputs filled their grid columns. On the create form the scheduled date/time also occupied only half a two-column row.
- Updated all service-job selects to use a full-width trigger class (`w-full`) with consistent `40px` desktop height matching inputs and searchable selects.
- `ServiceJobFormDialog` now uses a single full-width row for Scheduled date/time when creating; on edit, Scheduled date/time and Status share two equal columns.
- Customer details remain three equal columns (Last name, First name, TIN); Title, Description, Service type, Priority, Technician, and Assignment notes fill their available width.
- Also added a fallback in the create dialog to auto-select the first service type if the service list finishes loading after the dialog opens.

## Verification

- `npm run types:check` — passed.
- `npm run build` — passed.
- Browser width measurement at 1280px (dialog width 768px):
  - Customer fields: `215px × 40px` each (equal).
  - Title / Description width: `708px` (full row); Description height `96px`.
  - Scheduled date/time: `708px × 40px` (full row on create).
  - Service type and Priority: `346px × 40px` each (equal).
  - Technician select: `678px × 40px` (full width inside card).
- `deploy-byethost/vinzpos-byethost-upload.zip` refreshed: `tar -tf` exit 0, 11,869 entries, 20.4 MB; build manifests match local; zip form contains the full-width select trigger fix.

## Notes

- Styling/layout-only change; no backend, database, validation, or test changes.
- Nothing was committed or pushed.
