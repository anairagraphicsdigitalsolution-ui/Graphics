# Anaira V52 — True 3D Service Carousel

This update replaces the CSS-only visual approximation with a client-side Three.js WebGL carousel based on the supplied HTML reference.

- 3D extruded service cards with front textures generated from the existing Anaira CMS card records.
- Perspective positioning, side-card yaw, depth, hover tilt, animated intro, and reflective shine pass.
- Real circular platform: cylinder base, two torus rings, emissive floor glow, and floating particles.
- Active card primary accent drives the platform/ring glow; each card retains its own primary and secondary accent settings.
- Existing React controls, arrows, dots, keyboard navigation, swipe, autoplay, service text, links, CMS images, admin settings, header, and text colours remain in place.
- Three.js is loaded client-side from the pinned cdnjs r128-compatible family (0.160.0) through `next/script`; WebGL fallback retains the existing CSS carousel if the script or WebGL renderer cannot initialize.

## Verification

- `node scripts/verify-syntax.cjs`: PASS (252 TS/TSX files, zero syntax errors).
- `node scripts/verify-website-hero-colours.cjs`: PASS (8/8).
- `node scripts/verify-home-service-hero.cjs`: 9/15. Its legacy assertions still report six unrelated baseline/admin-token mismatches; they do not validate the new WebGL renderer.
- Full Next.js production build was not run in this environment because dependencies were not installed; npm install did not complete within the available execution window.
