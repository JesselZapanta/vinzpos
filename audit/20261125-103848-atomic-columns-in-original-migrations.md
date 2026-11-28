# Audit: Atomic Columns in Original Migrations

**Date**: 2026-11-25 10:38:48
**Task**: Remove the extra forward-fix migration and apply the atomic name/address changes directly in the original migration files.

## Files Changed
| File | Changes |
|------|---------|
| database/migrations/2026_11_25_023411_split_names_and_addresses_into_atomic_columns.php | Deleted. The forward-fix migration was removed per user instruction. |
| database/migrations/0001_01_01_000000_create_users_table.php | Replaced `name` with `first_name`, `middle_name` (nullable), `last_name`, and `suffix` (nullable). |
| database/migrations/2026_11_25_022538_create_suppliers_table.php | Replaced `contact_person` with `contact_first_name`/`contact_last_name` and `address` with `address_line1`, `address_line2`, `city`, `province`, `postal_code`, `country` (default `Philippines`). |
| database/migrations/2026_11_25_022549_create_store_settings_table.php | Replaced `address` with the same six atomic address columns. |
| audit/README.md | Added this audit as the newest entry (#1) and renumbered the previous entries. |

## Summary
Consolidated the atomic-column changes into the original create migrations instead of keeping a separate migration. The local SQLite database was rebuilt with `php artisan migrate:fresh`, so all 21 migrations now run from a clean slate and produce the final schema directly. No additional migration file exists beyond the original 16 domain migrations.

## Notes
- `migrate:fresh` dropped the local dev database first; it contained no application data.
- Verified with `php -l`, Pint, `migrate:fresh`, `db:table`, and `migrate:status`; `users`, `suppliers`, and `store_settings` contain only the atomic columns and no legacy `name`/`address` columns.
- Remaining `name` columns are atomic lookup labels (`roles`, `categories`, `brands`, `products`, supplier company name, store name) or framework fields (`passkeys.name`, `jobs.name`).
- Fortify profile actions still reference `users.name`; app code is out of scope for these migration-only tasks and must be updated later.
- `SYSTEM.md` still describes the old columns and needs a separate documentation update.
