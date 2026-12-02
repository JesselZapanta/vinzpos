# Audit: Customer information inputs in POS

**Date**: 2026-12-01 11:10:13
**Task**: Allow the cashier to input customer information without requiring a customer account

## Files Changed
| File | Changes |
|------|---------|
| resources/js/pages/Cashier/Pos/Index.tsx | Replaced the static Walk-in Customer block with Name and TIN (optional) inputs; added `customer_name` and `customer_tin` to the checkout payload; clears both after a successful sale |

## Summary
The POS now collects customer details directly on the sale — no customer account or lookup required. The fields are labelled and optional, with a note that no account is required. Values are sent to the checkout endpoint as `customer_name` and `customer_tin`.

## Notes
- The `POST /cashier/pos` endpoint is still part of the backend phase; the new fields are in the request payload but are not yet persisted. When that endpoint is built, it can store the values on the sale or create a lightweight customer row.
- Verified in the running app: the Customer information heading, both inputs, and the note are visible; no console errors.
- `npm run types:check` and `npm run build` pass.
