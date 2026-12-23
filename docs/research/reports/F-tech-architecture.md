# F - Tech architecture recommendation (React theme-first component library)

Date: 2026-12-23.

## Evidence caveat (read first)
Network egress was blocked in this session. `npm view` returned nothing (registry.npmjs.org denied by managed allowlist), and no docs could be fetched. Everything below is from model knowledge (cutoff mid-2026), NOT live-verified. Items marked [VERIFY] must be checked before adoption (versions, deprecations, flags). I give no version numbers I cannot stand behind; pin whatever `npm view <pkg> version` returns at scaffold time. Facts = widely documented behaviors; Opinion = labelled.

Doc URLs to check at scaffold time: vite.dev/guide/build#library-mode, tsdown.dev, nodejs.org/api/packages.html, react.dev/reference/rsc/use-client, tailwindcss.com/docs, storybook.js.org/docs, vitest.dev/guide/browser, playwright.dev/docs/test-snapshots, github.com/changesets/changesets, docs.npmjs.com/trusted-publishers, publint.dev, arethetypeswrong.github.io, styledictionary.com, designtokens.org (DTCG).

---

## Recommended stack (summary)
| Area | Pick | Runner-up |
|---|---|---|
| Styling | Plain CSS + custom properties, `@layer`, authored per component as co-located `.css`, shipped as one bundled `styles.css` + token/theme CSS files | CSS Modules (hashed classes) |
| Build | tsdown (Rolldown-based, tsup successor) ESM-only, preserveModules, `'use client'` kept | Vite library mode / tsup |
| Repo | Single package at root; docs as a private sibling dir in the same npm workspace only when needed | npm workspaces from day 1 |
| React | peer `^18.2 \|\| ^19`; test on both | 19-only |
| Docs | Storybook (current major) with a theme-switcher toolbar + a tiny static theme gallery later | Astro Starlight / Fumadocs |
| Tests | Vitest (jsdom unit + browser mode for a11y/layout), RTL, vitest-axe, Playwright visual snapshots, size-limit, publint+attw, consumer fixtures | Chromatic |
| Release | Changesets + GitHub Actions + npm trusted publishing (OIDC) with provenance | release-please |
| Tokens | TS or DTCG JSON source -> small custom build script -> CSS vars + typed TS | Style Dictionary |

---

## 1. Styling

### Options compared
- **Plain CSS + custom properties + @layer** (recommended). DX: good, no tooling beyond the bundler; runtime overhead zero; bundle: CSS only, no JS cost; tree shaking: coarse (one CSS file) unless per-component CSS is emitted; theming: best (vars cascade, scopes nest, consumers override with no specificity war when layered); a11y: neutral (supports `prefers-*`, `forced-colors`); browser: `@layer` Baseline since 2022, `oklch()` since 2023, `color-mix()` 2023, `light-dark()` 2024, relative color syntax 2024 (Baseline Widely/Newly; [VERIFY] status); SSR/RSC: perfect, no JS needed, no flash; framework compat: any; deps: zero.
- **CSS Modules**. Hashed class names avoid global conflicts without a naming convention; needs the bundler (Vite/Rolldown handle it) and consumers cannot target classes stably (hash) so you must expose `data-*` attributes anyway. Fine, but hashed names harm consumer overriding and add build complexity. Opinion: unnecessary if you use a `cinema-` prefix plus `@layer`.
- **Tailwind v4**. CSS-first config, `@theme` emits CSS vars. Great for apps; for a library it forces a consumer-side or pre-compiled utility story, couples your public API to a build tool, and utility class strings bloat JSX. Opinion: use for docs site at most; not for the library.
- **Runtime CSS-in-JS** (emotion, styled-components). Poor fit: needs `'use client'`, breaks RSC server components, runtime cost, React 19 concurrency issues. Reject.
- **Zero-runtime** (vanilla-extract, Panda, StyleX). RSC-safe, typed, but add build plugins consumers must integrate (vanilla-extract/StyleX) or a codegen step (Panda); heavier dependency footprint and lock-in; StyleX is Meta-maintained and still has narrower bundler support. Reasonable runner-up only if typed style APIs matter more than simplicity.

