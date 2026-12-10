# Audit: Form error alignment

**Date**: 2026-12-10 10:56:16
**Task**: Fix product form inputs becoming misaligned when validation error messages appear.

## Files Changed
| File | Changes |
|------|---------|
| resources/js/pages/Admin/Product/ProductFormDialog.tsx | Added `sm:items-start` to the three-column details and pricing grids so error text no longer stretches sibling cells and shifts their inputs. |
| resources/js/pages/Admin/Users/UserFormDialog.tsx | Applied the same `sm:items-start` to its two-column field grids to prevent the identical issue. |

## Summary
- The outer grid rows were stretching every field cell to the height of the cell containing an error; each field's inner grid then redistributed that extra height, moving the neighbouring inputs up or down.
- Top-aligning the grid items keeps every label and input on the same baseline, with validation messages extending downward only under the affected field.
- Verified in the browser by submitting an empty product form: Unit/Category/Brand are all at the same top offset, and Cost/Selling/Reorder all match, while the error messages render under the correct fields.

## Notes
- Styling/layout-only change; no tests added.
- `npx vp check`, `npm run types:check`, and `npm run build` pass.
