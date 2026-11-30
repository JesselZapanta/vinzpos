# Audit: Order Listings by Latest ID

**Date**: 2026-11-30 10:39:56
**Task**: Order admin listings by latest ID instead of created_at

## Files Changed
| File | Changes |
|------|---------|
| app/Http/Controllers/Admin/BrandController.php | `orderBy('created_at', 'desc')` → `orderBy('id', 'desc')` |
| app/Http/Controllers/Admin/CategoryController.php | Same change |
| app/Http/Controllers/Admin/ProductController.php | Same change |
| app/Http/Controllers/Admin/UserController.php | Same change |

## Summary
Changed all four admin controllers to order by `id` descending so newly created records (including seeded ones with null created_at) appear first.

## Notes
- Committed as `643e3e7`.