### How libraries ship CSS (facts)
- Single `styles.css` the consumer imports (`import 'lib/styles.css'`): used by Radix Themes, Mantine, Chakra v2-era packages. Simplest; slight over-delivery.
- Per-component CSS imported from each component JS file (needs `sideEffects` to list `*.css`, and bundlers must handle CSS imports in node_modules; Next.js supports global CSS imports from node_modules in App Router; fine, but Vite/webpack/other consumers vary). More fragile.
- Opinion/recommendation: ship **both** a bundled `dist/styles.css` (everything, default) and `dist/tokens.css` + `dist/themes/*.css` (individually importable). Do not import CSS from JS entries in v0; explicit CSS import is the lowest-risk contract for SSR/RSC/non-Vite consumers. Revisit per-component CSS only if measured CSS size is an issue (trigger: bundled CSS > ~30 KB gzip).

### Avoiding global conflicts
1. Declare layer order once: `@layer cinema.reset, cinema.tokens, cinema.base, cinema.components;` Unlayered consumer CSS beats any layered CSS, so consumers override without `!important`.
2. Prefix every custom property (`--cin-*`) and class (`.cin-button`); style via `[data-cin-*]` / class, never bare element selectors outside a scoped root.
3. No global reset by default; if needed, scope to `.cin-root` and keep in the lowest layer.
4. `@scope` is Baseline-newly (Chromium/Safari; Firefox late) [VERIFY]; do not depend on it yet.
5. Nest-related: native CSS nesting is Baseline 2023; safe to author with; let the build leave it (or lower via lightningcss if browserslist demands).

Risk: consumers using older Tailwind (v3) or resets in unlayered CSS may beat or lose against layered rules; document the layer contract.

---

## 2. Build / packaging

### Tool comparison (facts + opinion)
- **tsdown**: Rolldown/Oxc-powered; positioned as tsup's successor (tsup's maintainers have signalled it is no longer actively developed and point to tsdown) [VERIFY]. Config close to tsup. Emits `.d.ts` (via oxc isolated declarations or tsc). Handles CSS imports (maturing) [VERIFY]. Pre-1.0 status risk [VERIFY].
- **tsup**: mature, esbuild-based, widely used, but maintenance slowing; CSS handling is basic; `'use client'` banners are stripped by esbuild bundling unless preserved via per-file output.
- **Vite library mode**: robust Rollup(or Rolldown-vite)-based, first-class CSS handling (extracts `style.css`), `vite-plugin-dts` for types. `preserveModules` via `rollupOptions.output`. Good if Vite is already the Storybook/dev tool (shared config). Slightly more config for multi-entry + client directives.
- **Rollup**: maximal control and `'use client'` handling needs `rollup-plugin-preserve-directives`; verbose.
- **unbuild**: Nuxt ecosystem, mkdist per-file transform; fine, less React-oriented.
- **Rolldown directly**: still lower-level; use via tsdown/Vite instead.
- Opinion: **tsdown** for lib; **Vite** only for dev/Storybook. Runner-up Vite library mode (more proven for CSS). If tsdown CSS extraction proves flaky at scaffold time, fall back to: tsdown for JS + `lightningcss`/`postcss-cli`/a 20-line Node script to concatenate CSS.

### ESM-only vs dual
- Node 22+ supports `require(esm)` unflagged (22.12+); Node 20.19+ also; so ESM-only no longer blocks CJS consumers on current Node. React ecosystem tooling (Next, Vite) is ESM-native. Recommendation: **ESM-only** pre-1.0, `"type": "module"`. Dual publishing doubles test matrix and risks dual-package hazard. Revisit if consumers on Jest-CJS ask (trigger: >=3 real issues).

