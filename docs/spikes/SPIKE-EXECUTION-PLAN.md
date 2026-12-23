# E01-S02 headless spike: execution plan. APPROVED SUBJECT TO PREREQUISITES; NOT YET EXECUTED

Evaluation criteria and the weighted decision matrix are those in `SPIKE-PLAN-headless.md` and are fixed. This file adds the exact execution details the owner asked to see before running. Prerequisites (all unmet today): ADR 0001 Accepted; this plan approved; install permission and network access granted or installs run manually by the owner. No runtime-swappable abstraction is built; the two implementations are separate, minimal, and thrown away.

## 1. Disposable working directory
`<spike-workspace>/chromaframe-headless/` (outside the repo; not a git repository). Layout:
```
shared/src/                   one set of test specs and tokens; implementations differ per library
shared/tokens.css             throwaway tokens: two themes, scoped by [data-cin-theme]
lane-19/ package.json, base-ui/, rac/       React 19.3.1 lane
lane-18/ package.json, base-ui/, rac/       React 18.3.1 lane (same sources via copy script)
scripts/ measure-bundle.mjs, run-all.sh     measurement helpers (no dependencies)
results/                      JSON/text outputs
```

## 2. Exact dependencies (VERIFIED versions from the registry unless noted)
| Package | Version | License | Used for |
|---|---|---|---|
| react, react-dom | 19.3.1 | MIT | lane 19 |
| react, react-dom | 18.3.1 (VERIFIED on the registry; also the version a real consumer application runs) | MIT | lane 18 |
| @types/react, @types/react-dom | 19.3.4, 19.3.0 (lane 19); 18.3.33, 18.3.1 (lane 18); all VERIFIED on the registry | MIT | types |
| next | 16.5.3 (VERIFIED; Node >=20.9; React `^18.2 \|\| ^19`); used only by the Next.js consumer fixture of the build-tool evaluation | MIT | consumer fixture |
| @base-ui/react | 1.10.0 | MIT | candidate 1 |
| react-aria-components | 1.23.0 | Apache-2.0 | candidate 2 (carries `react-aria`, `react-stately`, `@internationalized/date`) |
| react-day-picker | 10.0.3 (with date-fns ^4.1 as its dependency) | MIT | the date path to evaluate for Base UI |
| typescript | 7.1.2 | Apache-2.0 | typecheck (strict) |
| vite | 8.4.5 | MIT | bundle measurement and harness |
| vitest, @vitest/browser-playwright | 5.1.2 both | MIT | tests |
| @playwright/test | 1.66.1 | Apache-2.0 | browser tests |
| axe-core, vitest-axe | 4.14.1 (MPL-2.0, dev only), 0.1.0 | MPL-2.0/MIT | automated a11y |
| jsdom | 31.3.0 (needs Node ^22.22.2 or ^24.15.0) | MIT | SSR/unit tests |
| @testing-library/react, user-event, dom | 16.3.3, 14.6.15, 10.4.2 | MIT | tests |
| @types/node | 26.6.12 | MIT | types |
Not installed: Storybook, any build tool other than Vite for measurement, size-limit (replaced by a dependency-free gzip script).

## 3. Dependency verification (done at checkpoint 4; VERIFIED against registry version documents)
Every pin above exists on the registry; none has `preinstall`, `install` or `postinstall` scripts (jsdom and rollup define only `prepare`, which does not run for registry installs: INFERRED, and `--ignore-scripts` is used anyway). Engines: vite ^20.19||>=22.12; vitest ^22.12||^24||>=26; jsdom ^22.22.2||^24.15||>=26; @playwright/test >=20; typescript >=16.20. React peers: @base-ui/react 17-19; react-aria-components 16.8-19; react-day-picker >=16.8; @testing-library/react 18-19. Licenses: MIT/Apache-2.0, plus axe-core MPL-2.0 (dev-only, not redistributed). The `@types/react@18.3.33` and `@types/react-dom@18.3.1` pins came from the DefinitelyTyped dist-tag and a CDN listing, then each existence-checked on the registry. Full evidence: `docs/research/reports/V5-dependency-verification.md`.

## 4. Environment prerequisites
Node 24 (approved for this isolated environment only; global default unchanged; no global npm upgrade). >=24.15.0 satisfies jsdom `^24.15.0`, vitest `^24`, rollup `>=22.22`, `@tsdown/css` `^24.11`. Local is 22.14.0 / npm 10.9.2, so run once, in your own terminal:
```
nvm install 24 && nvm use 24 && node -v     # must print >= v24.15.0
```
(Changing the shell's Node version is the owner's action.) npm engine warnings are advisory unless `engine-strict` is set; do not set it.

