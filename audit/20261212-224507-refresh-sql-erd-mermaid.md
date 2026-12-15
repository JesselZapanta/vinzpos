# Audit: Regenerate SQL Dump, draw.io ERD, and Mermaid After `stock_batches`

**Date**: 2026-12-12 22:45:07
**Task**: Update the SQL dump, the draw.io ERD, and the Mermaid ERD to reflect the new `stock_batches` schema.

## Files Changed

| File | Changes |
|------|---------|
| `vinzpos.sql` | Regenerated as a schema-only MariaDB dump from the current live database. Includes the new `stock_batches` table, the reworked `stock_movements` table, and all framework tables. No `INSERT` data. |
| `vinzpos-erd.drawio` | Regenerated from the updated dump: **19 core tables**, **189 columns**, **21 relationships**. Added `stock_batches`, removed the old `stock_movements` self-reference, removed `product_id`/`unit_cost`/`unit_price` from movement tables, widened the canvas to 1920 px, and moved the legend below all tables. |
| `vinzpos-erd.mmd` | Regenerated Mermaid ERD with `STOCK_BATCHES`, `STOCK_BATCHES ||--o{ STOCK_MOVEMENTS`, and no `STOCK_MOVEMENTS` self-relation. |
| `audit/README.md` | Added this audit as the newest entry. |

## Summary

The previous ERD and SQL dump still described the pre-refactor schema. Both were regenerated from the current `vinzpos` database after the batch refactor:

- `stock_batches` now appears as its own entity with product, FIFO cost, selling price, received date, and notes.
- `stock_movements` now shows only the event/ledger columns and a `batch_id` FK.
- The old self-loop on `stock_movements` is gone.
- The `stock_batches 1 -> many stock_movements` relationship is shown in both formats.
- Invoice snapshots and polymorphic references remain documented as before; `users.role_id` remains a dashed logical key because no database FK exists.

## Verification

- `vinzpos.sql` parsed by the generator: **27 tables total**, no `INSERT INTO` statements, and `stock_batches` created before `stock_movements`.
- `vinzpos-erd.drawio` parsed successfully as XML.
- Draw.io counts: **19 tables**, **21 relationship edges**, page **1920 x 1904**.
- `stock_movements` label contains no `product_id`, `unit_cost`, or `unit_price`.
- No `edge-stock_movements-stock_movements-batch_id` self-loop exists.
- Batch relationships present:
  - `PRODUCTS ||--o{ STOCK_BATCHES : product_id`
  - `STOCK_BATCHES ||--o{ STOCK_MOVEMENTS : batch_id`
- Mermaid file contains `STOCK_BATCHES`, `STOCK_MOVEMENTS`, and the new batch relationship.

## Notes

- The SQL dump is schema-only, matching the original dump’s format.
- Framework tables are included in the SQL dump but excluded from the ERD and Mermaid for readability.
- The ERD generator is a one-off script in the approved temp directory, not a committed project file.
- Regenerate all three files again after any future schema change.
