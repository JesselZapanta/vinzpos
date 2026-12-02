# Audit: Wide two-column POS dialog and print-only receipt

**Date**: 2026-12-02 09:35:23
**Task**: Make the checkout dialog wider with two columns, remove the receipt styling from the dialog, and keep the receipt look only in the printed output

## Files Changed
| File | Changes |
|------|---------|
| resources/js/pages/Cashier/Pos/Index.tsx | Widened the dialog to `sm:max-w-2xl`; replaced the receipt-styled content with a two-column layout (sale items + totals on the left, invoice/date/customer + Received/Change on the right); added a separate `.print-receipt` block containing the receipt-styled output |
| resources/css/app.css | Added an `@media print` block that hides everything except `.print-receipt`, forces a white background/black text, and prints the receipt at 80mm width |

## Summary
The confirmation dialog is now a normal wide UI: two columns, sans-serif, with a scannable item list and totals on the left and payment entry on the right. The receipt aesthetic (monospace, centered header, dashed dividers, Received/Change footer) exists only in the hidden `.print-receipt` block, so `window.print()` outputs just the receipt on a clean white page.

## Notes
- Verified print media with Chrome DevTools emulation: `.print-receipt` computes `display: block` / `visibility: visible`, while the dialog and sidebar compute `visibility: hidden` and the body background is white. A PDF was produced via `Page.printToPDF`.
- The sale flow is unchanged: entering 200,000 for a 108,500 total shows change ₱91,500.00, Complete & Print closes the dialog and empties the cart; zero console exceptions.
- `npm run types:check`, `npm run build` and `vp check` pass with no warnings.
- The print CSS is global but scoped to the single `.print-receipt` class; it only has effect during printing.
