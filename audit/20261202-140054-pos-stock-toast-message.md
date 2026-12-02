# Audit: POS stock toast message

**Date**: 2026-12-02 14:00:54
**Task**: Add the shadcn toast component and change the stock-limit message to "No items left for this product"

## Files Changed
| File | Changes |
|------|---------|
| resources/js/pages/Cashier/Pos/Index.tsx | Stock-limit and out-of-stock toasts now read `No items left for <product>.` |
| app/Actions/CreateSale.php | Backend stock errors use the same `No items left for <product>.` message |
| tests/Feature/Cashier/PosCheckoutTest.php | Updated expected error messages |

## Summary
The stock-limit toast no longer reports the remaining count. Both the client-side cart checks and the backend 422 response now say `No items left for <product>.` for out-of-stock and over-limit cases. The typed-quantity validation also uses the new message.

## Notes
- `npm dlx` is not available in this npm version; `npx shadcn@latest add toast --yes` was used instead. The CLI reported: "The toast component is only available for Base UI projects. Use the sonner component instead." This project uses `new-york`/Radix style and already has shadcn's Sonner toaster (`resources/js/components/ui/sonner.tsx`), so no component was added — the existing Sonner toasts continue to work.
- Verified in the live app with Epson Laser Printer (5 on hand): six rapid card clicks produced five additions and one toast `No items left for Epson Laser Printer.`; quantity stopped at 5 and the badge showed `5 pc left`.
- 10/10 POS tests pass; Pint, scoped PHPStan (0 errors), `types:check`, `build` and `vp check` pass.
