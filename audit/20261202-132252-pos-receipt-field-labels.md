# Audit: Add field labels to the POS receipt

**Date**: 2026-12-02 13:22:52
**Task**: Label receipt values such as invoice number, date and other keys

## Files Changed
| File | Changes |
|------|---------|
| resources/js/pages/Cashier/Pos/types.ts | Added `paymentMethod` to `ReceiptData` |
| resources/js/pages/Cashier/Pos/Index.tsx | Receipt preview and server receipt now carry `paymentMethod: 'Cash'` |
| resources/js/pages/Cashier/Pos/ReceiptDialog.tsx | Printed receipt labels metadata (`Invoice Number`, `Date`, `Customer`, `Cashier`, `Payment Method`) and adds an `Item` / `Amount` header above the item lines |

## Summary
Values that previously appeared bare on the printed receipt now have explicit keys. The store TIN was already labelled; totals rows were already labelled. The item section now has a header row. All existing labels and the 57 mm width are unchanged.

## Notes
- Verified in print media emulation: receipt contained `Invoice Number: INV-...`, `Date: ...`, `Customer: ...`, `Cashier: ...`, `Payment Method: Cash`, `Item`/`Amount`, and retained all totals labels; width remained 56.997 mm (57 mm target). A live checkout returned 201, cleared the cart and produced no console exceptions.
- `types:check`, `build` and `vp check` pass with no warnings.
