# Audit: Restore 100vh workspace on medium and large screens

**Date**: 2026-12-02 09:00:28
**Task**: Make the pinned vh layout work again on medium-to-large screens

## Files Changed
| File | Changes |
|------|---------|
| resources/js/pages/Cashier/Pos/Index.tsx | Lowered the pinned-workspace media query from `min-width:1280px` + `min-height:800px` to `min-width:1024px` + `min-height:700px`, keeping `pointer:fine` |

## Summary
The pinned, internally-scrolling workspace is active again from 1024×700 on devices with a fine pointer. That covers medium laptops (1366×768, 1280×720, 1024×768) and large desktops, while phones, touch tablets and very short windows keep the normal scrolling page. The catalog/cart internal scrolling and `items-stretch` are gated by the same query, so the pinned and scrolling layouts switch together.

## Notes
- Verified with headless Chrome (fine pointer):
  - 1440×900: document 900/900, cart list 475/667.
  - 1320×700: document 700/700, cart list 275/667.
  - 1024×768: document 768/768, cart list 343/667.
  - Collapsed sidebar at 1440×900: root 836px.
- 390×844 remains unlocked: document 1606/844, catalog/cart `overflow: visible`, swipe scrolls 225px.
- `(pointer:fine)` still keeps touch tablets on the scrolling layout even when their CSS width is ≥1024.
- Zero console exceptions; `npm run types:check`, `npm run build` and `vp check` pass with no warnings.
