# Audit: POS checkout backend

**Date**: 2026-12-02 10:15:40
**Task**: Implement the full backend for the POS checkout flow

## Files Changed
| File | Changes |
|------|---------|
| app/Models/Customer.php, Sale.php, SaleItem.php, Payment.php | New Eloquent models with fillable fields, decimal/datetime casts and typed relationships |
| app/Http/Requests/Cashier/StoreSaleRequest.php | New form request validating cart items, active products, optional customer fields, discount, payment method and reference |
| app/Actions/CreateSale.php | New transactional checkout action: locks product rows, checks stock, prices from the database, totals/tax, customer, invoice number, sale items, payment and negative stock movements |
| app/Exceptions/OutOfStockException.php | New exception rendering a JSON 422 with the product-specific message |
| app/Http/Controllers/Cashier/PosController.php | Added `store()` returning `201` with `message` and the loaded sale |
| routes/web.php | Added `POST /cashier/pos` (`cashier.pos.store`) inside the auth + role:cashier group |
| resources/js/pages/Cashier/Pos/Index.tsx | Checkout now posts the cart via the Wayfinder action, uses the server receipt for printing, and shows a processing state |
| resources/js/pages/Cashier/Pos/ReceiptDialog.tsx | Added submitting state to the Complete & Print button |
| tests/Feature/Cashier/PosCheckoutTest.php | New Pest feature test with 8 checkout scenarios |

## Summary
Completing a sale now persists a `sales` row, `sale_items` snapshots, a `payments` row, optional `customers` data and negative `stock_movements` in one database transaction. Prices and totals are computed from database rows — client-supplied `unit_cost`/`line_total`/`total` are ignored. The invoice number uses the existing `GenerateDocumentNumber` sequence with the store's `invoice_prefix` (`INV-YYYY-####`). Because selling prices already include tax, tax is extracted from the inclusive total using the store's `tax_rate`; no tax is added on top. Stock blocks a sale only when `on_hand <= 0`; overselling is allowed. The frontend posts with the generated Wayfinder route and prints the receipt returned by the server.

## Notes
- Customer details remain optional; when no fields are entered, `sales.customer_id` stays null. The frontend sends `payment_method: 'cash'` (payment UI was removed earlier); the backend still validates the full enum and optional reference.
- No factories or seeders were added for sale/payment entities: those records are created only by the checkout transaction, so a factory would bypass the invariants.
- Wayfinder was regenerated with `--with-form` to preserve the existing `.form()` helpers used by other pages.
- Verified: 8/8 new feature tests pass; a live browser checkout created `INV-2026-0002` in the dev database with 6 items, a payment and 6 negative sale movements; Pint, scoped PHPStan (0 errors), `types:check`, `build` and `vp check` pass.
- Pre-existing issues remain outside this change: the full suite has 33 errors/1 failure because `UserFactory` writes a nonexistent `name` column and several tests lack `RefreshDatabase` on the in-memory SQLite connection; full-project PHPStan reports pre-existing errors in admin controllers.
