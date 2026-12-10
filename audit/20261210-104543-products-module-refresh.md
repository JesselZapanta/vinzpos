# Audit: Products module refresh

**Date**: 2026-12-10 10:45:43
**Task**: Bring the admin Products module to the same standard as Users, Categories, and Brands while preserving FIFO batches, photos, and per-batch pricing.

## Files Changed
| File | Changes |
|------|---------|
| app/Http/Controllers/Admin/ProductController.php | `getdata` now filters by status, category, and brand; searches barcode as well; eager-loads category/brand; returns `on_hand`, `has_references`, and directory `stats` (total, active, inactive, low stock). |
| resources/js/pages/Admin/Product/Index.tsx | Rewritten as a page shell: hero with live stat cards, fetch/debounce logic, search/category/brand/status filter state, pagination state, and dialog wiring. |
| resources/js/pages/Admin/Product/ProductTable.tsx | New component: toolbar with search and shadcn category/brand/status filters, photo thumbnails, category/brand and price columns, stock with reorder threshold and low-stock warning, skeletons, empty state, pagination, and delete confirmation. |
| resources/js/pages/Admin/Product/ProductFormDialog.tsx | New create/edit dialog with product details, photo upload/preview/removal, unit/category/brand selects, pricing and reorder fields, the unsold-stock reprice option, open batch price editing, and an Active product checkbox. |
| resources/js/types/types.ts | `Product` gains the `brand` relation and `has_references`. |
| tests/Feature/ProductManagementTest.php | New feature tests for category/brand/status filtering, directory stats, `on_hand`, reference detection, and the delete guard. |

## Summary
- Products now follow the same structure as the other catalog pages: `Index.tsx` page shell + `ProductTable` + `ProductFormDialog`.
- The status select was replaced with an "Active product" checkbox; FormData still sends `1`/`0` for Laravel's boolean rule.
- Existing behavior is preserved: WebP photo handling, unit/category/brand selection, cost/selling/reorder fields, the "Update unsold stock price" option, and per-batch price inputs (disabled while the reprice option is checked).
- The backend now returns category/brand relations and `has_references`, so rows display names even for inactive categories/brands and deletion is disabled when a product is used in sales, purchase orders, or stock movements.
- Directory stats: total, active, inactive, and low stock (active products with `reorder_level > 0` and on-hand at or below the threshold).
- The table is mobile-first: Product + Actions (photo, wrapping name, SKU, category/brand, price, stock, low-stock note, status dot) on phones; Price/Stock/Status from `sm`; Category/Brand from `lg`; Cost from `xl`. At 390px and 320px the table fits without horizontal scroll and row actions stay visible.

## Notes
- The `has_references` alias is computed with raw `EXISTS` subqueries and declared with `as has_references` because `addSelect()` only honours array aliases for queryable values.
- Search now also matches barcode in addition to name and SKU.
- Verified with `npx vp check`, `npm run types:check`, `npm run build`, and Pint.
- Pest: product, stock, and catalog tests pass — `ProductManagementTest`, `ProductPhotoTest`, `FifoStockTest`, `PurchaseOrderReceivingTest`, `Cashier/PosCheckoutTest`, `BrandManagementTest`, `CategoryManagementTest` (33 tests, 166 assertions).
- Browser-verified: stats load, filters work and clear, photo upload previews, a product is created and edited (price update), low-stock styling appears, the delete guard disables row deletion, batch prices load and enable when the reprice checkbox is unchecked, and mobile layouts fit at 390px and 320px.
- The full test suite still has unrelated pre-existing auth/settings failures (`users` table schema mismatch); the catalog and stock suites pass.
