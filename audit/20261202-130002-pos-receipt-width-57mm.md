# Audit: Fix printed receipt width to 57 mm

**Date**: 2026-12-02 13:00:02
**Task**: Make the printed POS receipt exactly 2 1/4 inches wide (57–58 mm)

## Files Changed
| File | Changes |
|------|---------|
| resources/css/app.css | Print-only `.print-receipt` width changed from 80 mm to a strict 57 mm with `box-sizing: border-box`, 2 mm padding and 10 px text |

## Summary
The receipt’s print width is now fixed at 57 mm including padding, so the column matches standard 2 1/4-inch receipt paper. The smaller padding and font size keep the store details, items, totals and footer inside that width; long text still wraps.

## Notes
- Verified under Chrome print media emulation: `.print-receipt` computed width was **215.42 px = 56.997 mm** (target 57 mm), `display: block`, `visibility: visible`; no console exceptions.
- Production build passes.
