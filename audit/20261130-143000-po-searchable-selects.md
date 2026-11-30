# Audit: Searchable Selects in Purchase Order Form

**Date**: 2026-11-30 14:30:00
**Task**: Add search to the supplier and item inputs in the Purchase Order form modal

## Files Changed
| File | Changes |
|------|---------|
| resources/js/components/searchable-select.tsx | New — reusable `SearchableSelect` built from existing Popover + Input + Button components; filters options by label on each keystroke, shows Check on selected, configurable placeholder/searchPlaceholder/emptyText |
| resources/js/pages/Admin/PurchaseOrder/Index.tsx | Supplier field and each line item's product field now use `SearchableSelect` instead of plain `Select`; removed unused Select imports |

## Summary
The PO form had plain dropdowns for supplier and products, which become unusable with many records. Added a reusable searchable select component (no new dependencies — `cmdk` is not installed, so it was built with existing Radix Popover). Both fields now have a search input inside the dropdown and a "no results" state.

## Notes
- `npm run types:check` and `npm run build` pass.
- Component is reusable — can be applied to other modules later.
