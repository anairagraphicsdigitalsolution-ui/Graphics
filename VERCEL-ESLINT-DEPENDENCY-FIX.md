# Vercel build dependency fix

## Root cause addressed
The captured local build log reported:
`ESLint: Failed to load config "next/core-web-vitals"`
while `.eslintrc.json` extends `next/core-web-vitals` and `next/typescript`.

`eslint` and `eslint-config-next@15.5.28` were declared as devDependencies. This patch moves both into production dependencies so they remain available in build environments that omit development dependencies. The ESLint config remains enabled; no lint bypass or rule suppression was added.

## Files changed
- `package.json`
- `package-lock.json`

## Verification performed
- `node scripts/verify-syntax.cjs`: PASS (255 TS/TSX files, 0 syntax errors)
- ZIP integrity: checked after packaging
- Full `npm ci` / `next build`: not run here because registry access was unavailable. Vercel deployment is not yet verified.

## Apply
Extract this ZIP over the same project folder, commit the two dependency-file changes, and push to the connected Git branch. Let Vercel install from the updated lockfile and rebuild.
