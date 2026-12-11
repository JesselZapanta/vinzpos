# Audit: Restrict Store Settings to Admins

**Date**: 2026-12-11 09:55:23
**Task**: Prevent cashiers from accessing the store settings page.

## Files Changed

| File | Changes |
|------|---------|
| `routes/settings.php` | Wrapped the store settings GET and PATCH routes in `role:admin`, returning 403 for cashiers and other non-admin roles. |
| `resources/js/layouts/settings/layout.tsx` | Hides the Store Settings tab for non-admin users and adjusts the settings description accordingly. |
| `tests/Feature/Settings/StoreSettingControllerTest.php` | Added a regression test asserting cashiers receive 403 for both viewing and updating store settings. |

## Summary

Store settings are now admin-only. Cashiers can still access their Profile, Security, and Appearance settings, but the Store Settings navigation item is hidden and direct requests to `/settings/store` return 403. Admin access and store settings updates remain unchanged.

## Verification

- `vendor/bin/pint --dirty --format agent` — passed.
- `npx vp check --fix resources/js/layouts/settings/layout.tsx` — passed.
- `npm run types:check` — passed.
- `npm run build` — passed.
- `php artisan test --compact tests/Feature/Settings/StoreSettingControllerTest.php` — 4 tests, 14 assertions passed.
- `php artisan route:list --path=settings/store -v` — both routes show `role:admin`.
- Browser checks: cashier settings navigation shows only Profile, Security, and Appearance; `/settings/store` returns 403 for the cashier; admin sees Store Settings and receives 200.

## Notes

- The restriction is enforced server-side, so it cannot be bypassed by entering the URL directly.
- Profile, security, and appearance settings remain available to all authenticated users.
