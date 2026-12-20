# Audit: Stabilize Technician Job Dialog Size and Simplify Item Search

**Date**: 2026-12-18 23:48:30
**Task**: Stop the technician job dialog from changing size during product search; show only 1–2 matches; remove quantity input from search results so added items start at 1 and are adjusted with the existing +/− controls.

## Files Changed

| File | Changes |
|------|---------|
| `app/Http/Controllers/Technician/JobItemsController.php` | Product search now returns at most 2 matching active products (`limit(2)`). |
| `resources/js/pages/Technician/Jobs/TechnicianJobDialog.tsx` | Fixed dialog size: `h-[88vh] max-h-[760px] overflow-y-auto [scrollbar-gutter:stable] sm:max-w-5xl` so content/search does not resize the modal. |
| `resources/js/pages/Technician/Jobs/TechnicianJobItems.tsx` | Search results render as an absolute overlay dropdown (does not affect layout height); limited to 2 results (`slice(0, 2)`); removed quantity input/qty drafts from results; Add now always adds quantity 1; item quantity changes happen via the existing − / + stepper in the Items used list; validation errors show above the search field. |
| `tests/Feature/ServiceJobItemsTest.php` | Updated product search test with multiple active matches to assert max 2 results and active filtering. |
| `public/build/` | Rebuilt production Vite assets. |
| `deploy-byethost/vinzpos-byethost-upload.zip` | Refreshed build assets and updated frontend/backend source. |
| `audit/README.md` | Added this audit as the newest entry. |

## Summary

- Dialog outer size is fixed and stable during search; vertical scroll uses a stable scrollbar gutter so width does not shift.
- Product search results:
  - Appear in an overlay dropdown below the search box instead of increasing layout height.
  - Show at most 2 matches.
  - Have **no quantity input** — clicking **Add** adds the product with quantity `1`.
- Existing items in the Items used list keep the − / + stepper for increasing/decreasing quantity and the trash button for removal.

## Verification

- `php artisan test --compact tests/Feature/ServiceJobItemsTest.php` — **4 passed, 48 assertions**.
- `npm run types:check` — passed.
- `npm run build` — passed.
- `vendor/bin/pint --dirty --format agent` — passed.
- Browser check (read-only):
  - Dialog measure before search: `1024 × 714`.
  - Dialog measure after searching `ASUS`: `1024 × 714` (unchanged).
  - Search dropdown showed exactly 2 matches: `ASUS Prime B450M Motherboard` and `ASUS Vivobook 15 Laptop`; results had no quantity input, only Add.
  - Existing item row showed `−`, quantity (`1 pc`), `+`, remove.
  - Mobile metrics: `innerWidth = 390`, `scrollWidth = 390`, dialog width `358`, single-column grid `308px`.
- Deploy zip refreshed: `tar -tf` exit 0, 11,928 entries, 20.6 MB; manifests match local; zip component contains overlay dropdown and no `qtyDrafts`.

## Notes

- No database/schema changes, so SQL dump was not regenerated.
- Existing local job data was not modified during browser verification.
- Nothing was committed or pushed.
