# ADR 0001: Repository layout, build tooling, React and browser compatibility (E01-S01)

**Status: ACCEPTED for architectural directions (owner, checkpoint 4). Amended by E01-S10 to record the build-tool selection (B3, approved by the owner at checkpoint 6); amendment awaiting owner acceptance of the merged documentation.** Still not decided by this ADR: token source format (ADR 0003, E02-S01), documentation tooling (E06-S01). Headless library: ADR 0002. Evidence labels: MEASURED (run in the isolated spike), DOCUMENTED, JUDGMENT, UNKNOWN; older sections keep VERIFIED/INFERRED/PROPOSED.

Evidence labels: VERIFIED (primary source fetched; see `docs/research/reports/V1-*.md`, `V2-*.md`; generalized consumer findings in `epic.md` section 16) / INFERRED / PROPOSED / UNKNOWN.

## Approved directions (owner, checkpoint 2)
Single-package repository initially; React 18 and React 19 compatibility as the initial target; strict TypeScript; plain CSS and CSS custom properties; zero runtime style injection as an architectural goal; semantic design tokens; independently consumable theme tokens; Baseline Widely Available as the proposed browser policy, backed by an explicit compatibility matrix; evidence-based build-tool evaluation. These approvals do not authorize choosing any undecided technology.

## 1. Repository layout (single package)
PROPOSED (no source files exist yet):
```
package.json, tsconfig*.json, build config   the published package
src/tokens/        token sources (format undecided, see section 5)
src/themes/        one file per theme; semantic-tier overrides only
src/components/<name>/   component, styles, tests, stories co-located
src/utils/         shared hooks (e.g. controllable state)
docs/              research, ADRs, governance
examples/ (later)  Vite and Next consumer fixtures; not published
```
Triggers to revisit single-package (PROPOSED thresholds): a second published package, a docs site with its own framework or lockfile, or CI over about 10 minutes. Theme tokens remain independently consumable through package export entries, not a separate package, initially.

**Palette independence of React (owner requirement, section 7 of checkpoint 2).** Keep three layers separable in the source tree so palettes can be consumed without React: (1) canonical cinematic palette data, (2) application semantic tokens derived from it, (3) CSS/React consumption. No React import in layers 1-2. This constrains structure only; no adapter framework is built now (see epic E11, deferred).

## 2. React compatibility
- **Concrete consumer use case (VERIFIED):** a real React application in the maintainer's own use runs React 18.3.1 (private research; generalized in `epic.md` section 16). React 18 support stays in the target.
- Candidate dependency peer ranges (VERIFIED, registry): `@base-ui/react` React 17-19; `react-aria-components` React 16.8-19; `@tanstack/react-table` 9.3.7 React >=18; `cmdk` and `sonner` `^18 || ^19`; Storybook 11 `@storybook/react-vite` `^18 || ^19`. No audited candidate blocks React 18.
- PROPOSED policy: peer range `^18.2 || ^19`; keep `forwardRef` (React 18 requires it) with no compatibility shim layer until a demonstrated need; CI runs the suite on React 18.3.x and the latest 19.x.
- **Do not drop React 18 merely because newer libraries prefer React 19.** Evidence threshold for proposing a change (PROPOSED, owner approves): measured or documented problems such as a required dependency losing 18 support, a hydration/ids defect that cannot be fixed without API compromise, or compatibility code exceeding a size the owner sets. The spike (E01-S02) must record this evidence for both candidate headless libraries under 18.3.x and 19.x.
- UNKNOWN until measured: hydration and `useId` behavior differences under both versions with the chosen headless library.

## 3. Browser compatibility: explicit matrix (replaces reliance on the Baseline label alone)
**Rule.** A CSS or JS platform feature may be used only if it is on the repository's **feature allowlist** and Baseline Widely Available on the date of the change. The allowlist is a documented table: feature, Baseline status and date, source URL, fallback (if any), first-use date. A feature not on the list is not used. (Mechanical enforcement is a later approved story.)

