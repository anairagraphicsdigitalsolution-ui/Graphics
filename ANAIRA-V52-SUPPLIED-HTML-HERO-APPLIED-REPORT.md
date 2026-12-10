# Anaira V52 — Supplied HTML Hero Applied (Header Preserved)

## User instruction
Apply `Anaira Hero – Neon 3D Carousel.html` to the existing homepage hero only. Do not modify the website header/navigation.

## Changes
- Replaced only `components/home-service-hero.tsx` with a Next.js/React implementation based on the supplied HTML hero structure.
- Added fully scoped `.anaira-reference-*` CSS in `app/globals.css`; no `header`, `nav`, `.top`, or global typography selectors were added.
- Kept the existing CMS-driven service cards and settings as the data source.
- Card preview uses each card's real `image_url`.
- Kept dynamic service title, description, feature chips, CTA links and stats.
- Added carousel arrows, dots, autoplay, hover/focus pause, keyboard navigation and pointer swipe.
- Added responsive desktop/tablet/mobile styling.
- Header and navigation markup were not edited.

## Checks
- `node scripts/verify-syntax.cjs`: PASS — 251 TS/TSX files, 0 syntax errors.
- About page verification: 8/8 PASS.
- Growth Autopilot verification: 9/9 PASS.
- Ads Autopilot verification: 13/13 PASS.
- Focused assertions: PASS — hero-only component, CMS data integration, dynamic card images, carousel controls, responsive CSS and header exclusion.
- ZIP integrity: PASS.

## Not run
- Full `npm run build` / `npm run lint`.
- Live browser visual comparison at the user's exact viewport.
- No claim of pixel-perfect output until browser rendering is checked.
