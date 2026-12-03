# Audit: Void Sales row actions dropdown

**Date**: 2026-12-03 10:05:33
**Task**: Change the Void Sales Actions column to a dropdown menu like Purchase Orders

## Files Changed
| File | Changes |
|------|---------|
| resources/js/pages/Admin/VoidSales/Index.tsx | Replaced the inline View/Reverse buttons with a shadcn `DropdownMenu` triggered by a `MoreHorizontal` icon button; menu items are View and Reverse, with Reverse disabled when the sale has returns |

## Summary
The Actions column now matches the Purchase Orders page: a single icon button opens a menu with View and Reverse. No backend changes were needed.

## Notes
- Verified live: the menu opens with both items for a voided sale; 12/12 Void Sale tests, `types:check`, `vp check` and build pass.
- Uncommitted/unpushed.
