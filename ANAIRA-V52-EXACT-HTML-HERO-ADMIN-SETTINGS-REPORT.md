# Anaira V52 — Uploaded HTML Hero Applied

## Applied source
`Anaira – End-to-End Graphic Design(1).html`

## Implementation
- Replaced the previous homepage hero component with the uploaded HTML hero's composition and interaction model, adapted to the existing Next.js/React project.
- Replaced the previous hero-specific CSS layer. The old `.anaira-service-*` and earlier `.anaira-reference-*` hero styles have been removed.
- Left the website header/navigation component and its styles untouched.
- Kept the existing homepage CMS service-card data source, including card titles, eyebrow, descriptions, images, feature tags, CTA labels/URLs and per-card accent colours.
- Preserved the reference interactions: 3D perspective carousel, active card tilt, card side positions, neon platform, active-service text, progress bar, autoplay, arrow/dot controls, keyboard navigation, swipe, parallax and floating glow particles.
- Added mobile-responsive styling and reduced-motion handling.
- Replaced the old Admin > Website Settings > Homepage Hero controls with settings for the new hero:
  - heading prefix and default active service
  - hero height and card spacing
  - carousel card count (5 is the HTML reference default)
  - primary and secondary neon colours
  - autoplay and interval
  - 3D mouse tilt, parallax and particles
  - per-card title, eyebrow, description, image/thumbnail, CTA labels/URLs, accent, features, publish state, ordering and deletion
- Settings continue to save through the existing `site_settings` record and the existing Save Website Settings action. No new database table or header change.

## Verification
- `node scripts/verify-syntax.cjs`: PASS — 251 TS/TSX files, zero syntax errors.
- About page verification: 8/8 PASS.
- Growth Autopilot verification: 9/9 PASS.
- Ads Autopilot verification: 13/13 PASS.
- Legacy hero selector/style scan: PASS — old `.anaira-service-*` and `.anaira-reference-*` hero styles removed.
- ZIP integrity: PASS.

## Not verified in this environment
- Full `npm run build` / browser visual comparison. Project dependencies (`node_modules`) are not installed in this working environment, so a production build was not run.

## Per-card colour controls (follow-up)
- Added independent primary neon colour and secondary glow colour pickers to each service card in Admin > Website Settings > Homepage Hero.
- Primary colour controls card border, primary glow and selected-card accent.
- Secondary colour controls the outer glow.
- Seeded the built-in service cards with their individual colour pairs from the supplied HTML (Hospitality orange, Healthcare green, Graphic Design orange/pink, Website blue/purple, Digital Marketing pink/orange; Software Development has a distinct violet/cyan pair).
- New cards receive editable primary and secondary colour defaults.
- Existing saved card colours remain intact; cards without a secondary colour use the fallback until selected in Admin.


## Uploaded HTML upgrade — fixed typography colours
- Updated the existing homepage hero styling to keep the uploaded HTML's fixed gold typography independent of the active service card accent.
- Heading accent, eyebrow, feature tags, stats values, card icon/kicker/action label and counter remain fixed gold/white; selecting a different service only changes the card/stage accent glow.
- Existing admin settings and per-card primary/secondary accent controls are preserved.
