# Audit: Service Job Customer Details Two-Column Layout

**Date**: 2026-12-17 19:29:48
**Task**: Make Customer details in the `/admin/service-jobs` form 2 columns only: Last name and First name on one row, TIN full-width on its own row.

## Files Changed

| File | Changes |
|------|---------|
| `resources/js/pages/Admin/ServiceJob/ServiceJobFormDialog.tsx` | Changed Customer details grid from 3 columns to 2 columns; Last name and First name share the first row; TIN spans both columns on the second row. |
| `public/build/` | Rebuilt production Vite assets. |
| `deploy-byethost/vinzpos-byethost-upload.zip` | Refreshed build assets and updated frontend source. |
| `audit/README.md` | Added this audit as the newest entry. |

## Summary

- Customer details grid now uses `grid-cols-2`:
  - Row 1: **Last name** and **First name** side by side, equal width.
  - Row 2: **TIN (optional)** with `col-span-2` at 100% width.
- Kept all existing inputs, labels, placeholders, validation, and backend behavior unchanged.

## Verification

- `npm run types:check` — passed.
- `npm run build` — passed.
- Browser measurement at 1280px:
  - Last name: `331px × 40px`
  - First name: `331px × 40px`
  - TIN: `678px × 40px` (full width of card)
- Deploy zip refreshed: `tar -tf` exit 0, 11,869 entries, 20.4 MB; build manifests match local; zip form contains the 2-column customer grid and full-width TIN.

## Notes

- Styling/layout-only change; no backend, validation, or test changes.
- Nothing was committed or pushed.
