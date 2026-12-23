# Build-tool evaluation plan (ADR 0001 section 4). APPROVED SUBJECT TO PREREQUISITES; NOT YET EXECUTED

Purpose: choose the build tool by measurement, not by the research report's recommendation. tsdown is not pre-selected. This is disposable work and never touches the production package.

## Candidates (versions VERIFIED from the npm registry unless marked)
| ID | Pipeline | Packages and exact versions | Notes |
|---|---|---|---|
| B1 | Vite library mode | `vite@8.4.5` | Rolldown-based; needs Node ^20.19 or >=22.12 |
| B2 | tsdown | `tsdown@0.23.11`; optional CSS path `@tsdown/css@0.23.11` (needs Node ^22.18 or ^24.11; peers `sass`, `postcss`, `postcss-import`, `postcss-modules`: which are required is UNKNOWN until installed) | pre-1.0; CSS support documented as experimental |
| B3 | `tsc` emit + a small Node script that concatenates/copies CSS | `typescript@7.1.2` only (CSS script has zero dependencies) | simplest footprint; effort for CSS step to be measured |
| B4 | Rollup | `rollup@5.2.1` (Node >=22.22.0, npm >=10.9.3) + `@rollup/plugin-typescript@12.4.0` + `@rollup/plugin-node-resolve@16.1.0` (both list rollup 5 in peers, VERIFIED) + the dependency-free CSS script of B3 | Executed **to the extent justified**: one pass for the same fixture and the same measurements as B1-B3; no deeper tuning. |

Common dev tooling: `typescript@7.1.2`, `react@19.3.1`, `react-dom@19.3.1`, `@types/react@19.3.4`, `@types/react-dom@19.3.0`, `@types/node@26.6.12`, `publint@0.3.25`, `@arethetypeswrong/cli@0.18.6`.
Compatibility risk to record: TypeScript 7.x with each tool (tsdown lists `typescript ^5||^6||^7` as optional peer; others UNKNOWN).

## Fixture (written in the disposable directory; about 3 dummy components, not production code)
- `Button`, `Card`, `Overlay` (plain React, no headless dependency), each with its own CSS file using `@layer`, `oklch()`, `light-dark()`.
- One module with a `'use client'` directive; one with a type-only export.
- `tokens.css` and two theme files (`themes/a.css`, `themes/b.css`) as separate outputs.
- Exports map target: `.`, `./styles.css`, `./tokens.css`, `./themes/a.css`, `./themes/b.css`, `./package.json`.
- Variants: B2 is run twice (without and with `@tsdown/css`).

## Fixed criteria and weights (set now; not changed after seeing results without a documented justification)
| Criterion | Weight | How measured |
|---|---|---|
| Per-module ESM output with `'use client'` preserved | 20 | list `dist/`; check first line of the directive module |
| CSS output control: single `styles.css`, separate token/theme files, `@layer` order preserved | 20 | inspect emitted CSS; consumer fixture import order test |
| Types: d.ts present and correct; `publint` clean; `attw` clean except the expected ESM-only CJS-resolution note | 15 | tool output |
| Maturity and maintenance (release history, 1.0 status, maintainers, open-issue handling) | 15 | registry/GitHub evidence (VERIFIED items only) |
| Reproducibility: two clean builds give identical output hashes | 5 | `shasum -a 256` on `dist/` |
| Build time (median of 5 clean builds) | 5 | `time` |
| Dependency footprint (production + transitive count, unpacked size) | 5 | `npm ls --all`, registry data |
| Configuration size and surprises (lines of config, transforms we did not ask for) | 5 | line count + notes |
| Zero runtime style injection | 5 | grep for `createElement('style')`, `insertRule`, `style.textContent` in output |
| **Hard gates (failing any = ineligible):** no JS style injection; publint has no errors; output resolves in both a Vite and a Next.js consumer fixture | gate | consumer fixture build |
Total weight 100. Scoring 0-3 per criterion with the evidence cited beside each score.

## Measurements and commands (all inside the disposable directory)
```
node -v && npm -v                            # record
for c in b1 b2 b2css b3; do (cd $c && /usr/bin/time -p npm run build) ; done   # x5 each, record median
find $c/dist -type f | sort                  # outputs
shasum -a 256 $(find $c/dist -type f | sort)  # run twice, compare
npx publint $c                               # per candidate
npx attw --pack $c                           # per candidate
grep -rnE "createElement\(['\"]style|insertRule|style\.textContent" $c/dist   # must be empty
npm ls --all --omit=dev | wc -l              # footprint
```
Consumer fixtures (minimal): a Vite app and a Next.js app that import the packed tarball (`npm pack`) of each candidate output. Pins: `next@16.5.3` (VERIFIED; Node >=20.9.0; React `^18.2 || ^19`), Vite fixture on `vite@8.4.5`. Each fixture installs the packed tarball plus `react`/`react-dom` of its own lane and checks that React and React DOM are NOT bundled into the library output (grep the dist for React internals, and compare the resolved single copy of react in the consumer's bundle).

## Disposable directory, permissions and cleanup
- Directory: `<spike-workspace>/chromaframe-build-eval/` (outside the repo; not a git repository).
- Network: `registry.npmjs.org` only.
- Expected generated files: `package.json`, `package-lock.json`, `node_modules/`, `dist/` per candidate, `results/*.json|txt`. Nothing is written under `<repo-root>` except the final report PR.
- Install safely: `npm install --ignore-scripts --save-exact ...`; no lifecycle scripts run.
- Cleanup: copy `results/` and a written report into `docs/spikes/results/` through a normal PR (under the 400-line cap; large raw output is summarized), then delete the disposable directory only after the owner approves the deletion.
- Node: use Node >=24.15.0 or >=22.22.2 (see the spike execution plan; Rollup, jsdom, `@tsdown/css` set these floors). Local Node 22.14.0 / npm 10.9.2 are too old for several candidates.

## Owner approvals needed before execution
1. Approve candidates, fixed weights, hard gates, B4 exclusion.
2. Approve the Node upgrade and the install commands.
3. Approve the sandbox permissions or run the install commands manually (see the checkpoint report).
