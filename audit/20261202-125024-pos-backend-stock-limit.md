# Audit: Enforce stock limit in POS checkout backend

**Date**: 2026-12-02 12:50:24
**Task**: Make the backend reject a sale quantity greater than the available stock

## Files Changed
| File | Changes |
|------|---------|
| app/Actions/CreateSale.php | Added a per-item check inside the checkout transaction: when `quantity > on_hand`, throws `OutOfStockException` with `<name> has only N left.` (JSON 422) |
| tests/Feature/Cashier/PosCheckoutTest.php | Replaced the overselling-allowed test with a rejection test asserting no sale, item, payment or movement is persisted; added a test that a quantity equal to stock is allowed |

## Summary
The cart limit introduced in the UI is now enforced server-side too. `CreateSale` still blocks zero-stock products with `<name> is out of stock.`, and now also blocks quantities above the current summed stock with the same message the toast shows. Because the check runs inside the transaction after `lockForUpdate()` on the products, concurrent checkouts cannot both pass the same limit.

## Notes
- 10/10 POS checkout feature tests pass, including rejection of quantity 3 with on-hand 1 and acceptance of quantity 2 with on-hand 2 (stock ends at 0).
- Pint and scoped PHPStan (0 errors) pass; no frontend changes were needed.
- This reverses the earlier overselling allowance in the backend; the UI and API now apply the same inventory rule.
