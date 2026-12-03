# Audit: Commit Sales History and Returns & Refunds work

**Date**: 2026-12-03 08:56:33
**Task**: Commit all uncommitted Sales History and Returns & Refunds work (admin and cashier)

## Files Changed
| File | Changes |
|------|---------|
| All modified/untracked source, migration, route, type, sidebar, test and audit files | Staged and committed together; no push performed |

## Summary
Committed the completed Sales History module and the admin/cashier Returns & Refunds modules, including migrations, shared `CreateReturn` action, controllers, form requests, models, routes, React pages, sidebar entries, types, spec cleanup and feature tests. The audit log through this entry is included in the commit.

## Notes
- User explicitly asked to commit only; nothing was pushed.
- Verification before commit: 25/25 relevant tests, Pint, scoped PHPStan, `types:check`, `vp check`, production build, and live browser checks for both roles.
- Outstanding non-blocking item: the forward migrations that dropped `refund_method` / `refund_reference` are absent from disk; local DB and fresh installs are correct.
