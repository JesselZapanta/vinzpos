# SEO Audit: Vinzpos Website (Audit Only)

**Date**: 2026-12-20 12:23:46
**Agent**: seo
**Mode**: Audit only — no application files were changed
**Site**: `https://vinzpos.is-best.net` (ByetHost deployment; local reproduction from `deploy-byethost/vinzpos-byethost-upload.zip`)
**Stack**: Laravel 13.43 / PHP 8.3, Inertia v3 + React 19 + Vite 8, MariaDB 10.11; deployed to ByetHost free shared hosting (no Node/SSH)
**Scope**: 155 registered routes (121 non-vendor); 1 public marketing page (`/`), guest auth pages (`/login`, `/forgot-password`, `/reset-password/{token}`, `/two-factor-challenge`, passkey helper routes, `/up`), and ~100 authenticated app routes (`/admin/*`, `/cashier/*`, `/technician/*`, `/settings/*`). Registration is disabled (`/register` → 404).

## Scorecard

| # | Check | Before | After | Evidence |
|---|-------|--------|-------|----------|
| 1 | sitemap.xml | FAIL (P1) | FAIL (unchanged) | No sitemap route/file; local and production-package `/sitemap.xml` → 404; live `/sitemap.xml` returns ByetHost JS challenge `200 text/html`. |
| 2 | robots.txt | FAIL (P1) | FAIL (unchanged) | `public/robots.txt` is only `User-agent: *` + empty `Disallow:`; live 200 `text/plain`; no `Sitemap:` directive; auth/internal routes open to crawling. |
| 3 | No accidental noindex | FAIL (P1) | FAIL (unchanged) | Production HTML has no robots meta. Auth pages (`/login`, `/forgot-password`, `/reset-password`, `/two-factor-challenge`) lack noindex; admin/cashier dashboards, POS, settings also lack noindex; most protected pages rely on client-side `<meta name="robots" content="noindex, nofollow">` only. |
| 4 | Canonical tags | FAIL (P1) | FAIL (unchanged) | Raw and rendered pages have no `<link rel="canonical">`. ByetHost challenge adds `/?i=1`; `www.vinzpos.is-best.net` resolves to the same IP with no canonical/host redirect. |
| 5 | Enforce HTTPS | FAIL (P1) | FAIL (unchanged) | HTTPS serves TLS but HTTP (`http://vinzpos.is-best.net/`) returns 200 challenge instead of 301 to HTTPS; no `Strict-Transport-Security` header; root deploy `.htaccess` has no HTTP→HTTPS or HSTS rule. |
| 6 | Meta titles | FAIL (P1) | FAIL (unchanged) | Production raw `/` and `/login` return only `<title>Vinzpos</title>`. Hydrated landing title is `Vinz-ITech \| Computer & CCTV in Tangub City - Vinzpos` (53 chars, good length, brand suffix duplicated). |
| 7 | Meta descriptions | FAIL (P1) | FAIL (unchanged) | Production raw `/` has no meta description; hydrated landing has unique 149-char description. `/login` rendered has no description; auth pages have none. |
| 8 | Open Graph / og:image | FAIL (P2) | FAIL (unchanged) | Hydrated landing has `og:type`, `og:title`, `og:description`, `og:image`; image is relative `/images/vinz-itech-logo.png` (1026×1030, 542,715 bytes), not absolute 1200×630 or <300 KB; no `og:url`, `og:site_name`, `og:locale`, no Twitter tags; production raw has none. |
| 9 | Schema markup | FAIL (P2) | FAIL (unchanged) | 0 JSON-LD blocks anywhere. No Organization/LocalBusiness/WebSite schema for the visible shop name, Tangub City location, phone 0912 918 9977, or Facebook profile. |
| 10 | One H1 per page | PASS | PASS (unchanged) | Rendered landing: 1 visible H1; rendered `/login`: 1 H1. Production raw HTML has 0 H1 until JS executes (covered under #19). |
| 11 | Heading order | PASS | PASS (unchanged) | Rendered landing: H1 → H2 → H3 with no skipped levels (`skipped=[]`); 5 H2 sections, product/service H3s nested correctly. |
| 12 | Alt text | PASS | PASS (unchanged) | All 3 landing `<img>` instances have `alt`; footer logo is decorative `alt=""` + `aria-hidden`; product images use `alt={product.name}`; icon-only links have `aria-label`; decorative icons `aria-hidden`. |
| 13 | Internal links | PASS | PASS (unchanged) | 26 rendered anchors; all `#main/#top/#shop/#services/#cctv/#wifi/#contact` targets exist; `/login` 200; `tel:+639129189977` valid; Facebook links use `target="_blank"` + `rel="noreferrer"`. Mobile header nav hidden below `md` (footer links remain). |
| 14 | Broken links | PASS | PASS (unchanged) | No broken internal links or image/build asset failures on the page; external Facebook URL returned HTTP 400 to automated fetch (Meta bot-blocked — manual verification, not confirmed broken). |
| 15 | Clean URL slugs | PASS | PASS (unchanged) | Public URL is `/`; hash anchors lowercase and readable; internal app slugs kebab-case (`/service-jobs`, `/service-billing`, `/all-jobs`, `/reports`); no spaces/underscores. |
| 16 | llms.txt | FAIL (P3) | FAIL (unchanged) | `/llms.txt` → 404 locally/production package; live returns ByetHost challenge. No `llms.txt` in `public/`. |
| 17 | Core Web Vitals | FAIL (P2) | FAIL (unchanged) | Local unthrottled production lab: LCP 1.10 s (element = hero logo PNG), CLS 0, 0 long tasks, TTFB 778 ms; field/CrUX/INP **not measured**. Initial transfer 1,510,799 bytes: JS 704,684, CSS 137,136, hero logo 542,715, 6 font files (~117 KB). LCP image is 1026×1030 / 543 KB for a 320 px slot. |
| 18 | Mobile layout | FAIL (P2) | FAIL (unchanged) | Viewport meta correct (`width=device-width, initial-scale=1`); no horizontal overflow at 320/375/390/768 (`scrollWidth === innerWidth`). 13–19 visible controls below 48 px (brand 40 px high, desktop nav 36 px, several 44×44 icon/CTA links, footer links; includes sr-only skip link). Hero body copy is `text-[15px]` (15 px) on mobile. Header section nav hidden below `md` with no mobile menu. |
| 19 | Stack-appropriate implementation | FAIL (P0) | FAIL (unchanged) | Production deploy zip has no `bootstrap/ssr` or SSR runtime, while `config/inertia.php` has `ssr.enabled=true` pointing at `http://127.0.0.1:13714`; production raw `/` is 7,942 bytes of Inertia JSON shell with 0 H1/main/section and generic title. Dev Vite SSR renders tags, production does not. ByetHost also injects a JavaScript anti-bot challenge on live dynamic URLs. |

**Summary**: 6 PASS, 13 FAIL (2 P0, 5 P1, 5 P2, 1 P3).

## Findings

### P0 — Blocks crawling/indexing

1. **Production HTML is a client-side shell (no SSR)** — `deploy-byethost/vinzpos-byethost-upload.zip` has no SSR bundle/process; production-like raw `/` contains only `<title>Vinzpos</title>` and the Inertia JSON payload. All content (H1, sections), meta description, robots, OG, canonical, and social tags appear only after JS executes. Non-rendering crawlers, social previews, and AI crawlers see an empty page. `config/inertia.php` points SSR to local port `13714`, which does not exist on ByetHost.
2. **Live ByetHost JS anti-bot challenge** — `http://` and `https://vinzpos.is-best.net/` return HTTP 200 with an 845-byte `aes.js` challenge (`Server: openresty`) instead of the app HTML; `/login`, `/sitemap.xml`, `/llms.txt` return the same challenge. Only `/robots.txt` bypasses it. Non-JS crawlers/social bots cannot reach page content or metadata; the challenge may also impede search crawlers and adds latency.

### P1 — Must fix

3. **No sitemap and incomplete robots.txt** — `/sitemap.xml` 404 locally/prod package (challenge HTML live); `robots.txt` has no `Sitemap:` and permits all auth/internal paths. `/login`, `/forgot-password`, `/reset-password`, `/two-factor-challenge` are guest-reachable and indexable (no noindex/meta/description); internal dashboards/POS/settings lack noindex; client-only noindex is unreliable.
4. **No canonical, host/protocol consolidation, or HTTPS enforcement** — no canonical tags; ByetHost adds `/?i=1` query parameter; `www` resolves to the same IP; HTTP returns 200 challenge (no 301 to HTTPS); no HSTS header; root `.htaccess` lacks redirect/HSTS rules.
5. **Raw metadata missing/generic** — production raw title `Vinzpos` and no description on `/` and `/login`; hydrated title/description are good lengths (53/149 chars) but only available after JS. Title appends `- Vinzpos` after `Vinz-ITech` (inconsistent brand naming).

### P2 — Should fix

6. **Social metadata and image** — OG image is relative and is a 1026×1030, 542,715-byte logo; missing `og:url`, `og:site_name`, `og:locale`, image dimensions/alt, and all Twitter card tags; production raw has none of these tags.
7. **No structured data** — no Organization/LocalBusiness/WebSite JSON-LD; visible facts available for safe markup: Vinz-ITech, Tangub City, Misamis Occidental 7214, phone +639129189977, Facebook page, services, founding year 2018 (do not invent geo coordinates, ratings, or opening hours).
8. **Heavy LCP/asset payload** — hero LCP is the 542,715-byte 1026×1030 PNG rendered at 320×216 (`/images/vinz-itech-logo.png`, also used in header/footer with no width/height attributes). App JS is 583,705 bytes raw / 169 KB transfer; 11 script requests / 704,684 bytes; CSS 137,136 bytes; 6 instrument-sans font files fetched (woff2 + woff). Lab LCP is fine locally because localhost is unthrottled; field LCP/INP not measured and real 4G risk is high.
9. **Mobile polish/touch targets** — no overflow at 320/375/390/768, but multiple controls are below the 48 px target guideline (brand link 40 px high, desktop nav links 36 px, icon/CTA links 44 px, footer links); hero copy is 15 px on mobile; section nav disappears below 768 px with no mobile menu (footer links only).
10. **H1 is slogan-only** — rendered H1 is “Tech that works. People who show up.”; it does not mention computer/CCTV repair, WiFi vendo, or Tangub City (title/description carry the keywords). Heading structure itself is correct.

### P3 — Nice to have

11. **`llms.txt` absent** — `/llms.txt` 404 locally/production package; consider a concise site summary with real links if desired (do not claim ranking impact).
12. **Health/helper endpoints** — `/up` and `/.well-known/passkey-endpoints` are public; verify they stay out of the index (`X-Robots-Tag: noindex` or robots handling).

## Manual follow-ups (recommended next steps, not applied)

1. **Fix host-level crawl access first**: remove/bypass the ByetHost `aes.js` challenge for real crawlers (or move to hosting without interstitial anti-bot), force HTTP→HTTPS 301, add HSTS once HTTPS is stable, redirect `www` to the preferred host.
2. **Serve real HTML to crawlers**: since ByetHost free has no Node/SSR, prerender the landing page to static HTML (or add server-rendered Blade meta/hero fallback plus canonical/OG/robots), instead of relying on client-side `<Head>`; keep one source of truth.
3. **Add crawl controls**: static `public/robots.txt` with `Sitemap: https://vinzpos.is-best.net/sitemap.xml`, static `public/sitemap.xml` containing the canonical public `/` URL only; add `noindex` to `/login`, `/forgot-password`, `/reset-password/{token}`, `/two-factor-challenge`, `/up`, and all `/admin`, `/cashier`, `/technician`, `/settings` surfaces (server header or SSR meta, not only client JS).
4. **Complete metadata**: absolute canonical `https://vinzpos.is-best.net/`, absolute OG/Twitter tags, a dedicated 1200×630 <300 KB OG image, and JSON-LD `Organization`/`LocalBusiness`/`WebSite` built only from visible facts; align brand naming and consider a keyword/location-bearing H1.
5. **Performance**: replace the 543 KB logo with responsive WebP/AVIF variants (e.g. 64/160/320 px), add explicit `width`/`height` and `fetchpriority="high"` for the LCP image, trim unused JS by code-splitting, preload only required font faces; re-measure LCP/INP/CLS in PageSpeed Insights/CrUX after deployment.
6. **Mobile**: increase tap targets to at least 48 px where practical, raise body copy to 16 px on small screens, and add an accessible mobile section menu; verify keyboard focus and 200% zoom.
7. **Re-audit** after deployment: confirm raw HTML contains title/description/canonical/robots/OG/JSON-LD/H1 without JS, `/sitemap.xml` returns valid XML 200, `/robots.txt` has the Sitemap directive, live HTTP→HTTPS is a single 301, Googlebot rendering/URL Inspection, Rich Results Test, and field Core Web Vitals.

## Notes

- **No application, content, configuration, database, build, or deployment files were modified.** Only this audit report and `audit/README.md` were written.
- Local development (`php artisan serve` + Vite dev server on `::1:5173`) does server-render the landing page and shows `data-inertia` head tags; this does **not** occur in the deployed production package without the Vite/SSR service, so production checks used the extracted upload zip with a temporary local DB config.
- Field Core Web Vitals (CrUX), search-console data, backlink profile, and live Googlebot rendering could not be measured from this environment; live host probes showed the ByetHost challenge instead of the app.
- All screenshots/evidence were collected read-only in temp space; existing user/job/invoice data was not changed.
