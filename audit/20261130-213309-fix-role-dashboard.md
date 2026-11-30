# Audit: Fix role middleware and role-based dashboards

**Date**: 2026-11-30 21:33:09
**Task**: Fix all issues found during review of the role middleware, dashboard controller, and role-based dashboard pages

## Files Changed
| File | Changes |
|------|---------|
| routes/web.php | Restored `->name('dashboard')` on the `/dashboard` route; admin route group guarded by `role:admin` |
| app/Http/Controllers/DashboardController.php | New controller rendering `Admin/dashboard` for slug `admin` and `Cashier/dashboard` for slug `cashier`; added `Response` return type, early returns, removed unused import |
| app/Http/Middleware/EnsureRole.php | Role-check middleware using variadic slugs; formatted by Pint |
| bootstrap/app.php | Registered the `role` middleware alias |
| app/Models/User.php | Added `@property Role|null $role` PHPDoc and typed `role(): BelongsTo` with generic parameters |
| app/Http/Middleware/HandleInertiaRequests.php | Shared the authenticated user with the `role` relation loaded |
| resources/js/types/auth.ts | Added optional `role` on `User` and `slug`/`description` on `Role` |
| resources/js/components/app-sidebar.tsx | Hide admin-only nav links for non-admin roles |
| resources/js/pages/Admin/dashboard.tsx | New admin dashboard page (starter placeholder) |
| resources/js/pages/Cashier/dashboard.tsx | New cashier dashboard page (starter placeholder) |

## Summary
Fixed every issue from the review: the named `dashboard` route was restored so Wayfinder regenerates the `dashboard()` helper (six TypeScript errors resolved), the cashier role slug was corrected from `staff` to `cashier` so cashiers can reach their dashboard, the controller got a proper return type, and PHPStan/Pint issues in the middleware, controller, and `User` model were resolved. The authenticated user's role is now shared with the frontend so the sidebar hides admin links from non-admin users.

## Notes
- `npm run types:check` and `npm run build` pass; Wayfinder regenerated the `dashboard()` helper.
- PHPStan and Pint pass on all changed PHP files.
- Existing `DashboardTest`: the guest-redirect test passes; the authenticated test fails with `no such table: users` against the sqlite in-memory test database. This is a pre-existing test setup problem (`RefreshDatabase` is commented out in `tests/Pest.php`, and `UserFactory` still writes a removed `name` column) and was not changed here.
- `resources/js/pages/dashboard.tsx` is now orphaned (no route renders it) but was left in place.
