# Audit: Convert product and brand uploads to WebP

**Date**: 2026-12-04 22:37:13
**Task**: Implement Intervention Image v3 to convert JPG/PNG uploads to WebP

## Files Changed
| File | Changes |
|------|---------|
| composer.json / composer.lock | Required `intervention/image:^3.0` (installed 3.0.0) |
| app/Actions/StoreWebpImage.php | New shared service: reads the upload, converts to WebP at quality 85, stores on the public disk, returns the path; handles old-file deletion |
| app/Http/Controllers/Admin/ProductController.php | Injected the service; product create/update/delete now store/delete WebP files |
| app/Http/Controllers/Admin/BrandController.php | Same for brands |
| tests/Feature/ProductPhotoTest.php | Asserts stored filenames end in `.webp` |
| tests/Feature/BrandPhotoTest.php | Same |

## Summary
Product and brand uploads are now decoded and re-encoded to WebP with Intervention Image v3 using the GD driver. Files are stored as `<directory>/<uuid>.webp` on the public disk; replacing or removing a photo deletes the previous WebP file.

## Notes
- Composer initially resolved v4; pinned to `^3.0` and installed exactly 3.0.0 as requested.
- GD reports WebP and AVIF support; Imagick is not installed.
- 2/2 photo tests pass with 24 assertions (including `.webp` extension), PHPStan and Pint pass, and `types:check`/build remain green.
- Composer reports 8 pre-existing security advisories in unrelated packages.
- Uncommitted/unpushed.
