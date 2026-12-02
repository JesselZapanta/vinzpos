# Audit: Remove POS payment method and move toasts to top-right

**Date**: 2026-12-01 15:23:47
**Task**: Remove the payment method control from the POS and move toast notifications to the upper right

## Files Changed
| File | Changes |
|------|---------|
| resources/js/pages/Cashier/Pos/Index.tsx | Removed the Payment method `Select`, the conditional Reference number input, the payment-method state/list and the now-unused Select imports; checkout payload sends `payment_method: 'cash'` |
| resources/js/components/ui/sonner.tsx | Changed the global Sonner `position` from `bottom-right` to `top-right` |

## Summary
The cart footer is now just the totals block and the Complete Sale button, which gives the cart line-item list ~70px more room. Sales default to cash in the checkout payload until payment methods are reintroduced. Toasts now stack in the upper right on every page because the position lives on the shared `Toaster` in the app root.

## Notes
- Verified in the running app: "Payment method" and "Reference number" no longer render and there are no combobox elements in the POS; clicking a product still shows the toast and the toaster reports `data-y-position="top"`, `data-x-position="right"`.
- Headless Chrome: 1440×900 document 900/900 with cart list 475/607 (was 405), 1024×768 document 768/768 with cart list 343/607 (was 273), no horizontal overflow at 390/320, zero console exceptions.
- `npm run types:check`, `npm run build` and `vp check` pass with no warnings.
- The toast position is global (all pages), since Sonner configures position on the shared Toaster, not per toast.
- `POST /cashier/pos` is still not implemented; the payload now assumes cash and no longer sends `reference_number`.
