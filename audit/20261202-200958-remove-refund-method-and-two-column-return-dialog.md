# Audit: Remove refund method and widen Returns dialogs

**Date**: 2026-12-02 20:09:58
**Task**: Remove the refund method column from the Returns module, update the form, and make the dialogs two columns with a wider width

## Files Changed
| File | Changes |
|------|---------|
| database/migrations/2026_12_02_120552_drop_refund_method_from_returns_table.php | New guarded migration dropping `refund_method` from `returns` when present; applied to the live MySQL database |
| app/Actions/CreateReturn.php | Removed `refund_method` from input handling and the `returns` insert |
| app/Http/Requests/Admin/StoreReturnRequest.php | Removed the `refund_method` validation rule and unused `Rule` import |
| app/Models/SaleReturn.php | Removed `refund_method` from fillable attributes |
| resources/js/types/types.ts | Removed `RefundMethod` type and `refund_method` from `ReturnDocument` |
| resources/js/pages/Admin/Returns/Index.tsx | Removed refund method select and label; replaced the list column with the refund reference; both create and detail dialogs are now `sm:max-w-4xl` with a two-column `sm:grid-cols-2` layout; added a computed Total Refund panel |
| tests/Feature/ReturnsTest.php | Removed refund method payloads/assertions; replaced the method validation test with a required-reason test; return records now use `refund_reference` |

## Summary
The refund method field is fully removed from the Returns module, including the database, backend, form and table. Return dialogs are now 896 px wide on desktop with two columns: invoice search + returnable items on the left, reason/reference/totals on the right (stacked on mobile).

## Notes
- The base `create_returns_table` migration had already been edited by the user to omit `refund_method`; a guarded forward migration was needed because the live database still had the column, and inserts would otherwise fail on a NOT NULL enum with no default.
- Verified live: dialog width 896 px, two 415 px columns, 20 quantity inputs after selecting a sale, no Refund Method text, no console errors.
- `SYSTEM.md` still mentions `refund_method` in its schema table; left unchanged as it is a requirements document outside this task's scope.
- 9/9 Returns tests pass; Pint, scoped PHPStan, `types:check`, `vp check` and production build pass.
