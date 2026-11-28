# Audit: Atomic Name and Address Columns

**Date**: 2026-11-25 10:34:56
**Task**: Make name and address columns atomic to satisfy 1NF.

## Files Changed
| File | Changes |
|------|---------|
| database/migrations/2026_11_25_023411_split_names_and_addresses_into_atomic_columns.php | New forward-fix migration. `users.name` → `first_name`, `middle_name`, `last_name`, `suffix`. `suppliers.contact_person` → `contact_first_name`, `contact_last_name`. `suppliers.address` and `store_settings.address` → `address_line1`, `address_line2`, `city`, `province`, `postal_code`, `country` (default `Philippines`). Includes backfill from the old columns and a reversing `down()`. |
| audit/README.md | Added this audit as the newest entry (#1) and renumbered the previous entries. |

## Summary
Applied the recommended interpretation because the question was left unanswered: split person names and postal addresses into atomic components, but keep lookup/product names (`roles.name`, `categories.name`, `brands.name`, `products.name`, `suppliers.name` as company name, `store_settings.store_name`, `sale_items.product_name`) as single atomic labels. Added a new migration rather than editing already-applied migrations. Verified with `php -l`, Pint, `migrate --pretend`, and `php artisan migrate`; the resulting `users`, `suppliers`, and `store_settings` tables contain only the atomic columns.

## Notes
- Local dev had zero users and zero supplier/store rows, so the backfill had nothing to convert, but the migration handles populated tables.
- `users.name` was dropped. The Fortify starter kit's profile/update actions still reference `name`; those app files must be updated to use `first_name`/`last_name` before login/profile flows are exercised. No app code was changed here (migration only).
- If the user intended every `name` column to be split, a follow-up migration is needed for roles/categories/brands/products/store_name — not recommended because those are single labels, not composite personal names.
- `SYSTEM.md` still describes the old `name`/`address` columns and should be updated in a separate documentation task to match the schema.
