# Build-tool evaluation (E01-S10b evidence summary)

Supports the amendment to `docs/adr/0001-repository-build-and-compatibility.md` (section 4). Plan and fixed weights: `docs/spikes/BUILD-TOOL-EVALUATION-PLAN.md`. Labels: MEASURED (run in a disposable, isolated workspace, Node 24.24.0, macOS arm64), JUDGMENT, UNKNOWN. The disposable workspace is not part of this repository.

## Fixture
Three components: `Button` and `Overlay` (`'use client'`; state, `useId`, `createPortal`) and a server-safe `Card`; per-component CSS in `@layer cin.components`, a tokens file and two theme files in `@layer cin.tokens`, using `light-dark()` and `oklch()`; strict `tsconfig` (ES2022, bundler resolution, `react-jsx`, `declaration`, `verbatimModuleSyntax`). Pinned: `typescript` 7.1.2, `react` and `react-dom` 19.3.1, `@types/react` 19.3.4.

## Candidates
| Id | Tool (exact version) | CSS approach |
|---|---|---|
| B1 | Vite 8.4.5 library mode, `preserveModules` | CSS imported from component source, one `styles.css` |
| B2 | tsdown 0.23.11, `unbundle`, `dts` | script copies and concatenates CSS |
| B2css | tsdown 0.23.11 + `@tsdown/css` 0.23.11 | CSS imported from source, Lightning CSS |
| B3 | `tsc` 7.1.2 | script copies and concatenates CSS (about 15 lines, no dependencies) |
| B4 | Rollup 5.2.1 + `@rollup/plugin-typescript` 12.4.0 + node-resolve 16.1.0 + `tslib` 2.9.1 | script |

## Measurements (MEASURED)
| | B1 | B2 | B2css | B3 | B4 |
|---|---|---|---|---|---|
| Builds under TypeScript 7.1.2 | yes | yes | yes | yes | **no** |
| Median of 5 clean builds (ms) | 369 | 306 | 321 | 227 | n/a |
| Output files / bytes | 13 / 4,032 | 13 / 3,739 | 13 / 3,932 | 14 / 3,564 | n/a |
| Two clean builds identical (SHA-256 over sorted files) | yes | yes | yes | yes | n/a |
| Installed packages (`npm ls --all`, incl. root) | 27 | 36 | 42 | 11 | n/a |
| `node_modules` size (KB, incl. React and TypeScript) | 83,460 | 76,336 | 85,400 | 48,164 | n/a |
| Config lines (tool config, tsconfig, build command, CSS script) | 26 | 19 | 19 | 16 | n/a |
| `'use client'` is first line of Button and Overlay | yes | yes | yes | yes | n/a |
| Bundler warning about the directive | yes (output still correct) | yes | yes | none | n/a |
| Style-injection grep (`createElement('style')`, `insertRule`, `style.textContent`) | none | none | none | none | n/a |
| `publint` | pass | pass | pass | pass | n/a |
| `attw --pack` (after `.js` import specifiers) | CSS imports left in `.d.ts` fail to resolve | clean* | clean* | clean* | n/a |
| Packed tarball in Vite 8.4.5 consumer (build and consumer `tsc`) | pass | pass | pass | pass | n/a |
| Packed tarball in Next 16.5.3 consumer (server page uses client components) | pass | pass | pass | pass | n/a |

\* Apart from two items identical for every candidate: the package is ESM-only (CommonJS `require` reports "dynamic import only", by design) and the `./*.css` export subpaths report "resolution failed" because `attw` understands only JS and type entries.

B4 failure: `TypeError: Cannot read properties of undefined (reading 'ES2015')` when the plugin loads, consistent with the plugin using the TypeScript JavaScript API (cause not investigated further). B4 under an older TypeScript: UNKNOWN. B2css: Lightning CSS rewrote `@layer cin.tokens, cin.components;` to `@layer cin.tokens;` (statement lost; order still correct in this fixture). With extensionless relative imports, B1 and B3 failed `attw` node16 resolution; adding `.js` extensions fixed B3. TypeScript 7.1.2 required an explicit `rootDir` (TS5011).

## Weighted scores (0-3 per criterion; weights fixed beforehand)
| Criterion (weight) | B1 | B2 | B2css | B3 | B4 |
|---|---|---|---|---|---|
| Per-module ESM and `'use client'` (20) | 3 | 3 | 3 | 3 | 0 |
| CSS output control (20) | 2 | 2 | 1 | 2 | 0 |
| Types, publint, attw (15) | 1 | 3 | 3 | 3 | 0 |
| Maturity (15), JUDGMENT | 3 | 1 | 1 | 3 | 2 |
| Reproducibility (5) | 3 | 3 | 3 | 3 | 0 |
| Build time (5; all sub-second) | 3 | 3 | 3 | 3 | 0 |
| Dependency footprint (5) | 2 | 2 | 1 | 3 | 2 |
| Config size (5) | 2 | 3 | 3 | 3 | 2 |
| Zero runtime style injection (5) | 3 | 3 | 3 | 3 | 0 |
| **Total / 100** | **75.0** | **76.7** | **68.3** | **88.3** | **16.7 (hard gate failed)** |

## Limits (read with the scores)
Tiny fixture with no CSS lowering, nesting, minification, `@import` inlining, aliases, bundled dependencies or source maps; B3 leads partly because it needs none of what a bundler provides (JUDGMENT). Only a React 19 consumer was tested. UNKNOWN: React 18 consumers and declaration compatibility, webpack-based Next, Windows, other Node versions. `npm run <script>` exited 255 silently in the sandbox for every candidate (cause not investigated), so tool binaries were run directly.

## Reproduction outline
Per candidate: install exact pins with `--ignore-scripts --save-exact`; clean `dist`; build; hash `find dist -type f | sort | xargs shasum -a 256`; run `publint` and `attw --pack`; `npm pack`; extract the tarball into a Vite and a Next consumer's `node_modules` and build both.
