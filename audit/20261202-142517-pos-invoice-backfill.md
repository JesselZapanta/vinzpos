# Audit: Backfill old POS invoice numbers

**Date**: 2026-12-02 14:25:17
**Task**: Backfill existing yearly-format invoice numbers to the new daily format

## Files Changed
| File | Changes |
|------|---------|
| database/migrations/2026_12_02_062119_backfill_pos_invoice_numbers.php | New migration that renumbers `INV-YYYY-NNNN` sales to `INV-YYYYMMDD-NNNN`, keeps the old number in `notes`, and advances the daily `document_sequences` counter; reversible via `down()` |
| tests/Feature/PosInvoiceBackfillTest.php | New feature test covering collision-free renumbering and rollback |

## Summary
The migration finds old-format invoices using a portable `LIKE 'INV-____-____'` pattern, groups them by the sale date, computes the highest already-used daily sequence for that date, and assigns the next free numbers. Existing daily invoices are never overwritten and the old invoice number is preserved in `sales.notes`. The daily `document_sequences` row is raised to the highest assigned number; the old yearly sequence row is left untouched.

## Notes
- Applied to the dev database: the 3 old invoices became `INV-20261202-0035`, `0036`, `0037` (today's daily sequence was already at 0034), with notes `Renumbered from INV-2026-0001` etc. All 37 sales now have 37 distinct daily-format numbers; no old-format rows remain.
- Verified rollback (`migrate:rollback --step=1`) restored the original numbers and cleared the notes, then re-applied the migration.
- The new test covers both `up()` and `down()` on SQLite, including collision avoidance against an existing daily invoice; 12/12 POS-related tests pass. Pint passes.
