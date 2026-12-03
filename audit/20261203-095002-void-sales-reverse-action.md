# Audit: Void Sales list limited to voided sales with Reverse action

**Date**: 2026-12-03 09:50:02
**Task**: Show only voided sales in getdata, add a Reverse action, and keep all logic inside VoidSaleController

## Files Changed
| File | Changes |
|------|---------|
| app/Http/Controllers/Admin/VoidSaleController.php | Removed the `VoidSale` action dependency; void and reverse logic now live in this controller as transactional private methods; `getdata()` keeps `status = voided`; `search()` is limited to completed sales for the Add Void form; added `reverse()` endpoint with row locking, guards and negative `void_reversal` movements |
| routes/web.php | Added `POST /admin/void-sales/{id}/reverse` named `void-sales.reverse` |
| resources/js/pages/Admin/VoidSales/Index.tsx | List is voided-only with View/Reverse row actions; dialog supports `void`, `view` and `reverse` modes; Reverse posts to the new endpoint; Status column removed as redundant |
| tests/Feature/VoidSaleTest.php | Updated list/search expectations; added reverse success, non-voided rejection, with-returns rejection and cashier-forbidden tests |

## Summary
The Void Sales page is now a register of voided sales only. Each row has a Reverse button that restores the sale to `completed` and deducts the stock that was returned by the void, preserving all records and adding a negative `void_reversal` movement.

## Notes
- The user removed `app/Actions/VoidSale.php` from the working tree; all domain logic is now in `VoidSaleController` as requested, with no new controller created.
- Reversing a sale with returns is rejected; returning on a voided sale is already rejected by `CreateReturn`.
- Verified live: getdata returns only voided records, Reverse opens a detail dialog with an enabled action and no console errors.
- 12/12 Void Sale tests pass; Pint, scoped PHPStan, `types:check`, `vp check` and production build pass.
- All work is uncommitted/unpushed.