**Initial allowlist, VERIFIED via webstatus.dev (V1):** oklch(), color-mix(), light-dark() (widely available since 2026-11-13), cascade layers, :has(), container queries. **UNKNOWN, not allowed until checked:** `@property`, anchor positioning, view transitions, relative color syntax, `field-sizing`, popover attribute, `@scope`, `text-wrap: balance`, subgrid, `:user-invalid`, `color-contrast()`.

**Minimum supported engine versions** are *derived*, not assumed: for each engine, the lowest version that supports every allowlisted feature, computed from the webstatus/MDN data at release time and written to `docs/browser-support.md` (PROPOSED location). Baseline Widely Available ("30 months after Newly available" per the Baseline definition; INFERRED, re-read the definition when writing the doc) is the admission rule; the derived minimums are the contract.

**Test matrix (PROPOSED, owner to approve):**
| Lane | Engines/versions | Tool | What it proves |
|---|---|---|---|
| CI unit/behavior | jsdom or browser mode on latest Chromium | Vitest | logic, keyboard, a11y rules |
| CI browser | latest stable Chromium, Firefox, WebKit builds that Playwright bundles | Playwright | rendering, focus, portals, themes |
| Mobile emulation | Playwright WebKit/Chromium device profiles | Playwright | layout/responsive only; NOT real devices |
| React matrix | React 18.3.x and latest 19.x | CI matrix | compatibility |
| Manual (pre-Beta) | real Safari (macOS and iOS), current Firefox, current Chrome | manual script | screen readers, touch, forced-colors, real-device CVD |

**Stated limitation (INFERRED):** Playwright installs the browser builds it ships, so CI verifies only those (latest-ish) versions; the derived oldest-supported versions are declared but not continuously tested unless the owner approves a hosted-browser service. Documentation must say so.

**Fallbacks:** hex/sRGB fallback tokens only where a needed feature is not yet widely available; prefer not using the feature.

## 4. Build tooling: DECIDED, B3 (`tsc` + small deterministic CSS script)
**Decision (owner, checkpoint 6).** Emit per-module ESM and declarations with the TypeScript compiler (TypeScript 7.1.2 evaluated) and process CSS with a small dependency-free script (copies token and theme files; concatenates component CSS with a single `@layer` order statement). No bundler. The script must not grow into a custom bundler; extra CSS tooling is added only for demonstrated requirements.

**Requirements the build must keep:** ESM output; `'use client'` preserved; correct declarations; independent CSS and token consumption; cascade-layer order preserved; React and React DOM not bundled (peer, external); correct `exports` and tree-shaking; packed-package consumer tests (Vite and Next.js) retained.

**Method (MEASURED, isolated spike, Node 24.24.0, fixed weights from `docs/spikes/BUILD-TOOL-EVALUATION-PLAN.md`):** one shared 3-component fixture (two `'use client'` components, one server-safe), per-component CSS in `@layer`, tokens and two themes; each candidate built twice clean (hash compare) and five times (median), then `publint`, `attw --pack`, a style-injection grep, a packed tarball built in a Vite 8.4.5 and a Next 16.5.3 consumer (a server page using client components, so a stripped directive fails).

| Candidate | Score /100 | Result |
|---|---|---|
| **B3 `tsc` 7.1.2 + CSS script** | **88.3** | All gates pass; median build 227 ms; 11 installed packages; 16 config lines |
| B2 tsdown 0.23.11 + CSS script | 76.7 | Gates pass; 0.x tool; 306 ms; 36 packages |
| B1 Vite 8.4.5 library mode | 75.0 | Gates pass; emitted `.d.ts` kept CSS imports that `attw` cannot resolve (a consequence of importing CSS in source); 369 ms |
| B2css tsdown + `@tsdown/css` | 68.3 | Gates pass; Lightning CSS rewrote `@layer a, b;` to `@layer a;` (order statement lost); CSS support labelled experimental |
| B4 Rollup 5.2.1 + `@rollup/plugin-typescript` 12.4.0 | 16.7 | **Hard gate failed**: plugin cannot load under TypeScript 7.1.2 |

