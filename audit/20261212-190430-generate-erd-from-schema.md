# Audit: Generate ERD from Database Schema

**Date**: 2026-12-12 19:04:30
**Task**: Create a faster way to produce an ERD for draw.io without manually drawing it.

## Files Changed

| File | Changes |
|------|---------|
| `vinzpos-erd.drawio` | New ready-to-open draw.io diagram generated from `vinzpos.sql`: 18 core tables, 184 columns, 21 relationship edges, domain colors, PK/FK/UQ badges, crow's-foot cardinality, legend, and layout. |
| `vinzpos-erd.mmd` | New Mermaid ER source for draw.io's Mermaid importer (auto-layout alternative) and compatible Markdown renderers. |
| `audit/README.md` | Added this audit as the newest entry and renumbered the remaining rows. |

## Summary

Generated the ERD directly from the live schema instead of drawing it by hand. A one-off Node script parsed every `CREATE TABLE` statement in `vinzpos.sql`, extracted columns, nullability, primary keys, unique keys, and foreign keys, then emitted:

1. A native draw.io XML file with fixed positions, colored table headers, editable table labels, relationship edges, and a legend.
2. A Mermaid ER diagram for one-paste import into draw.io or rendering in Markdown tools.

No application code, routes, migrations, or tests were changed.

## Verification

- `vinzpos-erd.drawio` parsed successfully as XML.
- Diagram contains **18 tables**, **21 relationship edges**, page size **1800 x 1914**.
- Table count matches the 18 core business tables in `vinzpos.sql`; framework tables were intentionally excluded.
- `users.role_id` is rendered as a dashed red `FK*` logical relationship because the database has no foreign key constraint for it.
- Snapshot and derived columns (`sale_items.product_name`, `sku`, `line_total`, invoice totals, refund totals, movement cost/price) are highlighted amber and documented in the legend.

## Notes

- The schema source is `vinzpos.sql` at the project root, so the ERD reflects the current database dump exactly.
- Framework tables excluded: `cache`, `cache_locks`, `jobs`, `job_batches`, `failed_jobs`, `migrations`, `password_reset_tokens`, `sessions`.
- `stock_movements.reference_type` + `reference_id` is documented as a polymorphic link in the legend rather than drawn as a foreign key, because its target table varies by movement type.
- To use the auto-laid-out version: open draw.io, choose **Arrange → Insert → Advanced → Mermaid**, then paste `vinzpos-erd.mmd`.
- Both ERD files are untracked and were not committed.
