# Audit: Card layout for Returns sale details

**Date**: 2026-12-02 20:53:35
**Task**: Display the selected sale's Invoice/Date/Customer/Cashier information as a proper card in the Returns dialog

## Files Changed
| File | Changes |
|------|---------|
| resources/js/pages/Admin/Returns/Index.tsx | Added a local `DetailCard` component (header strip, `dl` grid with divider gaps, muted labels, medium values, rounded border) and used it for `Sale details` in the Add Return dialog and `Return details` in the detail dialog; added `ReactNode` type import |

## Summary
The previously plain label/value list is now a bordered card with a titled header and a responsive definition grid: one column on phones, two on larger screens. Both the selected-sale summary and the return-detail metadata use the same component.

## Notes
- Verified live with a screenshot: card shows `SALE DETAILS`, values `INV-20261202-0039`, `12/2/2026, 2:33:54 PM`, `N/A`, `Juan Cruz` in a 2x2 grid; detail dialog shows `Return details` with six labelled fields; no console errors.
- 9/9 Returns tests, `types:check`, `vp check` and production build pass.
