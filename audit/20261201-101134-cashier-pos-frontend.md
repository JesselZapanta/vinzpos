# Audit: Cashier POS frontend

**Date**: 2026-12-01 10:11:34
**Task**: Build the frontend of the POS module for the cashier role first

## Files Changed
| File | Changes |
|------|---------|
| resources/js/pages/Cashier/Pos/Index.tsx | New POS screen: searchable product list with on-hand badges, cart with quantity steppers and remove, discount, VAT-inclusive totals, payment method select, optional reference number, checkout button |
| app/Http/Controllers/Cashier/PosController.php | New read-only controller providing active products (with derived `on_hand`) and store tax settings to the page |
| routes/web.php | Added `GET /cashier/pos` (`cashier.pos`) inside the `auth` + `role:cashier` group |
| resources/js/components/app-sidebar.tsx | Added "Point of Sale" to `cashierNavItems` using Wayfinder's `pos()` helper |
| resources/js/pages/Cashier/dashboard.tsx | Added a "New Sale" button linking to POS |

## Summary
Built the cashier-facing POS UI ahead of the backend sale logic. The page renders real seeded products and store settings through Inertia props, supports walk-in sales only, blocks adding products with zero stock, and computes totals with tax already included in the selling price. The checkout button posts to `/cashier/pos`; the `POST` endpoint, `Sale`/`SaleItem`/`Payment` models and stock deduction are intentionally deferred to the backend phase.

## Notes
- Mobile-first layout: single column by default, two-column at `lg`, touch targets `min-h-11`.
- Stock rule applied in the UI: block only when `on_hand <= 0`; buying more than on hand is allowed, as requested.
- VAT is not added on top. `tax_total` is the embedded portion: `total − total / (1 + tax_rate/100)`.
- `npm run build`, `npm run types:check`, Pint and PHPStan pass. Route is guarded by `role:cashier`, so admins cannot open it.
