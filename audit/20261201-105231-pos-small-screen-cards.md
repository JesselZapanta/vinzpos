# Audit: Limit POS product cards on small screens

**Date**: 2026-12-01 10:52:31
**Task**: On small screens show only 2 product cards with a View more control; show matching products when the cashier searches

## Files Changed
| File | Changes |
|------|---------|
| resources/js/pages/Cashier/Pos/Index.tsx | Added `showAllProducts` state and `isSearching`; cards past the first two get `hidden md:flex` when not searching and not expanded; added a `View more` / `View less` button visible below `md` |

## Summary
Small screens now render only the first two product cards from the current page by default, with a `View more` button that reveals the rest. When the cashier searches, all matching products are shown and the `View more` control disappears. The `md` breakpoint matches the rule used for hiding the empty-state card, so phones and small tablets share the same compact behavior.

## Notes
- Verified in the running app at 684px viewport: 10 cards in the DOM with 2 visible and `View more` shown; clicking it revealed 10 cards and changed the label to `View less`; searching `Acer` showed 1 matching card with no `View more` button.
- `npm run types:check` and `npm run build` pass.
