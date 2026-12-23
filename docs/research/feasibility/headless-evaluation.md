# Headless library evaluation (E01-S10b evidence summary)

Supports `docs/adr/0002-headless-foundation.md`. Plan and weights: `docs/spikes/SPIKE-PLAN-headless.md`, `docs/spikes/SPIKE-EXECUTION-PLAN.md`. Labels: MEASURED, DOCUMENTED, JUDGMENT, UNKNOWN. Measurements come from a disposable isolated workspace (one macOS machine); it is not part of this repository.

## Candidates and fixtures
`@base-ui/react` 1.10.0 and `react-aria-components` 1.23.0 (which depends on exactly `react-aria` 3.54.0). Fixtures: Dialog, Select, Combobox, Tooltip, date range (Base UI composed with `react-day-picker` 10.0.3, `date-fns`, `@date-fns/tz`). Lanes: React 19.3.1 and React 18.3.1. Browsers (Playwright): Chromium 161, Firefox 162.0.1, WebKit 27.2 (not Safari). Tools: Vitest 5.1.2, `axe-core` 4.14.1, Vite 8.4.5, TypeScript 7.1.2. Fixtures are minimal and unstyled, with no feature props.

## Test results (MEASURED)
98 tests per run. Chromium 98/98 and Firefox 98/98 in both lanes; WebKit 97/98 in both lanes, the single failure being the Base UI focus-guard axe rule (see `accessibility-findings.md`). A second run of 69 tests (hydration diffs, RTL, select keys, overlay layers) passed in all three browsers on React 19. Axe is automated and finds only a subset of accessibility problems.

## Bundle method and extra results (MEASURED)
Vite library mode, ES, target es2022, `NODE_ENV=production`, no source maps, no CSS. React, React DOM and the JSX runtimes external; everything else bundled and counted. gzip is zlib level 9, brotli quality 11, both of the minified output; raw is unminified. The per-component table is in ADR 0002. Further results: unminified all-five bundle 793,667 B (Base UI) vs 856,176 B (RAC); barrel and subpath imports give identical output (tree-shaking effective; Base UI declares no side effects, RAC only CSS); all-five is about 47-49% of the sum of the singles (shared code deduplicated). Dependency footprint (production closure excluding React, counted from the installed tree, install bytes exclude nested modules): Base UI 9 packages and 12.5 MB (12 packages and 24.2 MB with calendar dependencies), MIT; RAC 13 packages and 30.5 MB, Apache-2.0, MIT and 0BSD. Limits: one build tool; real components will be larger; sizes are not performance claims.

## SSR and hydration (MEASURED)
`renderToString` in Node: all ten fixture components render deterministically with no errors or warnings in both lanes. `hydrateRoot` over server HTML: no recoverable errors and no console errors in any browser, except a Base UI development warning caused by our fixture (`Combobox.Label` used with `Combobox.Input`). `innerHTML` differs after hydration for Base UI Select and RAC Select, Combobox and DateRange, identically in all browsers:
- Base UI Select: `aria-labelledby` added to the trigger after mount (the server HTML already had `aria-label`).
- RAC Select, Combobox, DateRange: attributes added or reordered after mount (`aria-haspopup`, `type`, `aria-autocomplete`) and server `aria-describedby` slot references no longer present.

Classification (JUDGMENT): client initialisation of attributes, not hydration mismatches (React reported none). Layout shift: not measured (UNKNOWN). Assistive-technology effect of the transient attributes: UNKNOWN.

## Internationalization and RTL (MEASURED)
Neither library follows DOM `dir` alone. Base UI needs `DirectionProvider`; RAC needs `I18nProvider locale="ar-EG"`. With the provider, popup edge alignment mirrors in both. `react-day-picker`: ArrowRight goes back one day only with its `dir` prop. RAC calendar: with `dir=rtl` and an English locale ArrowRight moves forward; with `ar-EG` it moves back one day and labels use Arabic-Indic digits (the grid element's `dir` stayed `ltr`; visual order not inspected, UNKNOWN).

## Other behaviours (MEASURED)
- Controlled and uncontrolled Dialog, Select and Tooltip: identical in both libraries; switching uncontrolled to controlled logs one console message in each.
- Reduced motion (300 ms opacity transition guarded by the media query): both wait about 300 ms to unmount normally and 0-50 ms with reduced motion.
- Forced colors (Playwright emulation): Chromium and Firefox apply the forced palette equally; WebKit matches the media query but applies no palette (UNKNOWN). Real Windows High Contrast: not tested.
- Base UI Select keeps a hidden popup in the DOM after closing; RAC unmounts it.
- Select keyboard after opening with Enter: Base UI Tab closes the popup and moves on, value unchanged; RAC Tab and Shift+Tab leave the popup open with focus on an option, value unchanged. The ARIA Authoring Practices select-only pattern (DOCUMENTED) selects the focused option, closes and moves on; neither matches exactly and neither is judged better here.
- TypeScript: importing `react-aria` with `skipLibCheck: false` and `lib: ES2022` fails (`Intl.NumberRangeFormatPart` from `@internationalized/number`); `lib: ES2023` or later works. `react-aria-components` alone did not trigger it.

## Weighted matrix
Reproduced in ADR 0002 (Base UI 75.0, RAC 81.7). Scores are judgment applied to the evidence above; maintenance and governance scores are judgment only.
