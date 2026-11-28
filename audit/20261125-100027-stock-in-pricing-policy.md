# Audit: Stock-In Pricing Policy

**Date**: 2026-11-25 10:00:27
**Task**: Clarify how product prices are handled when receiving new stock while existing stock is still on hand.

## Files Changed
| File | Changes |
|------|---------|
| SYSTEM.md | Documented that `selling_price` is manual and never auto-changes on stock-in; `cost_price` is only the latest-cost reference; each delivery keeps its actual cost in `stock_movements.unit_cost` and old movements are never revalued; PO receiving must not change selling price; inventory valuation is labeled as an estimate in v1; added batch/FIFO costing to future enhancements and added decision #16 to the assumptions table. |
| audit/README.md | Added this audit as the newest entry (#1) and renumbered the previous entries. |

## Summary
Settled the pricing policy for mixed-cost stock. Receiving stock records the delivery's real unit cost on its own ledger row. The product's `cost_price` may be updated to the latest cost for reference, but this never reprices existing stock, never changes `selling_price`, and never alters past receipts (sale items are snapshotted). Since v1 prices are product-level, an admin's manual selling-price edit applies to all remaining stock. Exact batch valuation is deferred; v1 inventory valuation is an estimate using the latest cost.

## Notes
- Documentation only — no application code, migrations, or routes changed.
- `SYSTEM.md` had been replaced externally with the full 1,034-line detailed spec since the previous audit; these edits were applied to that current version.
- If accurate margins per delivery are needed later, add FIFO/weighted-average costing (listed as future enhancement #15).
- Next step remains implementation of the inventory ledger and purchase receiving with the clarified rules.
