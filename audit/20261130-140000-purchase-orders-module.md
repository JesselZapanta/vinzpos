# Audit: Purchase Orders Module

**Date**: 2026-11-30 14:00:00
**Task**: Implement the Purchase Orders module — master-detail POs with supplier, line items, status workflow, and stock receipt

## Files Changed
| File | Changes |
|------|---------|
| app/Actions/GenerateDocumentNumber.php | New — reusable race-safe sequence generator shared by product codes and PO numbers |
| app/Actions/GenerateProductCodes.php | Refactored to delegate sequence generation to `GenerateDocumentNumber` (public API unchanged) |
| app/Models/PurchaseOrder.php | New — fillable, `total` accessor, supplier/user/items relationships |
| app/Models/PurchaseOrderItem.php | New — fillable, purchaseOrder/product relationships |
| app/Models/StockMovement.php | New — fillable, product/user relationships (needed for stock receipt) |
| app/Http/Requests/Admin/StorePurchaseOrderRequest.php | New — supplier exists, items array with product/qty/unit_cost validation |
| app/Http/Requests/Admin/UpdatePurchaseOrderRequest.php | New — same rules for draft edits |
| app/Http/Controllers/Admin/PurchaseOrderController.php | New — index, getdata (orders + active suppliers/products), show, store, update, delete, order, receive, cancel |
| routes/web.php | Added 9 purchase-order routes under admin middleware |
| resources/js/pages/Admin/PurchaseOrder/Index.tsx | New — table + master-detail form (supplier, dynamic line items, totals), view dialog, status action buttons (Order/Receive/Delete/Cancel) |
| resources/js/types/types.ts | Added `PurchaseOrder`, `PurchaseOrderItem` types + `purchaseOrder` entry in `Types` |
| resources/js/components/app-sidebar.tsx | Added "Purchase Orders" nav item with `ClipboardList` icon |

## Summary
Built the first transactional module. POs have a draft → ordered → received → cancelled workflow. Receiving a PO creates `purchase_receipt` stock movements for each item, updates product cost prices, and stamps `received_at`. Only draft POs can be edited/deleted; received POs cannot be cancelled or re-received. PO numbers use `document_sequences` (`PO-2026-0001`).

## Notes
- Verified with PHPUnit full-lifecycle test: GETDATA, CREATE (PO-2026-0001, total 1100), SHOW, UPDATE (total 2400), ORDER, RECEIVE (1 stock movement qty 20, product cost updated to 120), guards on edit/double-receive/delete-cancelled all return 400 with clear messages. 6 assertions passed.
- Found and fixed during testing: created-order response missing `status` (DB default not on in-memory model) → added `refresh()`.
- `npm run types:check`, `npm run build`, Pint all pass.
- Intentionally no seeder yet — POs are transactional records best created through the UI.
