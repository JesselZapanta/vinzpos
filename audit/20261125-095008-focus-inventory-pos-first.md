# Audit: Focus on Inventory + POS First

**Date**: 2026-11-25 09:50:08
**Task**: Edit `SYSTEM.md` so the project focuses on inventory and POS first, before adding the other features.

## Files Changed
| File | Changes |
|------|---------|
| SYSTEM.md | Added a delivery-phases section (Phase 1 = inventory + POS, Phase 2 = vendo, Phase 3 = dashboard/user management) with explicit "do not build yet" rules; tagged feature sections 3.2–3.6 with their phase; limited Phase 1 migrations to `users`, `categories`, `products`, `stock_movements`, `sales`, `sale_items`; added a Phase column to the routes table grouped by phase; marked the vendo UI/workflows as Phase 2; rewrote the build order around the phases with a Phase 1 sign-off gate; noted that user accounts are seeded in Phase 1 and the management UI arrives in Phase 3. |
| audit/README.md | Added this audit as the newest entry (#1) and renumbered the previous entries. |

## Summary
Restructured the spec around phased delivery. Phase 1 is now explicitly the only active scope: foundation plus product inventory and POS. Vendo (units, services, collections) is Phase 2. Dashboard analytics and user-management screens are Phase 3. No schema or design changes were made — the final data model is the same; only what gets built and in which order changed.

## Notes
- Documentation only — no application code, migrations, or routes changed.
- The dashboard page still exists in Phase 1 as a simple landing page; its analytics content is deferred to Phase 3.
- Phase 1 ends with a hardening step (feature tests, mobile QA, `npm run build`, Pint, PHPStan) and a sign-off before Phase 2 begins.
- Next step: Phase 1 foundation — role column, seeded admin/cashier/technician accounts, active-user middleware, and the app layout/navigation.
