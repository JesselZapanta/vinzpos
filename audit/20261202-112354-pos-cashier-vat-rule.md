# Audit: Cashier on receipt and store-driven VAT rule

**Date**: 2026-12-02 11:23:54
**Task**: Show cashier information on the receipt and change VAT so tax is added when `prices_include_tax` is checked, otherwise zero

## Files Changed
| File | Changes |
|------|---------|
| app/Actions/CreateSale.php | Replaced tax extraction with tax addition: when `prices_include_tax` is on and rate > 0, `tax = total * rate/100` and the sale total includes it; otherwise tax is 0 |
| app/Http/Controllers/Cashier/PosController.php | Added `prices_include_tax` to the POS store props |
| resources/js/pages/Cashier/Pos/types.ts | Added `prices_include_tax` to `StoreInfo` and `cashier` to `ReceiptData` |
| resources/js/pages/Cashier/Pos/Index.tsx | Cart totals now add VAT when the store setting is on; preview and server receipts carry the cashier name |
| resources/js/pages/Cashier/Pos/CurrentSale.tsx | VAT row label shows the configured rate, e.g. `VAT (12%)` |
| resources/js/pages/Cashier/Pos/ReceiptDialog.tsx | Printed receipt shows `Cashier: <name>` and a rate-aware VAT label |
| tests/Feature/Cashier/PosCheckoutTest.php | Updated tax/total expectations, added a zero-tax case for unchecked `prices_include_tax`, and asserted the response includes the cashier |

## Summary
The printed receipt now includes the cashier from the sale's loaded `cashier` relationship. VAT behavior is controlled by the store setting: checked → rate is applied to the after-discount subtotal and added to the total; unchecked → `tax_total = 0` and the total is unchanged. This supersedes the earlier tax-extraction behaviour; prices in the cart and on the receipt now visibly grow by the tax rate when the setting is on.

## Notes
- Verified: 9/9 feature tests pass, including `tax_total: 108.00` / `total: 1008.00` for a 900 after-discount amount at 12%, and zero tax with `prices_include_tax = false`.
- Live checkout returned `201`, showed the success toast, closed the dialog and cleared the cart; the receipt preview showed `VAT (12%)` and a tax-inclusive total.
- Pint, `types:check`, `build` and `vp check` pass with no warnings.
