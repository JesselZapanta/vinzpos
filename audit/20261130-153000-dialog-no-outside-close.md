# Audit: Dialogs No Longer Close on Outside Click

**Date**: 2026-11-30 15:30:00
**Task**: Prevent all modals from closing when clicking outside

## Files Changed
| File | Changes |
|------|---------|
| resources/js/components/ui/dialog.tsx | Added `onInteractOutside` and `onPointerDownOutside` handlers to `DialogContent` that call `event.preventDefault()` |

## Summary
Made the change in the shared DialogContent component so every modal in the app (Users, Categories, Brands, Products, Suppliers, Purchase Orders, Store Settings if dialogs are added) ignores clicks on the overlay. Closing still works via the X button, Cancel button, and Escape key. Callers can still override by passing their own handlers since `...props` is spread after.

## Notes
- `npm run types:check` and `npm run build` pass.
