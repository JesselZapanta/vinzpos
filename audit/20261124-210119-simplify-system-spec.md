# Audit: Simplify System Specification

**Date**: 2026-11-24 21:01:19
**Task**: Simplify the Vinz POS specification to a simple POS and inventory for products and vendo.

## Files Changed
| File | Changes |
|------|---------|
| SYSTEM.md | Replaced the 832-line detailed spec with a lean 327-line spec. Removed suppliers, purchase orders, brands, returns/refunds, split payments, discounts/tax, CSV/report suite, settings page, and multi-branch detail. Kept login, three roles, POS, product inventory with stock ledger, vendo units/services/collections, dashboard, routes, mobile-first UI, and a six-step build order. Reduced the schema to 9 tables. |
| audit/README.md | Added this audit as the newest entry (#1) and renumbered previous entries. |

## Summary
Right-sized the plan for a small store. The system now has exactly three modules beyond login: POS, product inventory, and vendo inventory. Products use a simple stock-movement ledger (no stock column). Sales use one payment per sale with cash/GCash/Maya/card and a stored change amount. Vendo units store name, address, installed date, status, and serial; maintenance records store technician/type/date/description/cost/next service; collections store date, amount, collector, and notes. Totals are derived, not stored. Invoice numbers are `INV-` + zero-padded id. Store info is config-based instead of a settings page.

## Notes
- Documentation only — no application code, migrations, or routes changed.
- The previous detailed spec was intentionally replaced; its history remains described in the earlier audit files.
- Split payments and shared vendo sites are the only simplifications that would need new tables later (`payments`, `vendo_locations`).
- Next step: Phase 1 foundation (roles/users, login, layout).
