# Audit: Remove POS page header bar

**Date**: 2026-12-02 09:08:21
**Task**: Remove the "Point of Sale / Vinz Computer Store / item count / cashier" header from the POS page

## Files Changed
| File | Changes |
|------|---------|
| resources/js/pages/Cashier/Pos/Index.tsx | Removed the page-level header row (title, store name, item-count badge, cashier badge); removed the now-unused `usePage` import and `auth` prop; the workspace now starts directly under the app header |

## Summary
The POS page no longer repeats the page title or shows the store/cashier strip. The workspace begins immediately with the catalog search bar and the Current Sale header, and gains the header's 56px of vertical space. The app header breadcrumb still identifies the page as "Point of Sale".

## Notes
- Verified with headless Chrome:
  - 1440×900: document 900/900, root/workspace 820, cart list 531/667 (was 475 before removal).
  - 1320×700: document 700/700, cart list 331/667.
  - 1024×768: document 768/768, cart list 399/667.
  - 390×844: document 1537/844, catalog `overflow: visible`, swipe scrolls 225px.
- Zero console exceptions; `npm run types:check`, `npm run build` and `vp check` pass with no warnings.