**Measured for all passing candidates:** `'use client'` first line preserved; no style injection; `publint` clean; identical hashes across clean builds; both consumers build. `attw` reports only two items identical for every candidate: ESM-only (CJS `require` needs dynamic import, by design) and CSS export subpaths unresolved (attw understands only JS/type entries).

**Source conventions B3 requires (MEASURED):** `.js` extensions on relative imports (extensionless imports failed `attw` node16 resolution); explicit `rootDir` (TS5011 under TypeScript 7.1.2); CSS is not imported from component source (it is a separate file set).

**Limitations (read with the scores).** The fixture needs no CSS lowering, nesting, minification or `@import` inlining, no aliases, no bundled dependencies, no source maps; B3 leads partly because it needs nothing a bundler provides (JUDGMENT). Maturity scores are judgment. Tested only with a React 19 consumer; React 18 consumer and declaration compatibility are not yet measured (E04-S05 and E01-S11 packed-consumer tests must cover both). UNKNOWN: webpack-based Next, Windows, other Node versions, B4 under an older TypeScript. `npm run <script>` exited 255 with no output inside the sandbox for every candidate (cause not investigated); tool binaries were invoked directly.

**Evidence files.** A sanitized summary of the build-tool evaluation will be introduced by E01-S10b as `docs/research/feasibility/build-tool-evaluation.md` (**not yet present in this repository**; until it is merged the figures above are recorded here without the supporting file).

**Revalidation.** E01-S12 revalidates the pipeline after representative production components exist (CSS processing needs, declarations, tree-shaking, build time). E10-S06 repeats package validation before release.

## 5. Other items
Decided: headless foundation (ADR 0002); package `exports` entries: root, `./styles.css`, `./tokens.css`, `./themes/*.css`, `./package.json`; `sideEffects` limited to CSS (validated by the spike consumers; finalized in E01-S11). Not decided here: token source format (ADR 0003, E02-S01; Style Dictionary 5.8.1 needs Node >=22, VERIFIED) and documentation tooling (E06-S01; Storybook 11.1.0 supports React 18/19 and Vite up to 8 by peer range, VERIFIED).

## Runtime classes (Node.js) and `.nvmrc`
| Class | What it covers | Requirement (VERIFIED engines from the registry) |
|---|---|---|
| Development runtime | running tests, Storybook, local scripts | `jsdom` 31.3.0 needs Node ^22.22.2, ^24.15.0 or >=26; `vitest` 5.1.2 needs ^22.12, ^24 or >=26; `@playwright/test` 1.66.1 needs >=20; `typescript` 7.1.2 needs >=16.20 |
| Build-time runtime | the chosen build tool and checks | `vite` 8.4.5 needs ^20.19 or >=22.12; `tsdown` 0.23.11 and `@tsdown/css` need ^22.18, ^24.11 or >=26; `rollup` 5.2.1 needs >=22.22.0 and npm >=10.9.3; `publint` >=18; `@arethetypeswrong/cli` >=20 |
| Consumer runtime | applications installing the published package | **No Node version is imposed by development tooling.** Consumers need only a bundler/runtime that handles ESM packages and a React 18.2+ or 19. The published `package.json` will not set a Node `engines` field tied to dev tooling (PROPOSED; revisit if a runtime script is ever shipped). |
All development and build engines above are satisfied by Node >=24.15.0, so Node 24 is the isolated feasibility environment (approved for that use). **Project `.nvmrc`: `24.24.0` (owner-approved at checkpoint 6; created in E01-S11).** It is a development and build-time requirement only; consumers are not required to use it. The global default Node is unchanged.

## Remaining approval requirements
1. Browser test matrix (section 3) and its stated limitation: accepted as the policy; a hosted-browser service is not approved.
2. Token source format and documentation tooling: each via its own ADR/story (not decided here).
