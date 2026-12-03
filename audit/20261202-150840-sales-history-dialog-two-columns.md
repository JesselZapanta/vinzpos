# Audit: Two-column Sales History detail dialog

**Date**: 2026-12-02 15:08:40
**Task**: Make the sale detail dialog two columns with only the item list scrollable

## Files Changed
| File | Changes |
|------|---------|
| resources/js/pages/Admin/SalesHistory/Index.tsx | Dialog body is a two-column grid; metadata and totals on the left, item table in an internally scrolling panel on the right; dialog itself no longer scrolls on desktop |
| resources/js/pages/Cashier/SalesHistory/Index.tsx | Same dialog layout for cashiers |

## Summary
The dialog is now `max-w-3xl` with a fixed header/footer and a `min-h-0` two-column grid. The item table sits in its own `overflow-y-auto` panel spanning both rows on the right; metadata and totals stay on the left. On phones the dialog scrolls normally and the columns stack.

## Notes
- Verified in the live app: grid computed columns `223.667px 223.667px`, dialog content `overflow-y: hidden`, item panel `overflow-y: auto`, dialog not scrollable.
- 7/7 Sales History tests pass; `types:check`, `vp check` and production build pass.