### package.json shape
```json
{
  "type": "module",
  "sideEffects": ["**/*.css"],
  "exports": {
    ".": { "types": "./dist/index.d.ts", "default": "./dist/index.js" },
    "./styles.css": "./dist/styles.css",
    "./tokens.css": "./dist/tokens.css",
    "./themes/*.css": "./dist/themes/*.css",
    "./tokens": { "types": "./dist/tokens.d.ts", "default": "./dist/tokens.js" },
    "./package.json": "./package.json"
  },
  "files": ["dist"],
  "peerDependencies": { "react": "^18.2.0 || ^19.0.0", "react-dom": "^18.2.0 || ^19.0.0" }
}
```
- `types` condition first; `sideEffects` lists CSS only so JS tree-shakes.
- Subpath exports per component (`cinema/button`) are optional; with ESM + preserveModules + `sideEffects` the root barrel tree-shakes fine in Vite/Next (Next also has `optimizePackageImports`). Start with only root entry.
- **'use client'**: Fact: bundlers (esbuild/Rollup) historically drop module-level directives when bundling to one file; use preserveModules (one output file per source module) so each file keeps its own directive, or a post-build step that prepends. Mark only interactive components `'use client'` (stateful ones); keep pure presentational ones server-safe. Verify with a Next App Router consumer fixture: import a client component from a Server Component; import of a non-client one using hooks must fail visibly in tests.
- **d.ts**: generate with tsc/`tsdown dts`; check `isolatedDeclarations` feasibility (enables fast oxc dts) [VERIFY].
- **Validation in CI**: `publint --strict`, `attw --pack . --profile esm-only`, `npm pack --dry-run` file list snapshot.
- **Provenance**: publish via GitHub Actions with `id-token: write`; npm trusted publishing (OIDC, GA 2025) removes long-lived tokens and auto-generates provenance when publishing from a public repo [VERIFY current npm CLI min version (>=11.5.1 was required for trusted publishing at launch; npm 10 locally will not do it; CI should use Node 24/npm 11)].

---

## 3. Repo structure
Recommendation: **single package at repo root, npm only**, no turborepo/nx. Solo maintainer, one published artifact; workspaces add friction (hoisting, per-package tsconfig, release config). Put the docs/playground inside `.storybook/` and `docs/` of the same package (private, not in `files`).

Split triggers (adopt npm workspaces when ANY is true; pnpm only if install time/disk or strict deps matter; turbo/nx only when CI > ~10 min or >4 packages):
1. Docs site needs its own framework (Next/Astro) with deps that pollute library devDependencies -> `apps/docs`.
2. A second published artifact appears: `@cinema/themes` (community themes with independent release cadence), `@cinema/charts` (heavy dep on a chart lib), `@cinema/tokens` (consumed by non-React). Rule: separate package if it has a different dependency set or a different release cadence.
3. A consumer fixture app needs a lockfile of its own (put in `fixtures/`, not a workspace until it conflicts).
Opinion: pnpm is nicer but adds a second tool; npm 10 workspaces are adequate at <=4 packages.

### Proposed layout (v0)
```
cinema/
  src/
    index.ts                 # public barrel
    tokens/                  # source of truth (tokens.ts or *.tokens.json)
    theme/                   # CinemaProvider, theme types, no-flash script
    components/
      button/{button.tsx,button.css,button.test.tsx,button.stories.tsx,index.ts}
    hooks/                   # useControllableState, etc.
    internal/                # Slot, polymorphic types, ids
    styles/{layers.css,base.css}
  themes/                    # one CSS file per theme (generated + hand overrides)
  scripts/build-tokens.ts    # tokens -> dist/tokens.css, themes/*.css, tokens.d.ts
  tests/{ssr,contrast,consumer}/
  fixtures/{vite-app,next-app}/   # consumer smoke tests (own package.json)
  .storybook/
  .changeset/
  .github/workflows/{ci.yml,release.yml}
  tsdown.config.ts  tsconfig.json  vitest.config.ts  playwright.config.ts
  .size-limit.json  package.json
```
Later: move `src` -> `packages/cinema`, add `apps/docs`, `packages/themes`.

---

