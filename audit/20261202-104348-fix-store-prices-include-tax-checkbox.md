# Audit: Fix "Prices include tax" checkbox not persisting

**Date**: 2026-12-02 10:43:48
**Task**: In http://localhost:8000/settings/store the "prices include tax" checkbox did not persist updates; fix it.

## Files Changed
| File | Changes |
|------|---------|
| resources/js/pages/settings/store.tsx | Added a hidden `prices_include_tax=0` input before the shadcn Checkbox so the field is always submitted (unchecked state now reaches the server). |
| app/Http/Controllers/Settings/StoreSettingController.php | Normalize `prices_include_tax` with `$request->boolean()` when persisting, so an absent/string value is stored as a real boolean. |
| tests/Feature/Settings/StoreSettingControllerTest.php | New Pest feature tests covering turning the setting off, on, and the omitted-field (unchecked checkbox) case. |

## Summary
Reproduced in the browser: with the checkbox unchecked, the PATCH request body contained no `prices_include_tax` key at all (native/Radix checkbox omits unchecked inputs), so `updateOrCreate()` left the previous database value untouched. Added the standard hidden-input fallback on the frontend and explicit boolean normalization on the backend. Verified both directions persist across a page reload, and added regression coverage.

## Notes
- Root cause confirmed via `browser.network.get`: request payload omitted the key; DB stayed at `1`.
- Verification: `vendor/bin/pint --dirty --format agent`, `php artisan test --compact tests/Feature/Settings/StoreSettingControllerTest.php` (3 passed), `npm run types:check`, `npm run build`, plus browser end-to-end toggling.
- The frontend hidden input is placed before the Radix Checkbox so Inertia's `formDataToObject` keeps the checkbox value (`1`) when checked and the hidden value (`0`) when unchecked.
- Database value was restored to its original `prices_include_tax = 1` after browser testing.
