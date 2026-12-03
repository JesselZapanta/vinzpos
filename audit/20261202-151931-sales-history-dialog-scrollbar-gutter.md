# Audit: Keep Amount column clear of the dialog scrollbar

**Date**: 2026-12-02 15:19:31
**Task**: Prevent the Amount column in the Sales History item list from sitting under the vertical scrollbar

## Files Changed
| File | Changes |
|------|---------|
| resources/js/pages/Admin/SalesHistory/Index.tsx | Added `pr-4` and `scrollbar-gutter: stable` to the scrolling item panel |
| resources/js/pages/Cashier/SalesHistory/Index.tsx | Same change for the cashier dialog |

## Summary
The item panel now reserves a stable scrollbar gutter and 16 px right padding, so the Amount column remains fully visible when the item list scrolls.

## Notes
- Verified in the live app with a scrollable item list: the panel computed `scrollbar-gutter: stable` and `padding-right: 16px`; the last header's right edge stayed inside the panel's safe area (scrollbar width 17 px excluded).
- 7/7 Sales History tests pass; `types:check`, `vp check` and production build pass.
