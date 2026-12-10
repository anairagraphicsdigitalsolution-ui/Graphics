# Anaira V52 — Reference Hero Precision Pass

## Source reviewed
- Uploaded source archive: anaira-v52-solid-ramp-left-tilt-fix.zip
- Reference screenshot: image(20261209-121926).png (1272 × 687)
- Source files inspected: `components/home-service-hero.tsx`, `lib/home-hero-defaults.ts`, `app/globals.css`.

## Changes applied
1. Added a dedicated `.anaira-service-card-sidewall` element to each service card. It is a slim attached extrusion, not a detached oversized shadow box.
2. The active card now uses a slight left-facing Y tilt and compact layered depth shadows; neon edge lighting is tied to the card accent.
3. Reworked the podium face into a filled metallic elliptical top with a distinct lower fascia and controlled neon reflections. Removed the extra inner orbit pseudo-ring from the platform.
4. Bound the sidewall width and ramp fascia depth to the existing CSS variables emitted from Admin settings (`hero_service_card_thickness`, `hero_service_ramp_thickness`).
5. Preserved the selected service as the hero background, dynamic title/description/CTA, carousel selection, autoplay, keyboard navigation and swipe behavior.

## Verification
- Source archive `ZipFile.testzip()`: PASS before edits.
- Post-edit ZIP integrity: verified after packaging.
- Manual source assertions: sidewall markup, active-card tilt, podium fascia, admin thickness variables present.
- Full `npm run build`, TypeScript compiler, and browser screenshot comparison: NOT RUN in this environment. No claim of pixel-identical rendering or production build success is made.
