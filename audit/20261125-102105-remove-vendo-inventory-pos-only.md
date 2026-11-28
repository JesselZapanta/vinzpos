# Audit: Remove Vendo from Current Spec — Inventory + POS Only

**Date**: 2026-11-25 10:21:05
**Task**: Remove the WiFi vendo module from `SYSTEM.md` so the current scope is strictly inventory + POS.

## Files Changed
| File | Changes |
|------|---------|
| SYSTEM.md | Rewrote the overview/scope to inventory + POS only; removed vendo objectives, permissions, dashboard KPIs, the entire vendo functional module, vendo reports, collection document prefix, vendo ERD entities, and the four vendo tables; removed vendo workflows, controllers/models/policies/services, frontend pages/components, routes, UI screens, validation rules, audit references, seeders, and tests; renumbered section 5.x and 7.x headings; consolidated all vendo ideas into a single deferred future-enhancement entry and an explicit deferred decision in §17; added a hard gate in §14 that Phase 1 stops before any vendo work. |
| audit/README.md | Added this audit as the newest entry (#1) and renumbered the previous entries. |

## Summary
Corrected a regression: the spec had been replaced externally with a full 1,034-line version that still contained vendo, and previous edits had been applied inside it. The spec is now 879 lines and contains no vendo tables, routes, pages, components, seeders, reports, or validation rules. Vendo appears only in explicit "deferred / not in current scope" notes. The current build scope is foundation, product catalog, stock ledger, purchasing, POS, sales/returns/voids, reporting, and hardening. Inventory + POS must be complete and signed off before vendo is started.

## Notes
- Documentation only — no application code, migrations, or routes changed.
- Grep verification found zero remaining `vendo_`, `/vendo`, `collection_prefix`, or vendo component references. The only "vendo" mentions are the intentional deferred-scope notes.
- Earlier audits (phase focus, pricing policy, sales/receipt retention) remain in the log; this audit supersedes the scope portion of those decisions.
- Next step: begin Phase 1 implementation with roles/users, active-user middleware, policies, layout, and seeders.
