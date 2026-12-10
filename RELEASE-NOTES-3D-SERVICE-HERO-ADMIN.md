# Anaira V52 — 3D Service Hero + Admin CMS

## Implementation
- Added a premium 3D service carousel hero with a large active card and perspective side cards.
- Selecting a service updates the full-hero background, eyebrow, title, description, feature chips and CTA destinations without a page reload.
- Added previous/next controls, pagination dots, pointer swipe, keyboard navigation and optional autoplay.
- Added mobile-specific card sizing and reduced-motion handling.
- Uses the existing homepage service imagery as initial defaults.

## Admin management
- Added a Hero Experience Mode selector inside the existing Admin → Website Settings → Homepage Hero tab.
- New mode: Premium 3D Service Carousel.
- Legacy mode remains available: Existing Digital Globe Hero.
- Added service-card CRUD-like controls: add, edit, duplicate, delete, enable/disable and reorder.
- Added separate desktop full-hero, mobile-specific and card-thumbnail image upload fields using the existing `portfolio-media` Supabase Storage upload helper.
- Added independent desktop and mobile hero height controls.
- Added editable titles, eyebrow, descriptions, CTA labels/URLs, accent colors, feature labels and carousel settings.
- All configuration is stored in the existing `site_settings` row (`id = main`) JSON value. No new table or migration is required.
- Changes use the existing Save Website Settings button and existing admin authorization.

## Verification
- `node scripts/verify-syntax.cjs`: 251 TS/TSX files, 0 syntax errors.
- `node scripts/verify-home-service-hero.cjs`: see command output.
- ZIP integrity checked after packaging.
- Full `npm run build`, strict TypeScript typecheck and browser/device visual testing were not run because project dependencies are not installed in this environment.
