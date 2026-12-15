# Audit: Disable Registration

**Date**: 2026-12-12 13:41:12
**Task**: Comment the register route and register page.

## Files Changed

| File | Changes |
|------|---------|
| `config/fortify.php` | Commented out `Features::registration()`, removing the Fortify `GET/POST /register` routes. |
| `app/Providers/FortifyServiceProvider.php` | Commented out the `Fortify::registerView(...)` binding so no registration page is rendered. |
| `resources/js/pages/auth/register.tsx` | Commented out the entire original page source and replaced it with an empty module, since its generated `@/routes/register` import no longer exists. |
| `audit/README.md` | Added this audit entry as the newest item. |

## Summary

Registration is disabled. Fortify no longer exposes the register routes, the register view is not bound, and the React register page is retained as commented source only. Login, password reset, email verification, two-factor authentication, passkeys, and existing admin-created users are unchanged.

## Verification

- `php artisan route:list --path=register -v` — no matching routes.
- `php artisan test --compact tests/Feature/Auth/RegistrationTest.php` — 2 tests skipped because the registration feature is disabled.
- `npx vp check --fix` / `vendor/bin/pint --dirty --format agent` — passed.
- `npm run types:check` — passed.
- `npm run build` — passed.

## Notes

- The register page is commented rather than deleted, preserving the original form for future reference.
- New users must be created by an administrator through the Users module.
