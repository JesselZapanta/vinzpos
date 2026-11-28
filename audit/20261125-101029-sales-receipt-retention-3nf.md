# Audit: Sales/Receipt Retention & 3NF Reporting

**Date**: 2026-11-25 10:10:29
**Task**: Make sure sales and receipt records are kept for reporting while the database stays normalized to 3NF.

## Files Changed
| File | Changes |
|------|---------|
| SYSTEM.md | Added permanent-retention rules and receipt rebuild notes in §5.6; documented that reports aggregate operational tables with no report-only tables in §5.7; removed the redundant `return_items.unit_refund` column (refund unit price is reached through `sale_item_id`); reworded §6.1 to distinguish 3NF master data from write-once financial snapshots; added §6.5 covering 3NF, receipt retention, receipt reproduction, store-settings versioning, and reporting indexes; added versioned store settings to future enhancements; added retention/immutability to security notes and decision #17 to the assumptions table. |
| audit/README.md | Added this audit as the newest entry (#1) and renumbered the previous entries. |

## Summary
Confirmed the design keeps permanent sales and receipt history without duplicating mutable master data. Sales, sale items, payments, returns, return items, and stock movements are never hard-deleted. Receipts are rebuilt from `sales` + `sale_items` + `payments` (+ returns), with sale items storing write-once snapshots of product name, SKU, and unit price so reprints stay historically accurate. Master data (products, categories, brands, suppliers, roles, vendo locations) remains 3NF with foreign keys; the only redundancy is write-once financial snapshots, which create no update anomalies. Reports are SQL aggregates over the operational tables — no report tables or duplicate summary rows. The redundant `return_items.unit_refund` was removed because the original price is already available via `sale_item_id`.

## Notes
- Documentation only — no application code, migrations, or routes changed.
- Strictly normalized reporting would drop stored line/document totals and recompute them; the spec keeps them as write-once financial facts to protect receipt totals and rounding. This trade-off is documented in §6.5.
- If exact historical store identity on reprints becomes a legal requirement, add `store_setting_versions` (future enhancement #16) instead of copying header text per sale.
- Reporting indexes to add during implementation: `sales(status, sold_at)`, `sale_items(product_id)`, `payments(sale_id, method)`.
