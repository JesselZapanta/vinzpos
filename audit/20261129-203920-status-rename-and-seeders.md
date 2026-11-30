# Audit: Rename is_active to Status and Add Computer Store Seeders

**Date**: 2026-11-29 20:39:20
**Task**: Rename `is_active` to `status` (tinyint 0/1) across all tables, migrate fresh with seed

## Files Changed
| File | Changes |
|------|---------|
| database/migrations/2026_11_25_022535_add_role_and_active_to_users_table.php | `is_active` → `status` |
| database/migrations/2026_11_25_022538_create_suppliers_table.php | `is_active` → `status` |
| database/migrations/2026_11_25_022539_create_products_table.php | `is_active` → `status` |
| app/Models/User.php | `$fillable` uses `status`; added `'status' => 'boolean'` cast |
| app/Http/Requests/Admin/UpdateUserRequest.php | Rule `is_active` → `status` |
| database/seeders/CategorySeeder.php | New — 14 computer-store categories |
| database/seeders/BrandSeeder.php | New — 19 computer brands |
| database/seeders/UserSeeder.php | Expanded to 3 users (admin, cashier, technician) |
| database/seeders/DatabaseSeeder.php | Added CategorySeeder and BrandSeeder |

## Summary
Standardized active/inactive flags to a single `status` column (tinyint, 0 = inactive, 1 = active) on users, products, and suppliers. Categories and brands already used `status`. Added computer-store seed data.

## Notes
- Committed as `644c65a`.
- `is_active` fully removed from code and DB (verified 0 columns).
- `migrate:fresh --seed` succeeded.
