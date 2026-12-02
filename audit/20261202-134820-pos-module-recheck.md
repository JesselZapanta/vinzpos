# Audit: POS module re-check

**Date**: 2026-12-02 13:48:20
**Task**: Re-verify the POS module after the unit badge and editable quantity changes

## Files Changed
| File | Changes |
|------|---------|
| none | Review only — no files were modified |

## Summary
Re-ran the POS feature suite (10/10), scoped PHPStan (0 errors), `types:check`, `vp check` on all five POS frontend files, production build, and a full headless checkout. Both cashier routes are present. The end-to-end flow opened the receipt, posted successfully (201), showed the success toast, closed the dialog, cleared the cart, and printed a 57 mm receipt with labelled invoice/date/customer/cashier fields and no payment-method line.

## Verified correct
- Stock badge includes the product unit (e.g. `meter`), and typed quantities are validated on blur/Enter with integer ≥ 1 and ≤ on-hand limits; steppers still work.
- Backend stock and tax rules, optional customer, cashier on receipt, store details on receipt, and 57 mm print width all still behave as specified.
- No console exceptions in the headless checkout; no POS lint, type or static-analysis errors.

## Outstanding / pre-existing
- Invoice numbers are `INV-YYYY-####` (yearly `document_sequences` period) rather than `SYSTEM.md`'s `{PREFIX}-{YYYYMMDD}-{0001}`; follows the existing action and remains a deliberate open decision.
- Stock-limit toasts omit the unit (`has only 94 left.`) while the badge includes it (`94 meter left`); cosmetic only.
- The full test suite still has 33 errors/1 failure from pre-existing auth/settings tests (`UserFactory` writes a nonexistent `name` column, missing `RefreshDatabase`); full-project PHPStan has pre-existing admin-controller errors.

## Notes
- Current store settings have `prices_include_tax = 0`, so recent sales correctly show zero tax; earlier sales with the setting on show tax added.
