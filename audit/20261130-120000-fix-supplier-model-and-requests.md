# Audit: Fix Supplier Model and Requests

**Date**: 2026-11-30 12:00:00
**Task**: Fix Supplier model fillable and validation requests after migration rename/update

## Files Changed
| File | Changes |
|------|---------|
| app/Models/Supplier.php | Added `country`, `notes`, `status` to `$fillable`; Pint fixed `casts(): array{` → `array {` |
| app/Http/Requests/Admin/StoreSupplierRequest.php | Added rules for `country`, `notes`, `status`; corrected max lengths: city 150→100, province 150→100, postal_code 150→20 |
| app/Http/Requests/Admin/UpdateSupplierRequest.php | Same changes as Store request |

## Summary
The user renamed `contact_first_name`/`contact_last_name` in the migration and added unique name validation. The model and requests were aligned to those names but were missing 3 fields and had 3 incorrect max lengths. Fixed all, formatted with Pint, and ran `migrate:fresh --seed` to apply the renamed columns. Verified DB columns are now `contact_first_name`, `contact_last_name` with `country`, `notes`, `status` present.

## Notes
- The user decided to keep the contact first/last names (renamed from `supplier_*` to `contact_*`) rather than removing them.
- `name` now has unique validation (store + update with ignore on current ID).
- `migrate:fresh --seed` wiped existing data — all seeders re-ran successfully.