## 4. React, TypeScript, browser policy
- **React**: peer `^18.2.0 || ^19.0.0`. Facts: React 19 stable (Dec 2024); `ref` as a prop (no forwardRef needed in 19) but 18 still needs `forwardRef`. To support both, keep `forwardRef` internally (works in 19, deprecated-but-functional) [VERIFY deprecation timeline], avoid `use()`, `useActionState`, `useId` is fine (18+). Drop 18 when it is EOL-ish and downloads share is small; trigger: 18 < 10% of consumer issues/downloads or a feature requires 19. CI matrix: React 18 and 19 on unit tests + fixtures.
- **TypeScript**: `strict`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`, `moduleResolution: "bundler"`, `module: "ESNext"`, `target: "ES2022"`, `jsx: "react-jsx"`, `isolatedDeclarations` if tooling supports, `skipLibCheck` false for library check. Support consumers on TS >=5.0 (test via attw/tsc against fixture) [opinion].
- **Browser policy**: "Baseline Widely available" (30 months) as the floor; allow Baseline Newly for progressive enhancements with fallbacks. Concretely: evergreen Chrome/Edge/Firefox/Safari last ~2 years (browserslist `baseline widely available` query exists via web-features [VERIFY]). OKLCH: provide hex/sRGB fallback only if you must support Safari <15.4 (opinion: do not). Publish the policy in README; CSS features gated with `@supports` where Newly.
- **Node**: dev on 22 LTS; CI also 24.

---

## 5. Docs / playground
Criteria: live theme switching, a11y checks, MDX docs, low maintenance.
- **Storybook (9/10)**: component workshop; globals/toolbar for theme switching (`globalTypes` + decorator setting `data-theme`); `@storybook/addon-a11y` (axe) and Vitest addon (stories as tests, browser mode) built in since v9 [VERIFY]; static build deployable to GitHub Pages. Cost: heavy dependency footprint, major upgrades every ~year. Best fit for a solo dev who wants stories = tests = visual baselines.
- **Ladle**: lighter, Vite-based, story-compatible; fewer addons (a11y, theming by hand); maintenance by one team [VERIFY activity]. Runner-up for minimalism.
- **Astro Starlight / Fumadocs / Docusaurus / Next**: better prose docs & SEO; need live example embedding and theme switcher built by hand; Fumadocs is Next-App-Router native (good for proving RSC), Starlight is the lightest content site. Opinion: add one of them (Starlight or Fumadocs) later as `apps/docs` when prose docs and a public theme gallery matter.
- **Recommendation**: Phase 1 Storybook only (theme toolbar + a "Gallery" story that renders every component across every theme side by side; this doubles as the visual-regression target). Phase 2 (trigger: first public release) a static site for gallery/marketing with theme live-switching (plain Vite page or Starlight with React islands).

---

## 6. Testing
| Layer | Tool | Notes |
|---|---|---|
| Unit/behavior | Vitest + @testing-library/react + user-event, jsdom (or happy-dom) | Fast; cannot test layout, CSS vars computed values, focus visuals |
| Real-browser | Vitest browser mode (Playwright provider) | For focus, popovers, CSS custom property resolution, `forced-colors`; stable in Vitest 3+, [VERIFY] |
| A11y | axe-core via `vitest-axe` (jest-axe fork) in unit; `addon-a11y` in Storybook; manual keyboard/SR checklist | Axe finds ~30-50% of issues; do not claim compliance from it |
| Visual regression | Playwright `toHaveScreenshot` against Storybook/gallery, Linux-only baselines in CI (Docker/Actions) | Free, in-repo; Chromatic = hosted option (free tier limits [VERIFY]); Lost Pixel = OSS alt |
| Size | size-limit with esbuild plugin; budgets per entry + CSS | Fail PR on regress |
| API surface | api-extractor report file or `tsc --declaration` + snapshot of exports (`export * as` keys) | Opinion: a simple exports-list snapshot test beats api-extractor config at this stage |
| SSR | `react-dom/server` renderToString + hydrate test (check no hydration warnings), `renderToPipeableStream` smoke | Plus assert no `window` access at import (import under node env) |
| Package consumer | `fixtures/vite-app`, `fixtures/next-app` (App Router) built against `npm pack` tarball in CI | Catches exports map, `'use client'`, CSS import problems |
| Contrast contract | Script computing APCA/WCAG ratios for declared fg/bg token pairs in every theme (parse built CSS or token source via `culori`) | Fails build if below AA (4.5:1 text, 3:1 UI); runs in unit CI, no browser needed |
| Package lint | publint, attw | In CI on `npm pack` output |

Opinion: first PR sets up Vitest+RTL+axe only; add Playwright visual and fixtures when >=5 components exist.

---

## 7. Release
- **Semver pre-1.0**: 0.x where minor = breaking, patch = fix/feature; publish `0.x` under `latest` only after beta; document it. Use dist-tags `alpha`/`beta`/`next`.
- **Tool**: **Changesets** (recommended): explicit per-PR intent files, reviewable, works single or multi-package, GitHub Action opens "Version Packages" PR; fits agent-assisted small PRs (agent adds a changeset file). release-please (conventional commits -> release PR) is the runner-up (no extra files, but depends on commit discipline). semantic-release auto-publishes on merge; less control, more fragile with pre-1.0 and manual gates. Opinion: Changesets.
- **Publishing**: GitHub Actions, trusted publishing (OIDC), `--provenance`, protected `release` environment with manual approval. Never store NPM_TOKEN once trusted publishing is configured.
- **Deprecation policy** (proposed): deprecated API stays >= 2 minor releases (pre-1.0) / 1 major (post-1.0), flagged by JSDoc `@deprecated` + dev-only console warning + changelog entry; codemod when feasible.
- **Graduation criteria (proposed, measurable)**
  - alpha (`0.0.x-alpha`): API unstable; CI green; >=3 components; tokens build works. 
  - beta (`0.x.0-beta`): >=10 components; 100% of components pass axe in all themes with 0 serious/critical violations; keyboard-test per interactive component; contrast contract passing in all shipped themes; size budgets set; publint/attw clean; consumer fixtures (Vite+Next) green on React 18 and 19; API-export snapshot in place; docs for every public prop.
  - 0.x stable (`latest`): beta for >=4 weeks with no breaking change in last 3 releases; >=2 external consumers/real app dogfooded (e.g. own demo apps); open P0/P1 bugs = 0.
  - 1.0: 3 consecutive minor releases without breaking changes; API review complete; manual screen-reader pass (VoiceOver+NVDA) on all interactive components documented; migration/deprecation policy published.

---

## 8. Theme architecture
- **Mechanism**: tokens as CSS vars at `:root`; themes override under `[data-theme="x"]` (also `.cin-theme-x` alias not needed). Nested scopes work for free: wrap a subtree with `<CinemaProvider theme="x">` rendering `<div data-theme="x" style="display: contents">` or applying to an existing element via `asChild`. Fact: `display: contents` has had a11y bugs historically on semantic elements but is fine on a plain div [VERIFY]. Alternative: provider just sets attribute on `document.documentElement` (global theme) and offers a scoped variant.
- **Two-tier tokens**: primitives (`--cin-color-amber-500`, OKLCH) -> semantic (`--cin-surface`, `--cin-text`, `--cin-accent`) -> component tokens (`--cin-button-bg: var(--cin-accent)`). Themes override semantic tier only. Components never reference primitives.
- **OKLCH**: author in `oklch()`; derive states with relative color syntax or `color-mix(in oklch, ...)`; use `light-dark()` + `color-scheme` for light/dark pairs; provide `@media (prefers-contrast: more)` and `forced-colors` handling. Gamut: P3 values with sRGB fallback via `@supports` only if wanted.
- **Source of truth**: Opinion: start with **TS** (typed, trivial, agents edit easily): `tokens.ts` -> build script -> `tokens.css`, `themes/*.css`, `tokens.d.ts` (union types of token names). Adopt **DTCG JSON** (2025.10 stable spec [VERIFY]) when external tools (Figma tokens, other languages) must consume; then use **Style Dictionary v4/5** (supports DTCG, custom formats) instead of a hand script. Trigger: second consumer of tokens outside TS, or >300 tokens. A custom ~100-line script is simpler until then.
- **No-flash / no-JS / SSR**:
  - CSS-only default: `:root` has default theme; `@media (prefers-color-scheme: dark)` swaps for the "auto" theme, so no JS is needed for system preference.
  - For persisted user choice: provide `getThemeInitScript()` (tiny inline blocking script placed in `<head>`) that reads localStorage/cookie and sets `data-theme` before paint (next-themes pattern). Better for SSR: store choice in a **cookie** and let the server render `data-theme` on `<html>` (App Router: `cookies()` in layout) giving zero flash and no inline script; document both.
  - Provider is a client component only for runtime switching (context + `setTheme`); a server-only `<ThemeScope theme>` (no JS) handles static scopes. Keep provider thin; components must NOT require the provider to render (they only read CSS vars).
  - Avoid hydration mismatch: never render theme-dependent text from client state on first render; use `suppressHydrationWarning` on `<html>` only.
- **External library consumption**: publish `tokens.css` (vars) and `tokens` TS export (names/values), and a documented list of semantic variable names as public API (semver-covered). Third parties (charts, editors) read `var(--cin-*)`; in canvas/JS contexts, `getComputedStyle(el).getPropertyValue('--cin-...')` helper `useToken()`. Registered properties (`@property`) can be added for animatable colors; Baseline 2024 [VERIFY].
- **Public vs private variables**: only `--cin-*` semantic tier documented; component tokens internal-ish but overridable.

---

## 9. Component architecture conventions
- **Behavior primitives**: do not hand-roll hard a11y widgets (Dialog, Popover, Select, Combobox, Menu). Dependency decision for the maintainer (opinion): wrap an unstyled headless library (Base UI or React Aria Components; Radix is in maintenance-ish transition [VERIFY]) behind your own API, versus building. Wrapping reduces a11y risk massively; cost: dependency footprint and `'use client'` propagation. Simple components (Button, Badge, Card, Text, Stack) are own-built. Hide the primitive from your public types so you can swap it.
- **Compound components** (`Tabs.Root/List/Trigger/Content`) for multi-part widgets; attach via namespace object, export also as named parts for tree shaking.
- **Polymorphism**: prefer `asChild` (Slot merge of props/refs/handlers; used by Radix/Base UI `render` prop) over generic `as` (type complexity, slower TS). Provide `render` prop or `asChild`, not both. Keep an internal `Slot` (small, ~60 lines) or use the primitive's.
- **State via data-attributes**: `data-state="open|closed"`, `data-disabled`, `data-invalid`, `data-orientation`, `data-variant`, `data-size`; CSS targets attributes, not class toggles. Gives consumers stable styling hooks and keeps CSS free of JS class logic.
- **Passthrough**: every component spreads `...rest` onto the root, merges `className` (do not clobber), merges `style`, forwards `ref`, composes event handlers (consumer first, then internal unless `defaultPrevented`). Keep `ComponentPropsWithoutRef<'button'>` extensions.
- **Controlled/uncontrolled**: single `useControllableState({value, defaultValue, onChange})` hook; dev warning when switching modes; naming `value/defaultValue/onValueChange`, `open/defaultOpen/onOpenChange`.
- **Forms**: render real native inputs (`<input>`, `<select>`) where possible; support `name`, `form`, `required`, `disabled`, `aria-invalid`, `aria-describedby`; hidden input for custom controls so `FormData` and server actions work; integrate with `<Field>` for label/description/error ids via `useId`; support React Hook Form via `ref` + `onChange` events (do not require custom adapters).
- **Props API rules**: no boolean-prop explosion; variants as string unions; sensible defaults; JSDoc on every prop (feeds Storybook autodocs).
- **SSR rules**: no `window`/`document` at module scope; `useId` not Math.random; `useLayoutEffect` guarded or avoided; portals mount client-side only.

---

## Proposed PR sequence (each <=400 lines)
1. Scaffold: package.json, tsconfig, tsdown config, LICENSE, CI (lint, typecheck, build, publint, attw).
2. Token source + build script + `tokens.css` + one default theme + typed token export + contrast test.
3. Layers/base CSS + Button (first component) + RTL + axe tests.
4. Storybook with theme toolbar + a11y addon.
5. CinemaProvider + no-flash script + SSR tests.
6. Fixtures (Vite + Next) consumer CI; size-limit.
7. Changesets + release workflow with trusted publishing (dry run, alpha tag).
Then component PRs, one per component.

## Risks
1. Unverified versions/claims (network blocked): re-verify [VERIFY] items, especially tsdown stability, trusted-publishing CLI requirement, Storybook major, Vitest browser mode status.
2. tsdown (young): CSS pipeline and `'use client'` preservation may need workarounds; mitigate with fixture tests; fallback Vite library mode.
3. ESM-only excludes legacy CJS/Jest consumers; mitigated by Node `require(esm)`.
4. Supporting React 18+19 with `forwardRef`: deprecation noise later.
5. Bundled single CSS over-delivers; per-component CSS postponed.
6. Headless-dependency choice (Base UI vs React Aria vs own) is the largest long-term maintenance decision; decide in a separate spike (1 PR comparing Dialog and Select).
7. Visual-regression flakiness (fonts, OS); pin Linux CI image, mask animations.
8. Solo bus factor: keep tooling mainstream, avoid custom infra, keep CI under 10 min.
