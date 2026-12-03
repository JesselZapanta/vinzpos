# Audit: Commit and push Void Sales module

**Date**: 2026-12-03 10:41:15
**Task**: Commit the remaining Void Sales work and push to origin/main

## Files Changed
| File | Changes |
|------|---------|
| All modified/untracked Void Sales source, route, sidebar, type, test and audit files | Staged, committed and pushed |

## Summary
Committed the admin Void Sales module (void/reverse transactions, voided-only list, server-side completed-sale search, dropdown row actions) and its audits, then pushed the commit to `origin/main` as explicitly requested.

## Notes
- Verification before commit: 37/37 relevant tests, Pint, scoped PHPStan, `types:check`, `vp check`, production build, and live browser checks for both admin and cashier modules.
- No force push; regular push to the current `main` branch.
