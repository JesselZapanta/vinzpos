# Audit: Redesign CCTV Section to Match Landing Page Style

**Date**: 2026-12-17 10:24:22
**Task**: Redesign the CCTV section as well so it matches the rest of the landing page.

## Files Changed

| File | Changes |
|------|---------|
| `resources/js/pages/welcome.tsx` | Replaced the dark CCTV promo card with the same light two-column layout used by Contact/WiFi: left heading/copy/CTA, right white info card with four rows. |
| `public/build/` | Rebuilt production Vite assets. |
| `deploy-byethost/vinzpos-byethost-upload.zip` | Refreshed build assets and `welcome.tsx` in the upload package. |
| `audit/README.md` | Added this audit as the newest entry. |

## Summary

- `#cctv` now uses the same container rhythm as Contact and WiFi:
  - `max-w-6xl` light section with `grid-cols-1 lg:grid-cols-[1fr_0.9fr]` and `lg:gap-20`.
  - Left: `SectionLabel` (CCTV), heading `A setup, not just cameras.`, paragraph, yellow `Ask for a CCTV quote` CTA.
  - Right: white `dl` card with `divide-y`, blue icon tiles, uppercase labels, and descriptions.
- CCTV card rows:
  - **Site check** — space, angles, and coverage checked before the quote.
  - **Camera & recorder** — camera and recorder setup for homes, shops, offices, and small businesses.
  - **Mounting & cabling** — clean mounting and cable runs for a tidy installation.
  - **Testing** — viewing and playback tested before leaving.
- Removed the dark navy CCTV card, yellow-on-dark label, checklist, and dark icon tile.

## Verification

- `npm run types:check` — passed.
- `npm run build` — passed.
- Desktop full-page screenshot confirmed CCTV now matches Contact/WiFi styling.
- 390px emulation: `innerWidth = 390`, `scrollWidth = 390`; section stacks cleanly.
- Zip integrity: `tar -tf` exit 0, 11,920 entries, 20.4 MB.
- Zip manifests match local build; zip `welcome.tsx` contains the new CCTV card text.

## Notes

- `resources/js/pages/welcome.tsx` and `deploy-byethost/` remain uncommitted.
