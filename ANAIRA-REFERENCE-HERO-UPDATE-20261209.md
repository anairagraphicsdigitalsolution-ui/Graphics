# Anaira V52 — Reference Hero Update (2026-12-09)

## Implemented
- Replaced the service-specific blurred full-screen background with a fixed editable scenic stage background (default: `/images/anaira-hero-stage-v10.jpg`).
- Kept each service image on its own 3D card; left-side copy, CTA labels and destinations continue to update when a card is selected.
- Added a low-opacity optional selected-service background wash (default 0%) so the reference mountain/stage composition remains visible by default.
- Refined the 3D card dimensions, perspective, depth, metallic copper/gold/red neon edges, active-card glow and card image crop.
- Added a layered ramp lower rim and animated light sweep, with multiple elliptical neon orbit rings.
- Added cinematic/smooth/energetic animation presets and configurable ramp neon intensity.
- Enabled automatic slide by default through a new `hero_service_autoplay_enabled` setting. Autoplay pauses while the carousel is hovered or focused, and resumes when interaction leaves it. Reduced-motion preference disables autoplay.
- Added Admin → Website Settings & Text → Homepage Hero controls for stage background image upload/URL, animation preset, ramp neon intensity and selected-service background wash. Existing card manager and CMS save path are preserved.
- No new Supabase table or migration was added.

## Changed files
- `components/home-service-hero.tsx`
- `app/globals.css`
- `app/admin/page.tsx`
- `lib/data.ts`

## Verification
- `node scripts/verify-syntax.cjs`: PASS — 251 TS/TSX files, 0 syntax errors.
- `node scripts/verify-home-service-hero.cjs`: PASS — 15/15 checks.
- Full `npm run build`, `npx tsc --noEmit`, live browser screenshot comparison and mobile-device testing were not run in this environment because dependencies are not installed. Do not treat this package as production-build-certified until those checks are run locally.
