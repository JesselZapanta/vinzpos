# Audit: Specific price tiers on POS product cards

**Date**: 2026-12-03 19:42:59
**Task**: Show per-batch quantities and prices on POS product cards instead of a generic stock badge

## Files Changed
| File | Changes |
|------|---------|
| resources/js/pages/Cashier/Pos/ProductCard.tsx | Replaced the single oldest price + stock badge with one line per open price tier: `1 pc @ ₱65,000.00`, `3 pc @ ₱65,000.00`; removed the unused Badge and stock variant |

## Summary
Product cards now list every FIFO price tier with its remaining quantity and unit price. If a product has no tier data, the card falls back to the current selling price.

## Notes
- Inspected Acer PRD-00003: batches 34 (1 left) and 37 (3 left) both captured ₱65,000 because both were received before the price was changed to ₱85,000; unchecking the reprice option preserved them. POS is behaving per the current rules.
- Verified live: card shows `1 pc @ ₱65,000.00` and `3 pc @ ₱65,000.00`; no console errors.
- 23/23 FIFO and POS checkout tests pass; `types:check`, `vp check` and build pass.
- Uncommitted/unpushed.
