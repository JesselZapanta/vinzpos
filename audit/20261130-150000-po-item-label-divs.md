# Audit: PO Item Labels as Divs

**Date**: 2026-11-30 15:00:00
**Task**: Replace Label components in PO item rows with divs and fix delete button alignment

## Files Changed
| File | Changes |
|------|---------|
| resources/js/pages/Admin/PurchaseOrder/Index.tsx | Item row labels Product/Qty/Unit Cost now plain `<div className="text-sm font-medium">`; removed `htmlFor`/`id` wiring; delete button `min-h-11 min-w-11` → `h-9 w-9` to match the 36px inputs; spacer div `&nbsp;` aligns the button under the label row |

## Summary
The previous `<Label>` approach left the delete icon misaligned because the button was 44px tall while the inputs are 36px. Replaced the labels with simple divs and matched the button height to the inputs so all four columns line up.

## Notes
- `npm run types:check` and `npm run build` pass.
