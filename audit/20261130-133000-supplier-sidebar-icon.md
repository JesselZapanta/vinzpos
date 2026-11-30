# Audit: Supplier Sidebar Icon

**Date**: 2026-11-30 13:30:00
**Task**: Change the Supplier sidebar icon to Truck

## Files Changed
| File | Changes |
|------|---------|
| resources/js/components/app-sidebar.tsx | Supplier icon `Package` → `Truck` (was sharing the Products icon); added `Truck` import |

## Summary
Suppliers previously used the same `Package` icon as Products. Changed to `Truck` to represent deliveries/suppliers, keeping every main nav item visually distinct.

## Notes
- `npm run types:check` and `npm run build` pass.
