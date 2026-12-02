# Audit: Match POS customer inputs to the customers table

**Date**: 2026-12-01 14:21:51
**Task**: Change the POS customer form to First name / Last name / TIN to match the customers migration

## Files Changed
| File | Changes |
|------|---------|
| resources/js/pages/Cashier/Pos/Index.tsx | Replaced the single Name field with First name and Last name; kept TIN (optional); payload now sends `customer: { first_name, last_name, tin }`; all three clear after a successful sale |

## Summary
The customer form now mirrors the `customers` table (first_name, last_name, tin — all nullable), so the checkout payload can map 1:1 to a customer row when the backend phase is built. The three fields sit in a responsive grid (stacked on phones, three across from `sm`).

## Notes
- The `POST /cashier/pos` endpoint is still part of the backend phase; the customer object is in the payload but not yet persisted. When built, the endpoint can insert into `customers` and link via the existing nullable `sales.customer_id` FK — no migration needed.
- Verified in the running app as the seeded cashier: all three inputs render with their labels and no console errors.
- `npm run types:check` and `npm run build` pass.
