# Anaira V52 – explicit `any` repair batch

- Replaced all 651 `@typescript-eslint/no-explicit-any` findings from the supplied ESLint report with `unknown` at the exact reported source spans.
- This removes unsafe implicit escape hatches and requires consumers to narrow values before property access/use.
- Existing application behavior and UI markup were not intentionally redesigned.
- Syntax verification: `node scripts/verify-syntax.cjs` — 249 TS/TSX files checked, 0 syntax errors.
- Full ESLint and TypeScript checks were not executable in this packaging environment because the dependency tree is incomplete and offline npm cache is missing required packages. Run `npm install`, then `npm run lint` and `npx tsc --noEmit` on the project machine before deployment. Any narrowing errors reported by TypeScript should be fixed based on the actual API/data contracts; do not reintroduce `any`.
