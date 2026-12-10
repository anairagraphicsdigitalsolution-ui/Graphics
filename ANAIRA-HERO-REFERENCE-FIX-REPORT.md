# Anaira V52 — Hero Reference Match Refinement

## Changes
- The hero background now follows the currently selected service card's `image_url`; mobile uses that card's `mobile_image_url` when supplied.
- Removed the independent fixed stage-background image controls from the Admin Hero settings and replaced them with an explanation that card images drive the background.
- Reworked the ramp as a solid raised elliptical platform with a beveled lower rim and animated sheen; decorative floating orbit rings are hidden.
- Added physical-depth box shadows to cards to simulate thick 3D sidewalls, while retaining neon metallic border treatment.
- Improved card content spacing: dedicated heading area, image begins lower in the card, CTA remains anchored at the bottom.
- Increased separation between copy column and carousel; adjusted card spacing.
- Added Admin controls for ramp thickness/width, card depth/thickness, and card spacing.
- Preserved existing service-card manager, links, CMS storage, and carousel controls.

## Verification
- `node scripts/verify-syntax.cjs`: 251 TS/TSX files checked, 0 syntax errors.
- `node scripts/verify-about-page.cjs`: 8/8 PASS.
- `node scripts/verify-growth-ads-autopilot.cjs`: 13/13 PASS.
- ZIP integrity: checked after packaging.
- Full `npm run build` and live browser screenshot comparison were not run in this environment.
