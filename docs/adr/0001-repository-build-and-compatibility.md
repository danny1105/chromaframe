# ADR 0001: Repository layout, build tooling, React and browser compatibility (E01-S01)

**Status: ACCEPTED for architectural directions only (owner, checkpoint 4).** Accepted: the directions under "Approved directions", the single-package layout and revisit triggers, the React `^18.2 || ^19` target with the evidence threshold for change, the Baseline policy backed by the explicit compatibility matrix, and the evaluation method for build tools. **Not decided by this ADR:** build tool, headless library, token source format, documentation tooling and package export structure; each requires its own completed evaluation and approval (build tool: `docs/spikes/BUILD-TOOL-EVALUATION-PLAN.md`; headless: ADR 0002 via E01-S02).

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

## 4. Build tooling (OPEN; evidence-based evaluation required)
Options and verified facts (V1): Vite 8.4.5 library mode (Rolldown-based; engines Node ^20.19 or >=22.12); tsdown 0.23.11 (pre-1.0; CSS support described as experimental via optional `@tsdown/css`); Rollup 5.2.1 (**engines Node >=22.22.0 and npm >=10.9.3**; local environment is Node 22.14.0 / npm 10.9.2, so this alone requires a Node upgrade); plain `tsc` emit plus a minimal CSS step (not yet evaluated). tsdown is **not pre-selected**; maturity and CSS handling are scored against the alternatives.
**Criteria (fixed now):** per-module ESM output with `'use client'` preserved; CSS output control (a single `styles.css`, per-theme CSS files, `@layer` order) with zero JS style injection; d.ts generation and correctness (publint and arethetypeswrong pass); no surprising transforms; build time; maturity and maintenance signals; dependency count; config size; reproducibility. **Scoring:** 0-3 per criterion with evidence; weights fixed in `docs/spikes/BUILD-TOOL-EVALUATION-PLAN.md` before running and not changed afterward without documented justification. Execution plan and commands are in that file; execution awaits the owner's approval.

## 5. Other undecided items (not selected by this ADR)
Token source format (TS vs DTCG JSON with Style Dictionary 5.8.1; Style Dictionary needs Node >=22); headless dependency (E01-S02); docs tooling (E06-S01; Storybook 11.1.0 supports React 18/19 and Vite up to 8 by peer range, VERIFIED); package `exports` structure (shape depends on the build tool; PROPOSED entries: root, `./styles.css`, `./tokens.css`, `./themes/*.css`, `./package.json`; `sideEffects` limited to CSS).

## Runtime classes (Node.js) and `.nvmrc`
| Class | What it covers | Requirement (VERIFIED engines from the registry) |
|---|---|---|
| Development runtime | running tests, Storybook, local scripts | `jsdom` 31.3.0 needs Node ^22.22.2, ^24.15.0 or >=26; `vitest` 5.1.2 needs ^22.12, ^24 or >=26; `@playwright/test` 1.66.1 needs >=20; `typescript` 7.1.2 needs >=16.20 |
| Build-time runtime | the chosen build tool and checks | `vite` 8.4.5 needs ^20.19 or >=22.12; `tsdown` 0.23.11 and `@tsdown/css` need ^22.18, ^24.11 or >=26; `rollup` 5.2.1 needs >=22.22.0 and npm >=10.9.3; `publint` >=18; `@arethetypeswrong/cli` >=20 |
| Consumer runtime | applications installing the published package | **No Node version is imposed by development tooling.** Consumers need only a bundler/runtime that handles ESM packages and a React 18.2+ or 19. The published `package.json` will not set a Node `engines` field tied to dev tooling (PROPOSED; revisit if a runtime script is ever shipped). |
All development and build engines above are satisfied by Node >=24.15.0, so Node 24 is the isolated feasibility environment (approved for that use). **Proposed project `.nvmrc`: `24`** (nvm resolves to the latest 24.x; CI must assert >=24.15.0). It is a proposal only; no `.nvmrc` has been created, and the exact installed version is recorded after the owner runs `nvm install 24`.

## Remaining approval requirements
1. Browser test matrix (section 3) and its stated limitation: accepted as the policy; a hosted-browser service is not approved.
2. Build tool, headless library, token format, docs tooling, package exports: each via its own evaluation (not approved here).
