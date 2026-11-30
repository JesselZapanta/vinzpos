# Audit: Initial Project Setup and Users Module

**Date**: 2026-11-28 20:17:59
**Task**: Initialize git repo, push project, fix users/customers migrations and module

## Files Changed
| File | Changes |
|------|---------|
| database/migrations/0001_01_01_000000_create_users_table.php | Added `first_name`, `middle_name`, `last_name`, `suffix`, `role_id` (nullable→default 1); removed `name` |
| database/migrations/2026_11_25_022535_add_role_and_active_to_users_table.php | Fixed duplicate `role_id` column (removed from this migration) |
| database/migrations/2026_11_28_060042_create_customers_table.php | New — `first_name`, `last_name`, `tin` (all nullable) |
| database/migrations/2026_11_28_060943_add_customer_id_to_sales_table.php | New — nullable FK to customers |
| app/Models/User.php | Fillable updated, `role_id` added, casts |
| app/Http/Requests/Admin/StoreUserRequest.php | Fixed authorize, validation rules, reused traits |
| app/Http/Requests/Admin/UpdateUserRequest.php | Fixed authorize, added rules, route param `user` → `id` |
| app/Http/Controllers/Admin/UserController.php | Pass roles via Inertia, password guard, getdata returns users + roles |
| resources/js/pages/Admin/Users/Index.tsx | Full CRUD with role dropdown, 2-col form, spinner loading |
| resources/js/components/ui/popover.tsx | Added `PopoverClose` export |
| resources/js/hooks/use-initials.tsx | Takes `firstName`, `lastName` separately |
| resources/js/components/{app-header,user-info}.tsx | Updated for new initials API and name fields |
| resources/js/types/auth.ts | Added name fields, Role type |

## Summary
Set up git and pushed initial code. Fixed the registration/name schema (split `name` into first/middle/last/suffix), added customers table with TIN, and linked sales to customers. Built the Users admin module with role management.

## Notes
- First commit `0fad1d6`.
- Fixed SQLSTATE 1364 (`role_id` no default) and duplicate column errors via `migrate:fresh`.
- CI checks were failing (formatting, missing return types, stale tests) — left as-is per user request.
