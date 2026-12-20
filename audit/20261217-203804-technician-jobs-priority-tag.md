# Audit: Show Priority Tag on Technician Jobs

**Date**: 2026-12-17 20:38:04
**Task**: Explain/fix why `/technician/jobs` has no priority tag by rendering the job priority badge in list views.

## Files Changed

| File | Changes |
|------|---------|
| `resources/js/pages/Technician/Jobs/TechnicianJobTable.tsx` | Added `ServiceJobPriorityBadge` next to the job number in each row; made mobile Open button icon-only so the row fits at 390px. |
| `resources/js/pages/Technician/dashboard.tsx` | Added priority badges to both the Assigned jobs rows and Today’s schedule rows. |
| `resources/js/pages/Admin/ServiceJob/ServiceJobTable.tsx` | Added priority badges to the admin service jobs list for consistency. |
| `public/build/` | Rebuilt production Vite assets. |
| `deploy-byethost/vinzpos-byethost-upload.zip` | Refreshed build assets and updated frontend source. |
| `audit/README.md` | Added this audit as the newest entry. |

## Summary

- Priority data already existed on jobs and was only shown inside the job detail dialog; the technician jobs list itself never rendered a priority tag.
- Technician `/technician/jobs` rows now show the priority tag (`LOW`, `NORMAL`, `HIGH`, `URGENT`) beside the job number on mobile and desktop.
- Technician dashboard lists and admin service jobs list also display the priority tag.
- No backend/data changes were required.

## Verification

- `npm run types:check` — passed.
- `npm run build` — passed.
- Read-only browser check on `/technician/jobs` using the existing scheduled job:
  - Row text: `SJ-2026-0001 HIGH vendo installation ...`
  - `hasHighTag: true`
  - Desktop: `innerWidth = 1256`, `scrollWidth = 1256`
  - Mobile 390px: `innerWidth = 390`, `scrollWidth = 390`
  - Mobile Open action button fully visible after icon-only mobile change.
- Deploy zip refreshed: `tar -tf` exit 0, 11,886 entries, 20.5 MB; manifests match local; technician table source includes `ServiceJobPriorityBadge`.
- Existing local job data was only read during verification and was not modified.

## Notes

- Styles/layout-only change; no PHP, database, validation, or test changes. No commit or push performed.
