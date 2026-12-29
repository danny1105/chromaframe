# ChromaFrame (provisional name)

A React + TypeScript UI component library and design system where curated, film-inspired visual identities ("cinematic themes") are a first-class feature.

**Status: early production setup. Not yet released on npm.** A production package skeleton exists and the architectural feasibility decisions are recorded. A development preview exists with the first components (`Text`, `Heading`) and the first cinematic theme (Pitlane, dark only); the rest of the first slice is in progress.

- Name: provisional. npm/GitHub availability checks are not trademark clearance; trademark clearance is **outstanding**.
- License: MIT (see [`LICENSE`](LICENSE) for the copyright notice). MIT does not replace the licenses of third-party dependencies or assets.
- Plan: see [`epic.md`](epic.md) (single authoritative plan) and [`docs/README.md`](docs/README.md) (which documents are approved, proposed or historical).
- Contributing: see [`CONTRIBUTING.md`](CONTRIBUTING.md).
- Live playground (development preview, not production-ready): <https://danny1105.github.io/chromaframe/>. It is rebuilt from `main` after each successful CI run.

## Using the development preview

Unreleased and private: the package name is provisional, so there is nothing to install yet. This shows the intended shape of the public API (a test checks that the imports resolve).

```tsx
import { CinemaProvider, Heading, Text, pitlane } from 'chromaframe';
import 'chromaframe/tokens.css';
import 'chromaframe/styles.css';
import 'chromaframe/themes/pitlane.css';

export function App() {
  return (
    <CinemaProvider theme={pitlane}>
      <Heading level={1}>Pit wall</Heading>
      <Text variant="secondary">Lap 12 of 57</Text>
    </CinemaProvider>
  );
}
```

- Import the theme stylesheet for every theme you use; the theme manifest (`pitlane`) and its CSS are separate on purpose.
- All library CSS is in the cascade layers `cin.tokens` and `cin.components`, so your own unlayered CSS overrides it.
- Run the playground from a checkout with `npm run build && node demo/prepare.mjs && npx vite demo`.
