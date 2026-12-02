# Audit: Product unit on card and editable cart quantity

**Date**: 2026-12-02 13:41:44
**Task**: Show the product unit in the stock badge and allow typing a quantity in Current Sale with the same validation as the steppers

## Files Changed
| File | Changes |
|------|---------|
| resources/js/pages/Cashier/Pos/ProductCard.tsx | Stock badge now reads `<on_hand> <unit> left` using the `unit` column (falls back to `pc`) |
| resources/js/pages/Cashier/Pos/Index.tsx | Added quantity drafts and a commit handler that validates whole numbers ≥ 1 and ≤ on-hand; cart handlers clear drafts |
| resources/js/pages/Cashier/Pos/CurrentSale.tsx | Replaced the read-only quantity span with a number input beside the steppers, committing on blur/Enter with the value from the event |

## Summary
The catalog badge now shows the real unit from the products table (e.g. `94 meter left`). In Current Sale, the quantity can still be changed with `−`/`+` or typed directly. Typed values are validated on blur or Enter with the same rules as the steppers: whole number, at least 1, and never above available stock. Invalid values restore the current quantity and show an error toast.

## Notes
- Verified in the live app: badge showed `94 meter left`; typing 5, 4 and 6 updated the line/subtotal (₱225/₱180/₱270); typing 999 restored the current quantity with toast `Cat6 LAN Cable has only 94 left.`; typing 0 showed `Quantity must be a whole number of at least 1.`; the steppers and Enter key still work.
- The commit reads the value from the blur/Enter event rather than draft state, so an immediate blur after typing cannot use a stale state snapshot.
- Backend stock validation is unchanged and remains authoritative.
- `types:check`, `build` and `vp check` pass with no warnings.
