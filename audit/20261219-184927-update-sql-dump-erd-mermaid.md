# Audit: Refresh SQL Dump, ERD, and Mermaid Diagrams

**Date**: 2026-12-19 18:49:27
**Task**: Update the SQL dump, ERD, and Mermaid artifacts to match the current database schema.

## Files Changed

| File | Changes |
|------|---------|
| `vinzpos.sql` | Regenerated structure-only MariaDB dump (`mysqldump --skip-comments --no-data --databases vinzpos`): 33 tables, 0 inserts, includes all 6 service tables and updated `customers.contact` / `stock_movements.service_job_item_id` definitions; no `service_invoice_payments` table. |
| `deploy-byethost/vinzpos-database.sql` | Regenerated full data dump (`mysqldump --skip-comments vinzpos`): 33 tables, 288,717 bytes, includes service tables, current data, and removal of `service_invoice_payments` and its migration row. |
| `vinzpos-erd.mmd` | Regenerated Mermaid ERD from live `information_schema`: 25 business tables (framework tables excluded), 36 relationships, including `SERVICE_TYPES`, `SERVICE_JOBS`, `SERVICE_JOB_ASSIGNMENTS`, `SERVICE_JOB_ITEMS`, `SERVICE_INVOICES`, `SERVICE_INVOICE_ITEMS`, `customers.contact`, `stock_movements.service_job_item_id`, service movement enum types, and logical `roles` → `users` FK. |
| `vinzpos-erd.drawio` | Regenerated draw.io ERD with 6 grouped sections (new **SERVICE & BILLING** column), 25 table cards, 36 relationship edges, updated legend, and dynamic page size; XML validated (72 cells, no duplicate/missing IDs). |
| `vinzpos-erd.png` | Re-rendered ERD image from the new layout: `2300×1926` PNG showing all 6 groups, new service tables/relationships, and updated legend. |
| `SYSTEM.md` | Updated the section 6.2 Mermaid `erDiagram` block with products/stock_batches and all service job/billing relationships (21 insertions, 3 deletions). |

## Summary

- Root structure dump and deployment data dump now match the current 33-table database.
- Framework tables (`cache`, `cache_locks`, `failed_jobs`, `job_batches`, `jobs`, `migrations`, `password_reset_tokens`, `sessions`) remain excluded from the ERD/Mermaid business views, leaving 25 documented business tables.
- ERD now includes a dedicated **SERVICE & BILLING** group with the six service tables and their FK links to `users`, `customers`, `service_types`, `products`, and `stock_movements`.
- Mermaid source and `SYSTEM.md` diagram now reflect the same service relationships (assignments, used items/stock consumption, invoices/invoice items, voiding, and fee lines).

## Verification

- `vinzpos.sql`: 33 `CREATE TABLE` statements, 0 `INSERT INTO`, includes `service_jobs`, excludes `service_invoice_payments`.
- `deploy-byethost/vinzpos-database.sql`: 33 tables (`service_invoice_items`, `service_invoices`, `service_job_assignments`, `service_job_items`, `service_jobs`, `service_types` present; `service_invoice_payments` absent; migration rows for invoices/items only).
- `vinzpos-erd.drawio`: valid XML, 1 diagram, 72 cells, 25 `table-*` nodes, 36 `edge-*` nodes, no duplicate IDs, all edge sources/targets resolve.
- `vinzpos-erd.mmd`: 25 entity blocks, 36 relationship lines (service entities/FKs present).
- `vinzpos-erd.png`: 2300×1926, 310,814 bytes; visually inspected.
- `git diff --stat SYSTEM.md` — 1 file changed, 21 insertions(+), 3 deletions(-).

## Notes

- No application PHP/JS code, build assets, or deploy upload zip changes were needed; the SQL dump artifact is outside the upload zip.
- `vinzpos.sql` is the structure-only root baseline dump (with `CREATE DATABASE`/`USE`), while `deploy-byethost/vinzpos-database.sql` is the full deployment data dump.
- Nothing was committed or pushed.
