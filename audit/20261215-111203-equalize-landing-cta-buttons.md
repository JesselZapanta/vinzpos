# Audit: Equalize Landing Page CTA Button Sizes

**Date**: 2026-12-15 11:12:03
**Task**: Make the CTA buttons on the landing page the same size.

## Files Changed

| File | Changes |
|------|---------|
| `resources/js/pages/welcome.tsx` | Normalized CTA button dimensions: header controls now share `h-11` and `lg:w-36`; hero, CCTV, and contact CTAs share `h-12 w-full sm:w-60`. |
| `audit/README.md` | Added this audit as the newest entry. |

## Summary

The CTA pairs used matching heights but auto widths, so labels of different lengths produced differently sized buttons.

- Header "Staff login" and "Message us": both are now **44px high** (`h-11`) and **144px wide** at desktop (`lg:w-36`).
- Hero "Message the shop" and phone button: both are **48px high** and **240px wide** at `sm+` (`sm:w-60`).
- CCTV "Ask for a CCTV quote": same **48px / 240px** CTA dimensions.
- Contact "Message on Facebook" and phone button: same **48px / 240px** CTA dimensions.
- On mobile, all primary CTAs use `w-full` and stack full-width.

## Verification

- `npm run types:check` — passed.
- `npm run build` — passed.
- Browser screenshot check at 1280px:
  - Header pair measured equally (144×44).
  - Hero pair measured equally (240×48).
- Mobile layout uses full-width stacking for the CTA buttons.
- No application behavior, routes, data, or other pages changed.

## Notes

- Content-sized inline links such as "Ask for availability" in the shop section were left unchanged because they are section links, not primary CTAs.
- The existing yellow/white/dark button color variants were preserved.
