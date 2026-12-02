# Audit: Enforce inventory limit when adding to the POS cart

**Date**: 2026-12-02 11:59:25
**Task**: Prevent adding more of a product to Current Sale than its on-hand stock, and show an error toast when the limit is exceeded

## Files Changed
| File | Changes |
|------|---------|
| resources/js/pages/Cashier/Pos/Index.tsx | Added stock-limit checks to the product-card add handler and the Current Sale `+` stepper; cart handlers now use a `cartRef` so rapid clicks are checked against the live cart; error toast `<name> has only N left.` on rejection |

## Summary
Both ways of increasing a cart quantity now compare the resulting quantity against `product.on_hand`. When it would exceed stock, the cart is left unchanged and an error toast is shown. A ref holds the current cart so several clicks in one tick cannot all read a stale empty cart and bypass the limit.

## Notes
- Verified in the live app with a product showing 2 left: four rapid card clicks produced exactly two successful additions and two "has only 2 left." error toasts, with the cart ending at quantity 2; clicking the Current Sale `+` stepper at that point showed the same error and kept quantity at 2.
- The backend still allows overselling by design (blocks only when `on_hand <= 0`, per the earlier requirement); this change is UI-only for the cashier cart.
- `types:check`, `build` and `vp check` pass with no warnings.
