# Audit: Store details on the printed receipt

**Date**: 2026-12-02 10:52:52
**Task**: Use store settings information (address, phone, email, TIN and receipt footer) on the POS receipt

## Files Changed
| File | Changes |
|------|---------|
| app/Http/Controllers/Cashier/PosController.php | Expanded the `store` Inertia prop to include all address fields, phone, email, TIN and receipt footer |
| resources/js/pages/Cashier/Pos/types.ts | Added a shared `StoreInfo` type |
| resources/js/pages/Cashier/Pos/Index.tsx | Uses `StoreInfo` for the page prop and passes the whole `store` object to the receipt dialog |
| resources/js/pages/Cashier/Pos/ReceiptDialog.tsx | Print-only receipt now renders store name, address lines, TIN, phone/email and the configured receipt footer instead of a generic thank-you line |

## Summary
The receipt is built from `store_settings` rather than hardcoded text. Address lines and city/province/postal/country are rendered only when present, TIN is prefixed with `TIN:`, phone and email are joined on one contact line, and `receipt_footer` replaces the default "Thank you!" text (falling back to it when the setting is empty). Null fields are omitted so the receipt stays compact.

## Notes
- Verified in the live app after a checkout: the print-only receipt contained "Vinz Computer Store", "Kalaw Street", "Tangub City Misamis Occidental 7214", "Philippines", "TIN: 123-432-563", "vinzitech@gmail.com" and the configured footer. Phone is null in the current store settings, so it was omitted as intended.
- Print media still hides the dialog and app shell; the checkout flow closes the dialog and clears the cart after a successful sale.
- Pint, `types:check`, `build` and `vp check` pass with no warnings.
