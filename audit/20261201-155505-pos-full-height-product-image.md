# Audit: Full-height product image placeholder on POS cards

**Date**: 2026-12-01 15:55:05
**Task**: Make the product image placeholder span the full height of the POS product card

## Files Changed
| File | Changes |
|------|---------|
| resources/js/pages/Cashier/Pos/Index.tsx | Turned the 36px corner thumbnail into an 80px-wide image rail that stretches the full card height, with the card padding moved onto the content column and the icon enlarged to 28px; restored the 3-column customer field row at `lg` (`lg:grid-cols-3`, `lg:col-span-1`) |

## Summary
Each product tile is now a horizontal card: a full-height muted image rail on the left (80px wide, edge-to-edge, with a 28px picture icon) and a padded content column on the right holding the name/SKU, in-cart count, price and stock badge. The rail inherits the card's `min-h-24` height and its left corners are clipped by the card's `rounded-lg`/`overflow-hidden`.

## Notes
- The product grid remains 1 column on phones, 2 at `sm`, 1 at `lg` (narrow catalog pane), 2 at `xl` and 3 at `2xl`; the bigger rail keeps names readable at those widths.
- The placeholder is still static because products have no image column; the icon can be swapped for an `<img>` in the same rail later.
- Verified with headless Chrome: 1440×900 document 900/900 (rail 80×96), 1024×768 document 768/768, 390/320 keep 2 cards + View more with no horizontal overflow; zero console exceptions.
- `npm run types:check`, `npm run build` and `vp check` pass with no warnings.
- The `lg` customer-row classes were re-applied during verification and are present in the production CSS; the live app renders First name, Last name and TIN in one row at `lg`.
