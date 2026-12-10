# Anaira V52 — Homepage Expertise HTML Reference Integration

- Replaced the old homepage Expertise section markup with a React/CMS-backed implementation based on `anaira-expertise-advanced-v2(4).html`.
- Recreated the two-column composition, serif heading and intro/pills, green showcase panel, animated wireframe-style globe, orbit rings, floating image tiles, six service cards, hover states, and bottom metrics/CTA strip.
- Preserved the existing site header/navigation and all unrelated homepage sections.
- Replaced the previous Admin > Website Settings > Homepage Expertise editor with controls for this new design.
- Admin can edit heading/intro, showcase labels and brand text, upload/change the showcase image, upload/change each of the six card images, edit each card icon/title/description/link, edit colours, and edit all four bottom metrics plus CTA.
- Image uploads use the existing Supabase portfolio-media upload helper and are persisted with the existing Save Website Settings flow.
- The globe uses the supplied HTML reference’s Three.js 0.160.0 CDN script, with latitude/longitude wireframe, glowing nodes, curved signal routes, pointer response and continuous rotation. No package dependency was added.

## Verification
- `node scripts/verify-syntax.cjs`: PASS — 253 TS/TSX files, 0 syntax errors.
- Full `npm run build`: NOT RUN in this environment; dependencies are not installed here. Run `npm ci` then `npm run build` in the project root on Windows.
