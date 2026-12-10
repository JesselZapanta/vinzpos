# Audit: Admin Dashboard Refresh

**Date**: 2026-12-10 20:18:50
**Task**: Redesign the admin dashboard to match the refreshed admin modules.

## Files Changed

| File | Changes |
|------|---------|
| `resources/js/pages/Admin/dashboard.tsx` | Rebuilt the page with the shared admin hero header, period selector, export and add-product actions, and four live KPI cards (gross revenue, net sales, refund rate, average transaction) with previous-period comparisons. Added responsive revenue and costs chart cards, a transactions panel with search/status filters, mobile transaction cards, and desktop table, plus refreshed low-stock and stock-movement panels. Improved mobile layout: 44px touch targets, wrapping KPI labels, full invoice visibility, and stacked low-stock header. |

## Summary

The admin dashboard now follows the same visual language as the refreshed Users, Products, Reports, and other admin modules: navy/blue/yellow brand accents, rounded section cards, uppercase micro-labels, tabular numbers, and a mobile-first responsive layout. Existing data and behavior are preserved, including the 180-day trend chart, period switching, quick actions, recent activity, and the Excel summary export scoped to the selected period.

## Verification

- `npx vp check --fix resources/js/pages/Admin/dashboard.tsx` — formatting and lint passed.
- `npm run types:check` — passed.
- `npm run build` — passed.
- `php artisan test --compact tests/Feature/ReportsTest.php` — 8 tests, 98 assertions passed.
- Browser checks at 1440px, 390px, and 320px: no horizontal overflow, desktop table hidden on mobile with 6 mobile transaction rows, KPI labels readable, touch targets at least 44px, low-stock and movement panels rendered. Dark-mode spot check at 390px.

## Notes

- Preserved the `Admin/dashboard` component name and `AdminDashboardData` prop contract (`summary`, `trend`, `lowStock`, `recentSales`, `recentMovements`) expected by `tests/Feature/ReportsTest.php`.
- Export still links to the Excel summary report for the active 7/30/90-day range via `@/routes/admin/reports`.
- The long invoice identifiers now use their own line on mobile cards so they stay fully visible at 320px.
- The low-stock header stacks its action link below the description on small screens instead of crowding the title.
