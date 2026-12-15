# Audit: Mobile Phone Readiness (390px)

**Date**: 2026-12-15 11:21:21
**Task**: Check whether the entire system is mobile phone friendly.

## Files Changed

| File | Changes |
|------|---------|
| `audit/README.md` | Added this audit as the newest entry. |
| — | No application code changed in this audit. |

## Method

Used Microsoft Edge headless with DevTools device emulation at **390 x 844** (mobile viewport, touch enabled), logged in as the seeded admin and cashier, and checked every main route:

- Public: landing, login, forgot password.
- Admin: dashboard, products, categories, brands, suppliers, purchase orders, sales history, returns, void sales, reports, users, profile, security, store settings.
- Cashier: dashboard, POS, sales history, returns, reports, profile, security.

For each route, measured:

- `document.documentElement.scrollWidth` vs viewport width.
- Visible elements extending past the viewport.
- Interactive targets smaller than 44x44.

## Verdict

**Mostly mobile-friendly.** No page-level horizontal overflow was found on any of the 24 audited routes. Core layouts stack correctly, the POS and dashboard are usable, forms fit, and data tables are wrapped in scroll containers.

The remaining issues are touch-target sizing and small discoverability gaps, not broken layouts.

## Passes

- No horizontal page overflow on any audited route at 390px.
- Mobile sidebar trigger and responsive app shell are present.
- Dashboard KPI grids collapse to two columns; actions stack full width.
- POS product cards, search, pagination, and current-sale panel stack cleanly.
- Sales history, returns, purchase orders, products, suppliers, and users adapt to card-like or scrollable table layouts.
- Landing page hero CTAs are full-width on mobile and equal-sized.
- Login and auth screens fit without overflow.
- Settings navigation stacks above content.
- Dialogs use scrollable content with max-height constraints.

## Findings

### Medium

1. **Several touch targets are under 44x44**
   - Table row edit/delete actions: 32x32 on products, suppliers, users, and purchase orders.
   - Pagination buttons: 32x32.
   - Sidebar toggle: 36x36.
   - “Open storefront” header action: 62x36.
   - Settings inputs and Save/Delete buttons: 36px high.
   - Forgot-password input and submit button: 36px high.
   - Admin dashboard chart legend buttons (“Refunds”, “Tax”): about 25px high.

2. **Report tabs are clipped on the right**
   - Admin and cashier report tab strips scroll horizontally, but the third visible tab is cut off at 390px with no visible scroll hint.
   - The tabs remain reachable by swiping.

3. **Users table needs horizontal scrolling**
   - At 390px, the “Status” column is cut off and the table scrolls sideways.
   - Other admin tables offer a more card-like mobile presentation.

### Low

4. **Landing header has no mobile section menu**
   - Shop, Services, CCTV, and Contact links are hidden below `md`; only the logo and “Message” button remain.
   - Section links are still available in the footer and by scrolling.

5. **Settings forms are dense on mobile**
   - Inputs use the compact 36px height, making the page feel less touch-friendly even though it fits.

## Recommended Follow-ups

1. Add `min-h-11 min-w-11` to icon-only row actions and pagination, with `sm:h-8 sm:w-8` to preserve desktop density.
2. Increase settings/auth form controls to `h-11` on mobile.
3. Add a mobile menu or compact section-link row to the landing header.
4. Give the report tab strip a visible scroll affordance, or wrap the tabs into rows on small screens.
5. Consider a card layout for the Users table on mobile, or hide the Status column and show status inline under the user name.

## Notes

- Settings security redirected to the password-confirmation screen because passkeys use `confirmPassword`; that screen was audited and fits correctly.
- The decorative background circles that extend past the viewport are clipped by `overflow-hidden` and do not create horizontal scrolling.
- No new tests were needed because this task made no behavior or layout changes.
