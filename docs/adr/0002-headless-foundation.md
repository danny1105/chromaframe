# ADR 0002: Headless component foundation (E01-S02)

**Status: DECIDED by the owner (checkpoint 6); this document awaits owner acceptance of the merged documentation.** Evidence labels: MEASURED (run in the isolated spike), DOCUMENTED (vendor documentation or source read), JUDGMENT, UNKNOWN. Sanitized evidence summaries will be introduced by E01-S10b under `docs/research/feasibility/` (to be introduced by E01-S10b; **not yet present in this repository**): `headless-evaluation.md` (matrix, bundle, footprint, SSR, hydration, RTL, select keys), `portal-and-overlay-layers.md` (isolation and root-level layer measurements, `UNSAFE_PortalProvider` facts) and `accessibility-findings.md` (axe results, the WebKit finding, manual-testing instructions). Until E01-S10b is merged, the figures below are recorded here without their supporting files.

## Decision
React Aria Components (`react-aria-components` 1.23.0 evaluated) is the headless foundation for ChromaFrame components. Base UI (`@base-ui/react` 1.10.0) was the evaluated alternative. It is not a parallel implementation and not a runtime fallback. ChromaFrame owns its public component APIs and does not hide useful underlying capabilities without reason. **No runtime-swappable headless abstraction is built.**

## Method
Both libraries were exercised in an isolated spike with the same fixtures: Dialog, Select, Combobox, Tooltip and a date-range picker (Base UI has no date components, so it was composed with `react-day-picker` 10.0.3, `date-fns` and `@date-fns/tz`). Tests ran in Chromium, Firefox and WebKit under React 19.3.1 and React 18.3.1, plus Node SSR. Weights were fixed before execution and are unchanged.

## Weighted decision matrix (0-3 per criterion; weights total 100)
| Criterion (weight) | Base UI | RAC | Basis |
|---|---|---|---|
| Accessibility, keyboard, focus (25) | 2 | 3 | Automated checks and keyboard tests (MEASURED); see Accessibility |
| Component coverage vs external dependencies (15) | 1 | 3 | RAC has a complete date-range picker; Base UI needs three extra packages (DOCUMENTED, MEASURED bundle) |
| Styling, token and portal fit (15) | 3 | 2 | Base UI has a documented `container` prop; RAC needs `UNSAFE_PortalProvider` (see Portal risk) |
| SSR and React 18/19 (10) | 3 | 2 | Both render deterministically with no errors; RAC changes more attributes after hydration |
| Bundle and dependency footprint (10) | 3 | 1 | See below |
| TypeScript DX and composition (10) | 3 | 2 | `react-aria` needs a `lib` of ES2023 or later with `skipLibCheck` off |
| Maintenance and governance risk (10) | 2 | 3 | JUDGMENT only; both release about monthly |
| Implementation complexity (5) | 1 | 3 | Composition of the date range for Base UI (JUDGMENT) |
| **Total** | **75.0** | **81.7** | The 6.7-point margin is not large; coverage and accessibility evidence decided it |

Scores are engineering judgment applied to the measured and documented evidence listed below; they are not themselves measurements.

## Measured evidence
- **Browser compatibility (MEASURED):** 98 tests per lane. Chromium and Firefox 98/98 and WebKit 97/98, identical under React 19 and React 18. The only failure is the Base UI focus-guard axe rule `aria-command-name` in WebKit.
- **SSR and hydration (MEASURED):** all ten components render deterministically on the server with no errors or warnings in both React lanes. No recoverable hydration errors or console errors in any browser (one Base UI development warning came from our fixture). After hydration, attributes change for Base Select and for RAC Select, Combobox and DateRange (for example RAC appears to drop SSR `aria-describedby` slot references; Base adds `aria-labelledby`). Classified as client initialisation, not mismatches. Layout shift was not measured (UNKNOWN).
- **Bundle (MEASURED; Vite 8.4.5 library mode, ES, production, React external; minified / gzip / brotli bytes):**

| Case | Base UI | RAC |
|---|---|---|
| Button | 10,498 / 3,759 / 3,384 | 48,279 / 14,119 / 12,612 |
| Dialog | 86,218 / 25,109 / 22,323 | 110,554 / 30,762 / 26,692 |
| Select | 167,368 / 50,004 / 43,541 | 237,773 / 63,757 / 53,151 |
| Tooltip | 111,733 / 33,222 / 29,127 | 72,543 / 21,307 / 19,071 |
| Combobox | 176,981 / 52,741 / 45,933 | 259,044 / 67,855 / 56,405 |
| Date range (Base incl. calendar dependencies) | 233,703 / 63,869 / 55,311 | 312,538 / 85,243 / 68,474 |
| All five | 362,584 / 99,890 / 84,272 | 490,336 / 128,697 / 100,613 |

  Barrel and subpath imports produced identical output (tree-shaking effective for both). Shared code deduplicates (all five is about 47-49% of the sum of the singles). **RAC is larger in every case except Tooltip; this is an accepted, documented trade-off.** Component-level and application bundle budgets are set from measurements before the first public release (E04-S04), not now.