## 5. Installation commands (run per lane directory; `--ignore-scripts` so no lifecycle scripts execute)
```
mkdir -p <spike-workspace>/chromaframe-headless/lane-19 && cd <spike-workspace>/chromaframe-headless/lane-19
npm init -y
npm install --ignore-scripts --save-exact react@19.3.1 react-dom@19.3.1 @base-ui/react@1.10.0 react-aria-components@1.23.0 react-day-picker@10.0.3
npm install --ignore-scripts --save-exact -D typescript@7.1.2 vite@8.4.5 vitest@5.1.2 @vitest/browser-playwright@5.1.2 @playwright/test@1.66.1 axe-core@4.14.1 vitest-axe@0.1.0 jsdom@31.3.0 @testing-library/react@16.3.3 @testing-library/user-event@14.6.15 @testing-library/dom@10.4.2 @types/react@19.3.4 @types/react-dom@19.3.0 @types/node@26.6.12
npx playwright install chromium firefox webkit     # downloads browser binaries
```
Lane 18 is identical except `react@18.3.1 react-dom@18.3.1 @types/react@18.3.33 @types/react-dom@18.3.1` in place of the React 19 and `@types` pins.

## 6. Network permissions
- `registry.npmjs.org` (packages).
- The Playwright browser download host(s): exact hostnames UNKNOWN until the installer prints them; if a network filter blocks them, its violation message will name them. Browser binaries go to Playwright's default per-user cache.
- No other network. No AI API calls.

## 7. What gets built per library (minimal, representative; separate sources)
Dialog and AlertDialog behavior (nested confirm, focus restore, Esc and outside press, scroll lock); Select (single, grouped, disabled option, native form value, controlled/uncontrolled); Combobox (async via input callback, multiple, groups, empty/loading, 5,000 items with `@tanstack/react-virtual`: **NOT in the dependency list yet; version 3.15.4 VERIFIED; add only if the owner approves virtualization in the spike**); Date Range Picker (RAC native; Base UI path = `react-day-picker@10.0.3` + our own field, effort recorded honestly, or documented as absent); Tooltip (delay, focus, Esc, touch). Throwaway tokens: two themes, portal content must inherit the theme scope.

## 8. Test commands and measurements
```
npx tsc --noEmit                                  # strict typecheck, both lanes
npx vitest run                                    # unit + axe (jsdom) per lane
npx vitest run --browser                          # behavior in real browsers (provider: playwright)
npx playwright test                               # keyboard, focus, portal theming, SSR hydrate
node scripts/measure-bundle.mjs                   # vite build per component entry; min+gzip via zlib; report to results/
npm ls --all --omit=dev | wc -l                   # dependency count per candidate
```
SSR: `react-dom/server` render + `hydrateRoot` in a browser test; assert no hydration warnings. Both lanes (18.3.1 and 19.3.1) run the whole suite. Record each criterion in `results/matrix.json` with evidence links.

## 9. Evaluation criteria
As fixed in `SPIKE-PLAN-headless.md` (weights: a11y/keyboard/focus 25; component coverage vs external deps 15; styling/token/portal fit 15; SSR + React 18/19 10; bundle + dependency footprint 10; TypeScript DX + composition 10; maintenance and governance risk 10; implementation complexity 5) and the five eligibility rules. Weights are not changed after results unless a documented, justified change is approved by the owner.

## 10. Expected generated files
All inside `<spike-workspace>/chromaframe-headless/`: `package.json`, `package-lock.json`, `node_modules/`, `dist/`, `playwright-report/`, `test-results/`, `results/*.json|txt`. Nothing is written to `<repo-root>` or any other repository.

## 11. Cleanup strategy
1. Summarize `results/` into a report and ADR 0002 draft; submit through normal PRs under the 400-line cap (raw data summarized, not pasted).
2. Delete `<spike-workspace>/chromaframe-headless/` only after the owner approves deletion (command given then).
3. Playwright browsers in the default per-user cache are shared; leave them unless the owner asks.
4. Dependencies from the spike are never added to the production `package.json`.

## 12. Stop conditions
Stop and report if: installs or downloads are blocked (give the manual commands, do not bypass); a candidate fails an eligibility rule early; any command would write outside the disposable directory.
