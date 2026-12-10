# Audit: Brands module refresh

**Date**: 2026-12-10 09:58:52
**Task**: Bring the admin Brands module to the same standard as Users and Categories, preserving the brand photo workflow.

## Files Changed
| File | Changes |
|------|---------|
| app/Models/Brand.php | Added the `products()` has-many relationship used for product counts. |
| app/Http/Controllers/Admin/BrandController.php | `getdata` now accepts a `status` filter, eager-loads `products_count`, and returns directory `stats` (total, active, inactive, branded products). |
| resources/js/pages/Admin/Brand/Index.tsx | Rewritten as a page shell: hero with live stat cards, fetch/debounce logic, filter and pagination state, and dialog wiring. |
| resources/js/pages/Admin/Brand/BrandTable.tsx | New component: toolbar with search and shadcn status filter, photo thumbnails, product counts, status badges, skeletons, empty state, pagination, and delete confirmation dialog. |
| resources/js/pages/Admin/Brand/BrandFormDialog.tsx | New create/edit dialog with name, description, photo upload/preview/removal, and an Active brand checkbox. Submits multipart form data with method spoofing for edits. |
| resources/js/types/types.ts | `Brand` gains `products_count` and `created_at`. |
| tests/Feature/BrandManagementTest.php | New feature tests for status filtering/stats and the delete guard for brands with products. |

## Summary
- Brands now mirror the Users/Categories structure: `Index.tsx` page shell + `BrandTable` + `BrandFormDialog`.
- The status select was replaced with an "Active brand" checkbox; FormData sends `1`/`0` so Laravel's boolean rule keeps passing.
- Photo handling is preserved: WebP conversion on upload, preview, remove-photo flag, and cleanup of replaced/deleted files through `StoreWebpImage`.
- The table is mobile-first: Brand + Actions (with photo thumbnail, status dot, and one-line description) on phones, Products and Status from `sm`, Description and Created from `lg`. At 390px and 320px the table fits without horizontal scroll and row actions stay visible.
- Backend filtering, product counts, and stats are covered by feature tests.

## Notes
- Photo URLs still resolve through `APP_URL` (`/storage/...`), unchanged from the previous behavior.
- Verified with `npx vp check`, `npm run types:check`, `npm run build`, and Pest (`BrandManagementTest`, `BrandPhotoTest`, `CategoryManagementTest`: 5 tests, 36 assertions).
- Browser-verified: stats load, photo upload shows a preview and stores a WebP, inactive creation works through the checkbox, the edit dialog restores the unchecked state, photo removal clears the thumbnail, and cleanup deletion works.
