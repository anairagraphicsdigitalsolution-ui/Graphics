# Anaira V52 — 3D Service Hero Admin Implementation Audit

## Admin location
All new controls are inside the existing Admin CMS:
Admin → Website Settings & Text → Homepage Hero → ANAIRA 3D SERVICE EXPERIENCE.

There is no separate dashboard.

## What changed
- `components/home-service-hero.tsx` — new cinematic 3D service carousel hero.
- `components/home-hero.tsx` — routes to the new hero using the existing CMS setting; legacy digital-globe mode remains selectable.
- `lib/home-hero-defaults.ts` — initial Anaira service-card content and routes.
- `lib/data.ts` — default CMS settings select the new service-carousel experience.
- `app/admin/page.tsx` — mode selector and complete card/hero settings in the existing admin tab.
- `app/globals.css` — desktop, tablet and mobile 3D carousel styling.
- `scripts/verify-home-service-hero.cjs` — focused source-level regression checks.
- `package.json` — `verify:home-service-hero` script.
- `RELEASE-NOTES-3D-SERVICE-HERO-ADMIN.md` — implementation notes.

## Admin can control
- Switch between Premium 3D Service Carousel and the existing Digital Globe hero.
- Edit heading prefix, eyebrow, description and default active service.
- Set desktop/mobile hero heights, overlay, 3D perspective and transition timing.
- Set autoplay, interval, visible side cards, mobile presentation and reduced motion.
- Add, edit, duplicate, delete, enable/disable and reorder service cards.
- Edit each card's title, eyebrow, description, features, accent, CTA labels and URLs.
- Upload separate desktop hero, mobile hero and card thumbnail images to the existing `portfolio-media` bucket.
- Save using the existing Save Website Settings action.

## Storage and data
The configuration is stored in the existing `site_settings` row (`id = main`) as JSON. No new Supabase table or migration was required. Existing admin authentication and the existing image-upload helper are reused.

## Verification performed
- `node scripts/verify-syntax.cjs`: 251 TS/TSX files checked; 0 syntax errors.
- `node scripts/verify-home-service-hero.cjs`: 15/15 checks passed.
- `node scripts/verify-about-page.cjs`: 8/8 passed.
- `node scripts/verify-growth-ads-autopilot.cjs`: 13/13 passed.
- `node scripts/verify-growth-autopilot.cjs`: 9/9 passed.
- `node scripts/verify-growth-call-permissions.cjs`: 5/5 passed.
- TypeScript parser diagnostics for the four directly changed TS/TSX files: 0 parse errors.
- CSS brace balance: matched.
- ZIP integrity: checked after packaging.

## Not claimed
Project dependencies are not installed in this environment. Therefore full `npm run build`, strict `npx tsc --noEmit`, ESLint, and live browser/device visual testing were not run. The checks above are source-level checks, not a production-build certification.
