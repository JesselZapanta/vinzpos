# Audit: Inventory + POS Migrations (3NF)

**Date**: 2026-11-25 10:27:57
**Task**: Create the database migrations only for the inventory + POS schema, normalized to 1NF/2NF/3NF.

## Files Changed
| File | Changes |
|------|---------|
| database/migrations/2026_11_25_022534_create_roles_table.php | New. Creates `roles` lookup and inserts admin/cashier/technician rows. |
| database/migrations/2026_11_25_022535_add_role_and_active_to_users_table.php | New. Adds `role_id` (indexed) and `is_active` to the existing Fortify users table; adds a DB-level FK on MySQL/MariaDB only. |
| database/migrations/2026_11_25_022536_create_categories_table.php | New. Creates `categories` lookup. |
| database/migrations/2026_11_25_022537_create_brands_table.php | New. Creates `brands` lookup. |
| database/migrations/2026_11_25_022538_create_suppliers_table.php | New. Creates `suppliers`. |
| database/migrations/2026_11_25_022539_create_products_table.php | New. Creates `products` with category/brand FKs, no stock column. |
| database/migrations/2026_11_25_022540_create_stock_movements_table.php | New. Creates the immutable stock ledger with per-receipt `unit_cost` and reporting indexes. |
| database/migrations/2026_11_25_022541_create_purchase_orders_table.php | New. Creates `purchase_orders`. |
| database/migrations/2026_11_25_022542_create_purchase_order_items_table.php | New. Creates `purchase_order_items` with unique (purchase_order_id, product_id). |
| database/migrations/2026_11_25_022543_create_sales_table.php | New. Creates `sales` with invoice number, cashier FK, totals, status, and date indexes. |
| database/migrations/2026_11_25_022544_create_sale_items_table.php | New. Creates `sale_items` with write-once product name/SKU/price snapshots. |
| database/migrations/2026_11_25_022545_create_payments_table.php | New. Creates `payments` (one row per tender, supports split payments). |
| database/migrations/2026_11_25_022546_create_returns_table.php | New. Creates `returns`. |
| database/migrations/2026_11_25_022547_create_return_items_table.php | New. Creates `return_items` linked to `sale_items` with unique (return_id, sale_item_id). |
| database/migrations/2026_11_25_022548_create_document_sequences_table.php | New. Creates `document_sequences` with unique (document_type, period). |
| database/migrations/2026_11_25_022549_create_store_settings_table.php | New. Creates `store_settings`. |
| audit/README.md | Added this audit as the newest entry (#1) and renumbered the previous entries. |

## Summary
Created and ran 16 focused migrations for the inventory + POS domain. The schema is normalized: 1NF (line items, payments, movements in separate tables), 2NF (surrogate keys with unique natural keys on line tables), 3NF (lookup data referenced by FK, no mutable duplicated master data). Stock is a ledger (`stock_movements`), so products have no stock column. Sale/return snapshots are write-once financial facts documented in `SYSTEM.md` and do not create update anomalies. No vendo tables were created.

## Notes
- Laravel v13.43.0, PHP 8.3, SQLite local dev. Verified with `php -l`, `vendor/bin/pint --format agent`, `php artisan migrate --pretend`, and an actual `php artisan migrate`; all 16 migrations applied cleanly.
- SQLite cannot safely add a foreign key to an existing table: the SQL builder rebuilds `users` and drops its original columns. `role_id` is therefore added as an indexed unsigned bigint on SQLite, with the DB-level FK applied only on MySQL/MariaDB. Eloquent relationships and validation enforce the relationship on SQLite. The `users` table was verified to retain all 13 of its original and new columns.
- All 25 expected tables exist; no vendo tables are present.
- No models, controllers, routes, seeders, or frontend files were added — migrations only, as requested.
- Next step: Eloquent models and relationships, then the inventory and POS feature code.
