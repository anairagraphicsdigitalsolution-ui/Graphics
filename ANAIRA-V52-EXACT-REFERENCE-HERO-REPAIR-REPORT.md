# Anaira V52 — Exact Reference Hero Correction

## Input
- Latest user-uploaded project ZIP: `anaira-v52-atomz-3d-neon-carousel-final(1).zip`
- Reference image supplied in the conversation: `Neon Graphic Design Carousel Hero.png`
- Original ZIP integrity: PASS.

## Root causes found in source
1. Multiple appended CSS generations redefined `.anaira-service-card::before` for two incompatible jobs: neon border and large side extrusion. The latter created the oversized black slab/shadow.
2. The active card reused `thumbnail_url` for its image panel, instead of consistently using the full service image.
3. Card image, shade, content and border layers had competing z-index/position rules across several appended CSS blocks.
4. Ramp styling had multiple conflicting pseudo-element definitions, so the final fascia did not read as one coherent podium.

## Changes applied
- Restored `.anaira-service-card::before` to its intended neon border only.
- Removed the oversized pseudo-element side-box.
- Kept a dedicated slim sidewall element attached to the card, with accent-matched neon edge.
- Reduced active-card extrusion/shadow to a compact connected depth and applied a subtle left-facing Y tilt.
- Active card image now uses `image_url` (full-resolution); inactive cards can continue using `thumbnail_url`.
- Rebuilt image panel layer order and geometry to start below the title zone; reset borders and clipping to prevent artificial seams.
- Re-established explicit z-index order for image, shade, glass highlight, text and neon border.
- Reworked podium CSS into a filled elliptical deck plus one continuous lower fascia, not separate floating rings.
- Preserved dynamic selected-service hero background, service selection, autoplay, navigation, CMS settings and responsive breakpoints.
- Retained Admin-driven card/ramp CSS variables.

## Checks run
- `node scripts/verify-syntax.cjs`: PASS — 251 TS/TSX files, 0 syntax errors.
- `node scripts/verify-about-page.cjs`: PASS — 8/8.
- `node scripts/verify-growth-ads-autopilot.cjs`: PASS — 13/13.
- Focused source assertions: PASS — full image binding, sidewall, pseudo-slab removal, tilt, solid fascia, image/title separation, responsive override and Admin variable linkage.
- ZIP integrity: PASS.

## Not run / not claimed
- `npm run build`, `npm run lint`, and browser screenshot comparison were not run. The uploaded ZIP does not contain `node_modules`, and this environment has no installed project dependencies.
- Pixel-perfect match is not claimed until rendered browser screenshots are compared at the same viewport as the reference.
