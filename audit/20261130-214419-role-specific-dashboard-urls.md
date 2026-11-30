# Audit: Role-specific dashboard URLs

**Date**: 2026-11-30 21:44:19
**Task**: Add `/admin/dashboard` and `/cashier/dashboard` URLs with role middleware

## Files Changed
| File | Changes |
|------|---------|
| app/Http/Controllers/DashboardController.php | Now a thin redirect hub: admin → `admin.dashboard`, cashier → `cashier.dashboard`, others 403 |
| app/Http/Controllers/Admin/DashboardController.php | New controller rendering `Admin/dashboard` |
| app/Http/Controllers/Cashier/DashboardController.php | New controller rendering `Cashier/dashboard` |
| routes/web.php | Added `admin.dashboard` (inside `role:admin` group) and `cashier.dashboard` (inside new `role:cashier` group); gave all six `getdata` routes unique `*.getdata` names to fix duplicate Wayfinder exports |
| resources/js/pages/Admin/dashboard.tsx | Breadcrumb now uses `dashboard` from `@/routes/admin` |
| resources/js/pages/Cashier/dashboard.tsx | Breadcrumb now uses `dashboard` from `@/routes/cashier` |

## Summary
Split the single dashboard into role-specific URLs. `/dashboard` remains the Fortify post-login destination and now only redirects. Access control moved from the controller into the existing `role` middleware, so `/admin/dashboard` is guarded by `role:admin` and `/cashier/dashboard` by `role:cashier`. Regenerating Wayfinder exposed duplicate `admin.users`-style route names on the `getdata` endpoints, producing duplicate TS exports and a failed build; those six routes were renamed to `*.getdata`.

## Notes
- `npm run types:check` and `npm run build` pass; Pint and PHPStan pass on the changed PHP files.
- Wayfinder helpers: `dashboard()` → `/dashboard`, `dashboard()` from `@/routes/admin` → `/admin/dashboard`, `dashboard()` from `@/routes/cashier` → `/cashier/dashboard`.
- Technicians still receive 403 at `/dashboard` because no technician dashboard exists.
- Frontend calls `getdata` endpoints with hardcoded axios URLs, so renaming those routes does not affect the UI.
