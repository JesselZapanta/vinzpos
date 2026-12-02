# Audit: POS product card details

**Date**: 2026-12-01 10:15:59
**Task**: Show product name alongside SKU and price on the POS product card, and add an image placeholder icon for future product images

## Files Changed
| File | Changes |
|------|---------|
| resources/js/pages/Cashier/Pos/Index.tsx | Added an `ImageIcon` placeholder block above the product details; kept the product name prominent, labelled the SKU, and kept price plus on-hand badge in the footer row |

## Summary
The product name was already rendered on the card; it is now kept as the prominent line with an explicit `SKU:` label below it. A fixed-height muted block with a lucide `ImageIcon` was added as a placeholder so a real product image can be dropped in later without changing the card layout.

## Notes
- Placeholder height is responsive: `h-20` on mobile, `h-24` at `sm` and above.
- `npm run types:check` and `npm run build` pass.
