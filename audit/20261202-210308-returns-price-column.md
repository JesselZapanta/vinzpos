# Audit: Price column on returnable items

**Date**: 2026-12-02 21:03:08
**Task**: Add a price column to the Items to Return table in the Add Return dialog

## Files Changed
| File | Changes |
|------|---------|
| resources/js/pages/Admin/Returns/Index.tsx | Added a `Price` column showing the original `sale_items.unit_price` with `formatMoney` and tabular numerals |

## Summary
The returnable-items table now reads Item, Price, Sold, Remaining, Qty. The price is the immutable unit price from the original sale, which is also the basis of the refund amount.

## Notes
- No backend change was needed: `ReturnController::sale()` already returns `unit_price` for each sale item.
- Verified live: `INV-20261202-0039` shows `Cat6 LAN Cable — ₱45.00 — 1 — 1`; 9/9 Returns tests, `types:check`, `vp check` and build pass.
