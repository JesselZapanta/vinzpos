# Audit: Admin and cashier Returns modules review

**Date**: 2026-12-02 22:34:35
**Task**: Check both admin and cashier Returns & Refunds modules end to end

## Files Changed
| File | Changes |
|------|---------|
| None | Review only; no code changes made |

## Summary
Reviewed both Returns modules. Live schema matches the code (`returns` has no refund method/reference columns). All 12 routes (6 admin + 6 cashier) resolve with correct role prefixes; admin sees all returns while cashier queries are scoped by `sale.cashier_id`. The shared `CreateReturn` action enforces remaining-quantity limits, immutable unit-price refunds, daily numbering and positive return stock movements. Both UIs share the same structure: compact list, dialog-open sale combobox, single-column dialogs, sale-detail card, Price/Sold/Remaining/Qty table and detail view.

## Notes
- Verification passed: 25/25 tests (Returns, CashierReturns, SalesHistory), Pint, scoped PHPStan, `types:check`, `vp check`, production build, and live browser checks for both roles (admin and cashier page, sidebar, sale options, no console errors). Admin session restored after the cashier check.
- Both sides load sale options only when Add Return opens; `getdata()` responses contain only `returns`.
- Remaining follow-up from earlier reviews: the forward migrations that dropped `refund_method` / `refund_reference` are absent from disk. Local DB and fresh installs are correct, but other already-migrated environments would need those columns dropped.
- All work remains uncommitted/unpushed.
