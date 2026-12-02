# Audit: Daily POS invoice numbers

**Date**: 2026-12-02 14:17:30
**Task**: Generate invoice numbers as `INV-YYYYMMDD-####` to avoid duplicates

## Files Changed
| File | Changes |
|------|---------|
| app/Actions/GenerateDocumentNumber.php | Added an optional `$period` argument; defaults to the yearly `Y` period so existing callers are unchanged |
| app/Actions/CreateSale.php | Invoice generation now uses `Ymd` for both the printed date segment and the sequence period |
| tests/Feature/Cashier/PosCheckoutTest.php | Asserted the `INV-YYYYMMDD-####` format, today's date segment, and unique sequential numbers for two sales on the same day |

## Summary
Invoices now use a per-day sequence: `INV-{YYYYMMDD}-{0000}`. `GenerateDocumentNumber` keeps its yearly default, so PO numbers, SKUs and barcodes remain `YYYY`-perioded. A new daily `document_sequences` row is created automatically (`INV` / `20261202`), so numbering restarts each day and cannot collide with earlier yearly numbers.

## Notes
- Verified in the live app: a checkout produced `INV-20261202-0034`; `document_sequences` shows `INV/20261202` alongside unchanged `PO/2026`, `SKU/2026` and `BARCODE/2026` rows.
- 11/11 POS feature tests pass; Pint, scoped PHPStan (0 errors) and `types:check` pass. The earlier invoice-format deviation is now resolved.
