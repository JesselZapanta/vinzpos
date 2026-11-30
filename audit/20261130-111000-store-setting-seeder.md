# Audit: Store Setting Seeder

**Date**: 2026-11-30 11:10:00
**Task**: Add a seeder for `store_settings` with the store's default values

## Files Changed
| File | Changes |
|------|---------|
| database/seeders/StoreSettingSeeder.php | New — `updateOrCreate(id=1)` with Vinz Computer Store defaults (address, TIN, PHP, 12% tax, receipt footer, prefixes) |
| database/seeders/DatabaseSeeder.php | Added `StoreSettingSeeder` after `ProductSeeder` |

## Summary
Checked the existing `store_settings` row (user had saved real store details) and created a seeder that reproduces those exact values. `updateOrCreate(id=1)` makes it idempotent. Ran `migrate:fresh --seed` and verified the table is restored with the correct default data.

## Notes
- Values captured from the existing DB row before re-seeding: store name, Kalaw Street address, Tangub City, postal 7214, email, TIN 123-432-563, PHP, 12% tax, receipt footer, INV/RET prefixes.
- Pint passes.
