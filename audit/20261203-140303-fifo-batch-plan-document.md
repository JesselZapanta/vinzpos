# Audit: FIFO/batch implementation plan document

**Date**: 2026-12-03 14:03:03
**Task**: Write the FIFO/batch costing plan to a Markdown file without implementing it

## Files Changed
| File | Changes |
|------|---------|
| FIFO_BATCH_PLAN.md | New plan document covering the ledger-only design, schema columns, shared stock service, backend/report/seeder changes, concurrency rules, tests, rollout steps, out-of-scope items and risks |

## Summary
Documented the chosen FIFO design: `stock_movements` remains the single source of truth, with `batch_id` and `sale_item_id` columns; batch quantities are derived with `SUM(quantity) GROUP BY batch_id`. No application code was changed.

## Notes
- No backfill is planned because installs use `migrate:fresh --seed`; the seeder must create batch IDs for its movements.
- Explicitly deferred: serial numbers, expiry/FEFO, multi-location, derived cache, and any change to pricing/tax/receipts/roles.
