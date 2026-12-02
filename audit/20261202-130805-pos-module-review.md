# Audit: POS module review

**Date**: 2026-12-02 13:08:05
**Task**: Check the POS module for errors and verify it against the agreed specs

## Files Changed
| File | Changes |
|------|---------|
| none | Review only — no files were modified |

## Summary
Ran the POS feature suite (10/10 pass), scoped PHPStan (0 errors), `types:check`, `vp check` on all five POS frontend files, and confirmed both cashier routes. Reviewed the backend transaction, tax rule, stock rule, receipt data/format and the frontend cart/receipt behavior against the spec list.

## Verified correct
- `GET /cashier/pos` and `POST /cashier/pos` exist behind `auth` + `role:cashier`; guests get 401 and admins 403 in feature tests.
- Checkout is transactional, locks product rows, uses database prices, caps discount, computes tax from `prices_include_tax`, persists sale/items/payment/optional customer/negative stock movements, and rolls back on failure.
- Stock is blocked at zero and when quantity exceeds `on_hand`, both in the cart handlers and in the backend (JSON 422 with `has only N left.`).
- Customer fields are first name / last name / TIN, optional; walk-in needs no account.
- Receipt dialog is wide and two-column, does not close on outside click, requires received >= total, and prints a 57 mm receipt with store name/address/TIN/contact/footer and cashier name.
- Products paginate at 10; small screens show 2 cards + View more and hide the empty state below `md`; add/increment/remove show toasts.
- Money uses `formatMoney` with thousands separators; no ternaries in action blocks; the pinned 100vh workspace only applies on large fine-pointer viewports.
- Production build passes.

## Findings / deviations
- Invoice numbers are `INV-YYYY-####` (yearly `document_sequences` period), while `SYSTEM.md` specifies `{PREFIX}-{YYYYMMDD}-{0001}`. This follows the existing `GenerateDocumentNumber` action; change the period/format only if the daily format is required.
- The full test suite still has 33 errors and 1 failure from pre-existing auth/settings tests: `UserFactory` writes a nonexistent `name` column and those tests lack `RefreshDatabase` on the in-memory SQLite connection. None are in the POS suite.
- Full-project PHPStan reports pre-existing errors in admin controllers; the POS-scoped analysis is clean.
- Current store settings have `prices_include_tax = 0`, so recent sales correctly show `tax_total = 0.00`; earlier sales with the setting on show tax added. The rule responds to the setting as specified.
- The receipt preview shows a locally generated invoice number before confirming; the printed receipt uses the server-generated number.

## Notes
- No code changes were made; suggested follow-ups are the invoice format decision and the pre-existing test-suite/PHPStan cleanup.
