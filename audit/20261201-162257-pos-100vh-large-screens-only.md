# Audit: Limit POS 100vh workspace to large screens

**Date**: 2026-12-01 16:22:57
**Task**: Remove the fixed 100vh behaviour on small screens

## Files Changed
| File | Changes |
|------|---------|
| resources/js/pages/Cashier/Pos/Index.tsx | Replaced the `lg:` fixed-height workspace with an arbitrary media variant requiring `min-width:1280px` and `min-height:800px`; the same condition gates `flex-none`, `overflow-hidden` and the collapsed-sidebar height. The workspace grid is `items-start` by default and only `items-stretch` when the height lock is active |

## Summary
The pinned, internally-scrolling workspace now only activates on large desktops (≥1280×800). On smaller or shorter screens the page is a normal scrolling document: the catalog and cart panes size to their content, the pagination footer and cart totals follow their content instead of being stretched to the bottom of a tall pane, and nothing is clipped by `100svh`.

Above the threshold the previous behaviour is unchanged: the workspace fills the viewport, the cart summary and Complete Sale stay pinned, and the product/cart lists scroll internally.

## Notes
- Verified with headless Chrome:
  - 1440×900: locked, document 900/900, cart list 475/667, footer top 650.
  - 1320×700: unlocked, document 1092/700, cart list 667/667 (no inner scroll), footer top 842.
  - 1024×768: unlocked, document 1332/768.
  - 390×844: unlocked, document 1606/844; 320×640 also scrolls.
  - Collapsed sidebar at 1440×900: root 836px with 48px header, bottom aligned to the inset.
- Zero console exceptions; `npm run types:check`, `npm run build` and `vp check` pass with no warnings.
- Below the threshold the two-pane layout still appears from `lg`, but the page scrolls as a whole and the cart footer is reachable in normal document flow.
