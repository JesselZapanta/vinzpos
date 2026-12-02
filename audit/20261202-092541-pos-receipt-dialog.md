# Audit: Receipt confirmation dialog for POS checkout

**Date**: 2026-12-02 09:25:41
**Task**: Frontend-only receipt modal with a Received amount input and Complete & Print action

## Files Changed
| File | Changes |
|------|---------|
| resources/js/pages/Cashier/Pos/Index.tsx | Complete Sale now opens a receipt-styled Dialog instead of posting to the backend; added a receipt snapshot (invoice number, date, customer, item lines, subtotal/discount/VAT/total), Received input with change calculation and validation, and a Complete & Print action; removed the axios POST, submitting state and processing label |

## Summary
Clicking **Complete Sale** opens a receipt preview dialog: store name, local invoice number, timestamp, customer name, item lines with quantities and line totals, subtotal, discount, VAT-included and total. The cashier enters the amount received; change is computed live and the Complete & Print button stays disabled until the amount covers the total. Confirming shows a success toast, clears the sale, calls `window.print()` and closes the dialog. The shared `DialogContent` already blocks outside-click/pointer-down dismissal, so the modal stays open until Cancel, the close button, or confirmation.

## Notes
- Verified end-to-end in headless Chrome: dialog opens with the full receipt; empty Received shows "Received amount must cover the total." and disables the button; entering 200,000 for a 108,500 total shows change ₱91,500.00; confirming closes the dialog and the cart badge returns to "No items"; zero console exceptions.
- Frontend only: no request is sent to `POST /cashier/pos`. Invoice numbers are generated locally (`INV-YYYYMMDD-####`) and `window.print()` prints the current page with the receipt dialog open. When the backend lands, the snapshot/print action can be swapped for the API call and a receipt view.
- `npm run types:check`, `npm run build` and `vp check` pass with no warnings.
