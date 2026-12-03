# Audit: Sales History module (admin and cashier)

**Date**: 2026-12-02 14:56:58
**Task**: Implement the Sales History module for admin and cashier using the existing module conventions

## Files Changed
| File | Changes |
|------|---------|
| app/Http/Controllers/Admin/SalesHistory.php | Implemented `index`, `getdata` (search, status, date range, cashier filter) and `show` with items/payments/customer/cashier and store settings |
| app/Http/Controllers/Cashier/SalesHistory.php | Implemented the same endpoints restricted to `cashier_id = auth()->id()` for both list and detail |
| routes/web.php | Added six named routes: `admin.sales-history*`, `cashier.sales-history*` |
| resources/js/pages/Admin/SalesHistory/Index.tsx | Sales table, filters, pagination and sale detail/receipt dialog |
| resources/js/pages/Cashier/SalesHistory/Index.tsx | Same UI without the cashier filter/column |
| resources/js/types/types.ts | Added `Customer`, `SaleItem`, `Payment`, `Sale` types and `items_count` |
| resources/js/components/app-sidebar.tsx | Added Sales History nav entries; restored the Point of Sale link to `pos()` |
| tests/Feature/SalesHistoryTest.php | New feature tests covering access, filters, ownership and detail loading |

## Summary
Both roles get a paginated sales table with search (invoice/customer/cashier), status and date filters; admins also get a cashier filter. Clicking View rebuilds the sale detail from saved records (items, payments, customer, cashier) and offers a 57 mm receipt print using the existing `.print-receipt` CSS. Cashiers are scoped to their own sales on both `getdata` and `show`.

## Notes
- Followed the existing module pattern: `index()` renders the Inertia page, `getdata()` returns JSON consumed by axios, and pages handle their own search debounce/pagination with shadcn Table/Dialog/Select.
- Verified in the browser as admin and cashier: both pages render, load 39 sales, filters/pagination work, and the detail dialog shows the correct sale lines and totals with no console errors.
- 7/7 new Sales History tests pass; combined with POS tests 18/18 pass. Pint, PHPStan (0 errors), `types:check`, `vp check` and production build pass.
- The sidebar previously contained `/admin/pos` for the cashier POS link; it was restored to `pos()` (`/cashier/pos`) to fix the unused import and wrong URL.
