# Audit: Void Sales page shows all sales

**Date**: 2026-12-03 09:25:10
**Task**: Make the Void Sales page list all sales instead of only voidable ones

## Files Changed
| File | Changes |
|------|---------|
| app/Http/Controllers/Admin/VoidSaleController.php | Removed the `status = completed` constraint from both `getdata()` and `search()` so completed and voided sales are listed/searchable |
| resources/js/pages/Admin/VoidSales/Index.tsx | Added a Status column with Completed/Voided badges, caption changed to `List of Sales`, Void disabled for voided sales, search results label voided sales, column spans updated to 10 |
| tests/Feature/VoidSaleTest.php | Updated list/search expectations to include voided sales and assert their status |

## Summary
The Void Sales page now behaves like a sales register: every sale is visible with its status and return flag. Voiding is only offered when the sale is completed and has no returns; the search input can find voided sales too (they show as `Voided` and cannot be voided again).

## Notes
- Verified live: table headers include Status; sales with returns show `Has returns` and disabled Void; eligible sales have enabled Void; no console errors.
- 9/9 Void Sale tests pass; Pint, scoped PHPStan, `types:check`, `vp check` and production build pass.
- Uncommitted/unpushed.
