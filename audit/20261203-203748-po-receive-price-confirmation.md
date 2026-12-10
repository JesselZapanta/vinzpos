# Audit: Require selling-price confirmation when receiving a PO

**Date**: 2026-12-03 20:37:48
**Task**: Add a Receive Stock dialog to Purchase Orders that requires reviewing/entering each item's selling price before receiving

## Files Changed
| File | Changes |
|------|---------|
| app/Http/Controllers/Admin/PurchaseOrderController.php | `receive()` validates a required selling price per PO item, passes it to `StockLedger::receive()` and updates the product's selling price and cost in the same transaction; `show()` returns the product selling price |
| app/Models/PurchaseOrderItem.php | Added generic PHPDoc to relations for static analysis |
| resources/js/pages/Admin/PurchaseOrder/Index.tsx | Receive actions now open a confirmation dialog listing product, qty, unit cost and an editable selling price per line; confirm posts the prices |
| resources/js/types/types.ts | Added `selling_price` to the PO item product type |
| tests/Feature/PurchaseOrderReceivingTest.php | New tests: missing prices rejected; confirmed price stored on batch and product |

## Summary
Receiving a PO now requires reviewing every line's selling price. The dialog is pre-filled from the product's current price and can be changed before confirming. The received batch captures the confirmed price, and the product's selling price is updated to it.

## Notes
- Live check: created a test PO, changed its selling price to ₱85,000 in the dialog, received it, and verified PO status `received`, product price ₱85,000, and batch `unit_price` ₱85,000. Test PO and its movement were cleaned up afterwards.
- 26/26 relevant tests pass; Pint, scoped PHPStan, `types:check`, `vp check` and build pass.
- Uncommitted/unpushed.
