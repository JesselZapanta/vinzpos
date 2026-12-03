# Audit: Align Returns & Refunds with Products conventions

**Date**: 2026-12-02 20:02:02
**Task**: Make the Returns & Refunds page and code consistent with the admin Products page on both frontend and backend

## Files Changed
| File | Changes |
|------|---------|
| resources/js/pages/Admin/Returns/Index.tsx | Rebuilt to the Products page layout: compact toolbar card with a single search input and `Add New` button, table + pagination in one bordered card, standard `sm:max-w-xl` dialogs with hidden scrollbars, single `form` state, `getreturns(pageNumber, term)` helper, Products-style submit flow, text `View` action, `Index.layout` breadcrumbs |
| app/Http/Controllers/Admin/ReturnController.php | Simplified `getdata()` to the Products pattern: plain `trim($request->input('search'))`, search by return number / invoice / customer, `orderBy('id', 'desc')`, paginate 10, JSON `returns` only; removed separate filter validation; success message now `Return created successfully` |
| resources/js/types/types.ts | `ReturnableSale` now uses `Omit<Sale, 'items'>` so returnable items keep their remaining-quantity fields |
| tests/Feature/ReturnsTest.php | Replaced the refund-method filter test with search coverage for return number, invoice number and customer |

## Summary
Returns & Refunds now follows the same page structure, dialog styling, state handling, request helpers and controller shape as Products, while retaining the invoice-number sale search and refund fields specific to returns.

## Notes
- Controller keeps explicit PHP return types (`Response` / `JsonResponse`) because PHPStan level 7 and the project PHP rules require them; the legacy ProductController methods predate that rule.
- Verified live: Products and Returns toolbars, table captions, pagination and Add Return dialog classes match; invoice search still returns sales; no browser console errors.
- 9/9 Returns tests and 7/7 Sales History tests pass; Pint, scoped PHPStan, `types:check`, `vp check` and production build pass.
