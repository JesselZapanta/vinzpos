# Audit: Split Technician Dialog Into Search Column and Selected Items Column

**Date**: 2026-12-19 00:17:01
**Task**: Keep 3 columns in the technician job dialog but make one column the items list/search and another the selected items list.

## Files Changed

| File | Changes |
|------|---------|
| `resources/js/pages/Technician/Jobs/TechnicianJobItems.tsx` | Split component into two grid panels: **Product search** column (search input + fixed-height `180px` results box with search prompt/searching/2 results/no-results states, Add button adding quantity 1) and **Selected items** column (scrollable selected list with `max-h-48`, +/- stepper, remove action, read-only display, and children slot for Update status/notices). Returns a React fragment so both panels become grid columns. |
| `resources/js/pages/Technician/Jobs/TechnicianJobDialog.tsx` | Quick facts moved to a full-width 4-column summary bar; below it a 3-column grid: job description/assignment/notes, Product search, Selected items + status; `md` 2-column with selected/status spanning full width; mobile stacked. Dialog uses content height capped at `88vh`, `w-[calc(100%-2rem)]`, `sm:max-w-7xl`, stable scrollbar gutter. |
| `public/build/` | Rebuilt production Vite assets. |
| `deploy-byethost/vinzpos-byethost-upload.zip` | Refreshed build assets and updated frontend source. |
| `audit/README.md` | Added this audit as the newest entry. |

## Summary

- Desktop 3-column layout now:
  1. Job details, assignment details, Technician notes.
  2. **Product search** — search input and scrollable results list (max 2 results).
  3. **Selected items** — current used items with quantity stepper/remove, followed by Update status/notice.
- Product search results no longer overlay the selected list; they sit in a fixed-height list area inside their own column.
- Selected items list scrolls within the column (`max-h-48`) so many items don’t stretch the dialog or hide the footer.
- Selecting Add adds quantity 1; adjust using − / + in Selected items.
- Read-only/non-editable view shows search lock message and read-only selected quantities.

## Verification

- `npm run types:check` — passed.
- `npm run build` — passed.
- Browser check (read-only, existing job data untouched):
  - Dialog before search: `1224 × 714`, columns `370.8px / 390.4px / 370.8px`.
  - After searching `ASUS`: `1224 × 714` (unchanged); 2 results showed in Product search column with Add only; no quantity inputs in results.
  - Selected items showed scrollable list with − / qty / + / remove; footer visible.
  - Mobile 390px: `innerWidth = 390`, `scrollWidth = 390`, dialog `358px`, grid single column `308px`.
- Deploy zip refreshed: `tar -tf` exit 0, 11,928 entries, 20.6 MB; manifests match local; zip component contains separate Product search and Selected items panels.

## Notes

- Frontend layout-only change; no backend/database changes.
- Backend product search already limited to 2 matches from previous task; unchanged.
- Nothing was committed or pushed.
