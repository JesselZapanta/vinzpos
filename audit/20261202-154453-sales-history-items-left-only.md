# Audit: Items-only left column in Sales History dialog

**Date**: 2026-12-02 15:44:53
**Task**: Keep only the sale items on the left side of the Sales History detail dialog

## Files Changed
| File | Changes |
|------|---------|
| resources/js/pages/Admin/SalesHistory/Index.tsx | Moved subtotal/discount/VAT/total out of the item panel into the right-hand totals/Amount Paid panel |
| resources/js/pages/Cashier/SalesHistory/Index.tsx | Same change for cashiers |

## Summary
The left panel now contains only the `Sale items` heading, count badge and scrollable item table. All money figures (subtotal, discount, VAT, total, amount paid) are grouped in the right column beneath the sale metadata.

## Notes
- Verified in the live app: left panel text ends with the item rows and contains no Subtotal; right panel contains Subtotal, Total and Amount Paid.
- 7/7 Sales History tests pass; `types:check`, `vp check` and production build pass.
