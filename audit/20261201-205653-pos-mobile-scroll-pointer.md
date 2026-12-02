# Audit: Mobile POS scrolling and touch-device 100vh guard

**Date**: 2026-12-01 20:56:53
**Task**: Make the mobile POS actually change — remove the pinned 100vh behaviour and nested scroll traps on touch devices

## Files Changed
| File | Changes |
|------|---------|
| resources/js/pages/Cashier/Pos/Index.tsx | Added `(pointer:fine)` to the pinned-workspace media query; made the catalog and cart `overflow-visible` by default and only `overflow-y-auto`/`overscroll-contain` while the desktop pinned layout is active; workspace grid remains `items-start` when unlocked |

## Summary
- The fixed-height workspace now requires **all** of: `min-width:1280px`, `min-height:800px`, and a **fine pointer** (mouse/trackpad). Phones and touch tablets no longer get the pinned layout, even when their CSS viewport is 1280px or wider (e.g. iPad Pro landscape).
- On mobile/tablet the catalog and cart are no longer nested scroll containers; they expand with their content, so a touch swipe scrolls the document instead of being caught by an inner `overflow-y-auto` area.
- When the page is unlocked, both panes stay content-height so pagination and cart totals follow the content rather than stretching.

## Notes
- Verified at 390×844: both inner areas compute `overflow-y: visible`, and a synthesized swipe scrolled the document 225px (document height 1606 vs 844 viewport).
- 320×640, 1024×768 and 1320×700 all scroll; 1440×900 with a fine pointer still locks (document 900/900, cart list 475/667).
- Headless Chrome reports a fine pointer even in device emulation, so the coarse-pointer branch could not be exercised there; the compiled CSS contains `@media (width>=1280px) and (height>=800px) and (pointer:fine)`, so real touch tablets fall back to the scrolling layout.
- Zero console exceptions; `npm run types:check`, `npm run build` and `vp check` pass with no warnings.
- Phones never received the pinned layout at all (width <1024), so the mobile page looks the same before/after; the change is in scroll behaviour and touch-device gating.
