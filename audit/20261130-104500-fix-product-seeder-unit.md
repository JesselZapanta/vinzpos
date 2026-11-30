# Audit: Fix Product Seeder Unit Value

**Date**: 2026-11-30 10:45:00
**Task**: Make sure seeder unit values match `@/lib/units.ts`

## Files Changed
| File | Changes |
|------|---------|
| database/seeders/ProductSeeder.php | Changed Cat6 LAN Cable unit from `'m'` to `'meter'` to match `units.ts` value |

## Summary
Checked all 28 seeded products against the `units.ts` constant list. Found one mismatch: the LAN cable used `'m'` while the frontend select uses `'meter'`. Fixed and re-ran `migrate:fresh --seed`. Verified DB units are now `pc` (24), `kit` (1), `meter` (1), `license` (2) — all valid.

## Notes
- The frontend edit dropdown would have shown blank for the LAN cable before this fix.
- This change is uncommitted (pending push).
