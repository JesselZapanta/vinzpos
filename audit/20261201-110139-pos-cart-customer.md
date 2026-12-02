# Audit: Enlarge POS cart and show customer information

**Date**: 2026-12-01 11:01:39
**Task**: Make the Current Sale card larger and show customer information in the POS

## Files Changed
| File | Changes |
|------|---------|
| resources/js/pages/Cashier/Pos/Index.tsx | Changed the desktop grid from 3 to 5 columns (products 3/5, cart 2/5); added `lg:col-span-2` and larger padding to the cart; added a Walk-in Customer information block with a `UserRound` icon and "No account" badge |

## Summary
The Current Sale panel now takes 40% of the desktop width instead of 33% and has more internal padding. A customer information block was added at the top of the card showing "Walk-in Customer" with a "No account" badge, since the POS was intentionally built for walk-in sales only (no customer records or selection).

## Notes
- The customer block is informational only; no customer selection was added, consistent with the earlier walk-in-only decision. If customer accounts are added later, this block can be replaced with a searchable customer selector.
- Verified in the running app: "Walk-in Customer" and "No account" are visible and no console errors occur.
- `npm run types:check` and `npm run build` pass.
