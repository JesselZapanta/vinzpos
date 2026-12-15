# Audit: Consolidated Migrations and Fresh Seed

**Date**: 2026-12-12 13:03:48
**Task**: Consolidate all table migrations to one migration file per table, then run `migrate:fresh --seed`.

## Files Changed

| File | Changes |
|------|---------|
| `database/migrations/` | Removed all original create/alter migration files (including the one-off invoice backfill) and replaced them with 25 consolidated table migrations. |
| `database/migrations/0001_01_01_000000_create_roles_table.php` | Roles table plus the three default roles. |
| `database/migrations/0001_01_01_000001_create_users_table.php` | Users table with role/status and two-factor columns merged into the original create. |
| `database/migrations/0001_01_01_000002..000008_*` | Separate password reset, sessions, cache, cache locks, jobs, job batches, and failed jobs tables. |
| `database/migrations/2024_01_01_000000_create_passkeys_table.php` | Passkeys table retained as a standalone table migration. |
| `database/migrations/2026_11_25_000001..000015_*` | Consolidated application tables: categories, brands (with photo), suppliers, customers, products (with photo), purchase orders, purchase order items, sales (with customer), sale items, payments, returns, return items, stock movements (with batch/sale item/unit price), document sequences, and store settings. |
| `tests/Feature/GenerateDocumentNumberTest.php` | Replaced the obsolete invoice-backfill test with coverage for per-type/per-period document sequence increments. |

## Summary

Every database table now has exactly one schema migration file. Previously split `create` and `alter` migrations were merged into the final table definitions, preserving the live schema's columns, defaults, indexes, and foreign keys. The legacy invoice backfill migration was removed because the database is rebuilt from scratch and seeded; new invoices use the normal document sequence action.

## Verification

- `php artisan migrate:fresh --seed --no-interaction` — passed.
- All 25 table migrations ran successfully.
- Seeders completed: roles, users, categories, brands, products, store settings, suppliers, and purchase orders.
- Seeded state: 3 roles, 3 users, 14 categories, 19 brands, 28 products, 8 suppliers, 8 purchase orders, 28 stock movements, 1 store setting.
- Migration/table mapping check: 25 migration files, 25 unique tables, no duplicate table definitions.
- Schema comparison against the pre-consolidation MySQL schema: matching columns, types, defaults, nullability, indexes, and foreign keys. Only two auto-generated FK index names differ (`_foreign` vs `_index`), with identical columns and behavior.
- Schema and document-number tests: `GenerateDocumentNumberTest`, `ReportsTest`, `SalesHistoryTest`, and `PosCheckoutTest` — 29 passed, 229 assertions.
- Full suite note: 100 tests passed; the remaining 33 errors are pre-existing tests that use the database without `RefreshDatabase`, so SQLite has no `users` table. The consolidated migrations themselves pass in all tests that refresh the database.

## Notes

- `fresh` dropped and rebuilt the MySQL database as requested; all current data was intentionally replaced by seed data.
- The legacy backfill migration and its obsolete test were removed; document number generation is covered by `GenerateDocumentNumberTest`.
- No application routes, models, or seeders required changes.
