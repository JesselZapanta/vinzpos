# Audit: Remove payment method from POS receipt

**Date**: 2026-12-02 13:28:35
**Task**: Remove the `Payment Method: Cash` line from the receipt

## Files Changed
| File | Changes |
|------|---------|
| resources/js/pages/Cashier/Pos/ReceiptDialog.tsx | Removed the Payment Method line from the printed receipt |
| resources/js/pages/Cashier/Pos/types.ts | Removed the now-unused `paymentMethod` field from `ReceiptData` |
| resources/js/pages/Cashier/Pos/Index.tsx | Removed `paymentMethod` from the preview and server receipts |

## Summary
Since cash is the only payment option, the receipt no longer displays a payment method key. The backend still sends `payment_method: 'cash'` to satisfy request validation; only the receipt display was changed.

## Notes
- Verified in print media emulation: the receipt text no longer contains `Payment Method`, width remains 56.997 mm (57 mm), checkout returned success and cleared the cart, no console exceptions.
- `types:check`, `build` and `vp check` pass with no warnings.
