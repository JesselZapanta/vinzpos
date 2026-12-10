# Audit: Suppliers module refresh

**Date**: 2026-12-10 11:18:39
**Task**: Bring the admin Suppliers module to the same standard as Users, Categories, Brands, and Products.

## Files Changed
| File | Changes |
|------|---------|
| app/Models/Supplier.php | Added the `purchaseOrders()` has-many relationship. |
| app/Http/Controllers/Admin/SupplierController.php | `getdata` now filters by status, searches phone, counts purchase orders, and returns directory `stats`. Delete now blocks suppliers that have purchase orders. |
| resources/js/pages/Admin/Supplier/Index.tsx | Rewritten as a page shell: hero with live stat cards, fetch/debounce logic, filter and pagination state, and dialog wiring. |
| resources/js/pages/Admin/Supplier/SupplierTable.tsx | New component: toolbar with search and shadcn status filter, contact/location columns, purchase order counts, status badges, skeletons, empty state, pagination, and delete confirmation. |
| resources/js/pages/Admin/Supplier/SupplierFormDialog.tsx | New create/edit dialog with supplier details, address fields, notes, and an Active supplier checkbox. |
| resources/js/types/types.ts | `Supplier` gains `purchase_orders_count` and `created_at`. |
| tests/Feature/SupplierManagementTest.php | New feature tests for status filtering/stats and the purchase-order delete guard. |

## Summary
- Suppliers now follow the same structure as the other modules: `Index.tsx` page shell + `SupplierTable` + `SupplierFormDialog`.
- The status select was replaced with an "Active supplier" checkbox; status is sent as a boolean.
- The backend returns `purchase_orders_count`, so the delete action is disabled for suppliers used by purchase orders and the API still enforces the same guard.
- Directory stats: total, active, inactive, and total purchase orders.
- Search now also matches phone in addition to name, contact names, and email.
- The table is mobile-first: Supplier + Actions (contact person, phone/email, location, order count, status dot) on phones; Orders/Status from `sm`; Contact from `lg`; Location/Created from `xl`. At 390px and 320px the table fits without horizontal scroll and row actions stay visible.

## Notes
- The old commented-out `products.supplier_id` guard was replaced with the real purchase-order reference check.
- Verified with `npx vp check`, `npm run types:check`, `npm run build`, and Pint.
- Pest: supplier, purchase order, and product suites pass — 6 tests, 39 assertions.
- Browser-verified: stats load, a supplier is created/edited/deleted, the checkbox reflects status, filters work and clear, delete is disabled for suppliers with orders, and mobile layouts fit at 390px and 320px.
