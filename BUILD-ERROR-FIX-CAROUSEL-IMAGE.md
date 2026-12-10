# Carousel Image Type Fix

- Fixed `components/anaira-three-carousel.tsx`: the card object's `image` property is now explicitly typed as `HTMLImageElement | null`.
- This resolves the reported assignment error when the asynchronous image loader assigns the loaded `Image` instance to `obj.image`.
- No carousel rendering, texture, image URL, or animation behavior was intentionally changed.
- The separate ESLint configuration load failure remains an environment/dependency-resolution issue: `eslint-config-next@15.5.28` is declared in `devDependencies` and locked in `package-lock.json`. Reinstall dependencies from this project's own folder with `npm ci`.
- Production build not run here because `node_modules` is absent.
