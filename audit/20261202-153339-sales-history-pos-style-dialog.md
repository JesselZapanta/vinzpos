# Audit: POS-style detail dialog for Sales History

**Date**: 2026-12-02 15:33:39
**Task**: Match the Sales History detail dialog design to the POS Complete Sale dialog for both admin and cashier

## Files Changed
| File | Changes |
|------|---------|
| resources/js/pages/Admin/SalesHistory/Index.tsx | Detail dialog now uses the POS layout: left `Sale items` panel with scrollable item list and totals, right metadata panel (invoice/date/customer/cashier/status) plus Amount Paid; width `sm:max-w-2xl` |
| resources/js/pages/Cashier/SalesHistory/Index.tsx | Same redesign for cashiers |

## Summary
Both dialogs now mirror the POS confirmation dialog: fixed header/footer, a two-column grid on `sm+`, a titled item panel with a scrollable table and totals on the left, and labelled sale metadata with amount paid on the right. The scrollbar gutter and 16 px padding are preserved. On phones the columns stack and the dialog scrolls normally.

## Notes
- Verified in the live app: dialog shows `Sale items` with an item-count badge, metadata and `Amount Paid` on the right; item panel has `scrollbar-gutter: stable`, 16 px right padding and is the only scrolling area. At the current 562px viewport it stacks as designed.
- 7/7 Sales History tests pass; `types:check`, `vp check` and production build pass.