- **Dependency footprint (MEASURED):** Base UI 9 packages / 12.5 MB (12 packages / 24.2 MB with calendar dependencies), MIT. RAC 13 packages / 30.5 MB, Apache-2.0, MIT and 0BSD.
- **Internationalization (MEASURED + DOCUMENTED):** neither library follows DOM `dir` alone. Base UI needs `DirectionProvider`; RAC needs `I18nProvider` with a locale (RTL popup alignment mirrors with both). RAC's calendar mirrors arrow keys and localizes digits with an Arabic locale; `react-day-picker` mirrors only with its `dir` prop. RAC includes a complete locale-aware date-range picker, whereas Base UI needs separate calendar and date libraries (DOCUMENTED).
- **Controlled/uncontrolled, reduced motion (MEASURED):** identical for both libraries for the tested components.
- **Select keyboard (MEASURED):** after opening, Tab in Base UI closes the popup and moves on without changing the value; in RAC focus stays in the listbox and the popup stays open. The documented ARIA Authoring Practices select-only pattern selects the focused option, closes, and moves on; neither matches it exactly. Neither is judged better here. Assigned to the Select story and E10-S04.

## Accessibility findings (read carefully)
- The accessibility advantage is **based on automated tests and keyboard scripts only**. It is not proof of accessibility compliance, and no conformance claim is made.
- **Base UI WebKit finding: UNRESOLVED, not a confirmed user-facing defect.** Source read: Base UI's focus-guard element is given `role="button"` and loses `aria-hidden` when the platform is an Apple platform in WebKit (a deliberate path for the VoiceOver virtual cursor), which triggers the axe rule on an element with no name. Reproducible and deliberate library behaviour, not an integration error; real user impact is UNKNOWN. A related upstream issue about `aria-hidden-focus` was classified "expected behavior" (DOCUMENTED). Not suppressed and no library internals modified.
- Tooltip semantics differ: RAC exposes `role="tooltip"` with `aria-describedby`; Base UI's popup has neither (its docs describe tooltips as visual-only; DOCUMENTED).
- Manual screen-reader testing: UNKNOWN until performed (E10-S04; disclosed before any public accessibility claim).
- Forced colors: Chromium and Firefox apply the forced palette equally; WebKit emulation matches the media query but applies no palette (UNKNOWN). Real Windows High Contrast: UNKNOWN.

## Portal risk: `UNSAFE_PortalProvider` (DOCUMENTED, JUDGMENT labelled)
RAC themes overlays by directing popups to a chosen container. The supported mechanism found is `UNSAFE_PortalProvider` (exported by `react-aria`, not by `react-aria-components`); the per-component `UNSTABLE_portalContainer` is deprecated in its favour.
- **Facts:** the documentation says the API is `UNSAFE` and some portal locations "may not work with styling, accessibility, or for a variety of other reasons". No stability or semver guarantee, intended audience, or rationale for the prefix was found. Nested providers fall back to the parent; `getContainer: null` clears it. Issues about it were opened and closed in 2025-2026 (undefined container in one release; web-component menus).
- **Measured:** with it, overlays rendered into per-scope containers and into root-level layers in all three browsers.
- **Risk (JUDGMENT):** the API can change in a minor release; a second physical copy of `react-aria` would give a different context, so the provider could silently stop working.
- **Controls (required in the implementing story, E02-S04):** (1) isolate it in one small internal module; never export it; never claim stability; (2) pin `react-aria-components` and `react-aria` exactly and compatibly (RAC 1.23.0 depends on exactly `react-aria` 3.54.0); (3) inspect the dependency tree and detect duplicate physical installations of the relevant packages (version equality via `npm ls` is not sufficient); (4) behavioural regression tests that a provider and the consuming components share the context and that overlays render into their designated layers; (5) re-run those tests on every React Aria upgrade; (6) record migration notes when the API changes.
- React Aria dependencies are introduced in the first approved implementation story that needs them (possibly E02-S04), not in documentation stories.

## Rejected alternative and consequences
Base UI: smaller bundle and footprint, a documented portal `container` prop and simpler styling hooks; not chosen because it lacks date components (extra dependencies and bespoke integration), has weaker tooltip semantics, and scored lower on accessibility evidence; the unresolved WebKit axe finding is a minor factor and not a confirmed defect (JUDGMENT). It remains the evaluated alternative only. Consequences: larger bundles accepted; portal API risk accepted with the controls above; ChromaFrame styling stays plain CSS and tokens on RAC's data attributes.

## Remaining unknowns (assigned)
`UNSAFE_PortalProvider` stability (E02-S04, upgrade policy); manual screen readers, Windows High Contrast, WebKit forced colors (E02-S05, E10-S04, E10-S05); hydration layout shift (E04-S06); Select keyboard differences (Select story, E10-S04); bundle budgets (E04-S04); trademark (E01-S03, E03-S09).
