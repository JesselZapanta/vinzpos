# Audit: Role-based sidebar navigation

**Date**: 2026-11-30 21:48:06
**Task**: Update the app sidebar with separate nav items for admin and cashier

## Files Changed
| File | Changes |
|------|---------|
| resources/js/components/app-sidebar.tsx | Replaced the single `mainNavItems` list with `adminNavItems` and `cashierNavItems`; each role's Dashboard links to its own URL; logo link follows the signed-in role |

## Summary
The sidebar now picks its navigation set from `auth.user.role.slug`. Admins get the Dashboard plus all management pages (Users, Categories, Brands, Products, Suppliers, Purchase Orders). Cashiers get a cashier-specific Dashboard link. The header logo links to the role-specific dashboard too, so no role lands on a route that would 403.

## Notes
- Dashboard links use Wayfinder helpers from `@/routes/admin` and `@/routes/cashier`.
- Cashier navigation currently has only Dashboard because no other cashier-facing pages exist yet; POS/Customers links can be added when those modules are built.
- `npm run types:check` and `npm run build` pass.
