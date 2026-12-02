# Audit: Product image placeholder on POS cards

**Date**: 2026-12-01 15:34:02
**Task**: Add an image icon/placeholder to the POS product cards

## Files Changed
| File | Changes |
|------|---------|
| resources/js/pages/Cashier/Pos/Index.tsx | Added a 36px rounded thumbnail placeholder with `ImageIcon` to every product card; rebalanced the product grid to `1 / 2 / 1 / 2 / 3` columns at base / `sm` / `lg` / `xl` / `2xl` so names stay readable beside the thumbnail |

## Summary
Each product tile now shows a bordered muted square with a picture icon at the left of the name and SKU. The grid was widened from the previous 3-column desktop layout so full product names fit next to the thumbnail: one column at `lg` (where the catalog pane is narrow), two at `xl` and three at `2xl`. Phones still show one column, two cards plus View more.

## Notes
- The placeholder is static because products have no image column yet; when an `image` field is added, the icon can be replaced with an `<img>` inside the same square.
- Verified with headless Chrome: 1440×900 document 900/900 with 2 columns and all 10 products visible; 1024×768 document 768/768 with one readable column and internal catalog scroll; 390/320 keep 2 cards + View more with no horizontal overflow; zero console exceptions.
- `npm run types:check`, `npm run build` and `vp check` pass with no warnings.
