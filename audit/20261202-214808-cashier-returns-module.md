# Audit: Cashier Returns & Refunds module

**Date**: 2026-12-02 21:48:08
**Task**: Mirror the Returns & Refunds module for cashiers, scoped to their own sales

## Files Changed
| File | Changes |
|------|---------|
| app/Http/Controllers/Cashier/ReturnController.php | New cashier controller with `index`, `getdata`, `sales`, `sale`, `show`, `store`; all queries scoped to `sale.cashier_id = Auth::id()`; store verifies sale ownership before calling `CreateReturn` |
| app/Http/Requests/Cashier/StoreReturnRequest.php | New cashier form request with the same sale/reason/item validation as admin |
| resources/js/pages/Cashier/Returns/Index.tsx | New page mirroring the admin Returns UI with `/cashier/returns` endpoints: search, list, PO-style sale combobox, single-column dialogs, sale-detail card, items table with Price, and detail view |
| routes/web.php | Added six cashier-only `returns` routes and the controller import |
| resources/js/components/app-sidebar.tsx | Added "Returns & Refunds" to the cashier navigation |
| tests/Feature/CashierReturnsTest.php | 9 new Pest feature tests covering role access, own-sale scoping for lists/options/details/show/store, return creation with stock restoration, and cross-cashier denial |

## Summary
Cashiers can now record and view returns on their own sales using the same workflow and design as admins. Cross-cashier access returns 404 (or 403 from role middleware), and returns still restore stock through the shared `CreateReturn` action.

## Notes
- Scoping is by the sale's `cashier_id`, so a cashier sees returns on their own sales even if another user processed them.
- Verified live after logging in as `cashier@vinzpos.com`: page loads with sidebar entry, Add Return loads only the cashier's completed sales, selecting one shows Item/Price/Sold/Remaining/Qty; restored the admin session afterwards.
- 9/9 new cashier tests pass; Pint, scoped PHPStan, `types:check`, `vp check` and production build pass.
- All work remains uncommitted/unpushed.
