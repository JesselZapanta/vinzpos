# Audit: Returns module review

**Date**: 2026-12-02 21:19:24
**Task**: Check the Returns & Refunds module across migrations, backend, frontend, routes and tests

## Files Changed
| File | Changes |
|------|---------|
| None | Review only; no code changes made |

## Summary
Reviewed the full Returns module and ran verification. Live schema matches the code (`returns` has no refund method/reference columns). Routes are admin-only and resolve correctly. Backend transaction, row locking, remaining-quantity enforcement, immutable line refunds and stock restoration are covered by tests. Frontend has the PO-style sale select, single-column dialogs, detail card, price column and correct column spans. All checks pass: 16/16 (Returns + Sales History) tests, Pint, scoped PHPStan, `types:check`, `vp check`, production build, and live browser smoke tests.

## Notes
- Documentation drift: `SYSTEM.md` lines 459-460 still list `refund_method` and `refund_reference` although both columns were removed from the database and code.
- The forward migrations that dropped those columns from already-migrated databases are no longer present on disk (their records remain applied locally). Fresh installs are fine because the base create-migration omits both columns, but any other already-migrated environment would keep the stale columns; the old `refund_method` enum was NOT NULL without a default, so inserts would fail there.
- `getdata()` returns all completed sales with every list fetch to populate the combobox. Fine at current scale, but a dedicated options endpoint loaded when the dialog opens would scale better.
- `line_refund` is based on the original unit price only (no tax/discount allocation), per the agreed returns decision.
- Everything is uncommitted/unpushed.
