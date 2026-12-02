# Audit: POS full-height slate redesign

**Date**: 2026-12-01 15:11:25
**Task**: Redesign the cashier POS page to fill 100vh on large screens using the app's slate minimalist palette

## Files Changed
| File | Changes |
|------|---------|
| resources/js/pages/Cashier/Pos/Index.tsx | Rebuilt the page shell as a full-height two-pane workspace; pinned the cart summary/checkout footer; made the catalog and cart lists scroll internally; compacted the customer fields into one row on desktop; removed all blue/orange accent classes in favour of the app's neutral/slate tokens; added natural item labels and richer accessible labels |

## Summary
- Desktop (`lg`+) is now a true workspace: a slim page bar, a catalog pane, and a 380/420px cart pane. The page root is `calc(100svh - 5rem)` tall (4rem when the sidebar is icon-collapsed), so the document is exactly one viewport tall — only the product grid and the cart line-item list scroll.
- The cart summary (subtotal, discount, VAT-included, total), payment method, reference field and Complete Sale button are pinned to the bottom of the cart pane. The Complete Sale button shows the running total.
- Removed the blue borders/prices, blue VAT panel and orange CTA; everything now uses `background`, `card`, `muted`, `border`, `foreground` and `primary`, matching the rest of the admin/cashier app.
- Product tiles are denser: name, SKU, price, stock badge and an in-cart quantity chip. The placeholder image icon was dropped.
- Customer fields are First name / Last name / TIN — one row from `lg`, two rows on phones — inside a compact muted panel.
- Pagination is a pinned footer with icon-only Previous/Next on phones and text labels from `sm`. Small-screen behaviour is unchanged: 2 cards + View more, all matches while searching, empty-state card hidden below `md`.
- Behaviour, payloads and toasts are unchanged from the previous POS implementation.

## Notes
- Breakpoint for the two-pane workspace is `lg` (1024px); below that the page stacks and scrolls normally, so phones/tablets keep 44px touch targets.
- Verified with headless Chrome at 1440×900 (document 900/900), 1024×768 (768/768), 390×844 and 320×640: no page scroll on desktop, no horizontal overflow at any width, catalog and cart scroll independently, collapsed sidebar header (48px) raises the workspace to `calc(100svh - 4rem)`, zero console exceptions.
- No blue/orange utility classes remain in the POS markup.
- `npm run types:check`, `npm run build` and `vp check` on the POS page pass (0 warnings).
- Checkout is still frontend-only: `POST /cashier/pos` is not implemented yet, so customer and sale data are not persisted.
