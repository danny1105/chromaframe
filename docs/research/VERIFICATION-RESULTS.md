# Verification pass results (consolidated)

Labels: VERIFIED = primary source fetched this session (see the V-reports for URLs); INFERRED; PROPOSED; UNKNOWN. Full evidence: `reports/V1-registry-dependency-naming.md`, `reports/V2-headless-evidence.md`, `reports/V3-six-film-themes.md`. Original reports: `reports/A..F`, `reports/B2` (recovered).

## Verified
| Claim | Status | Source (see V-reports) |
|---|---|---|
| @base-ui/react 1.10.0, MIT, 5 deps, published 2026-12-18, ~monthly cadence, peers React 17-19 | VERIFIED | npm registry, base-ui.com releases |
| @base-ui-components/react is deprecated (renamed) | VERIFIED | npm registry |
| react-aria-components 1.23.0, Apache-2.0, 8 direct deps, 2026-12-02, React 16.8-19 | VERIFIED | npm registry |
| Base UI has NO calendar/date picker/date range picker; temporal scaffolding exists; umbrella issue #1709 open; Date Picker/Range "to be decided" | VERIFIED | GitHub issue, package exports |
| RAC ships DateRangePicker (min/max, unavailable dates, granularity, time zones, ISO startName/endName) | VERIFIED | RAC docs |
| Base UI Combobox has no free-form input; Autocomplete does; RAC ComboBox has allowsCustomValue | VERIFIED | docs |
| RAC i18n strong (30+ langs, I18nProvider); Base UI i18n thin (DirectionProvider only, no localized strings) | VERIFIED | docs |
| Portal theming: Base UI `container` prop per Portal; RAC `UNSAFE_PortalProvider` (and `UNSTABLE_portalContainer` deprecated) | VERIFIED | docs/source |
| shadcn/ui: Base UI default for new projects (July 2026 changelog); Radix still supported | VERIFIED | shadcn changelog |
| Radix Primitives repo active (commits 2026-12-23), maintained by WorkOS; no official maintenance statement found | VERIFIED (activity) / UNKNOWN (statement) | GitHub |
| MUI post (2026-01-01) "MUI Update: What we've been working on (and why)": Pigment CSS in alpha and on hold; Base UI is the foundational focus | VERIFIED | mui.com/blog/2026-and-beyond |
| npm trusted publishing needs npm >= 11.5.1 and Node >= 22.14, `id-token: write`, GitHub-hosted runner | VERIFIED | npm docs |
| Storybook 11.1.0 supports React 18/19 and Vite up to 8 (peer ranges) | VERIFIED | registry |
| Vitest browser mode stable since Vitest 4; providers are separate packages | VERIFIED | vitest blog |
| tsdown 0.23.11 pre-1.0; CSS support experimental | VERIFIED | tsdown docs/registry |
| oklch, color-mix, light-dark, @layer, :has, container queries are Baseline widely available | VERIFIED | webstatus / MDN |
| WCAG 2.2: 1.4.3 AA 4.5:1; 1.4.11 AA 3:1; 2.4.11 AA; **2.4.13 Focus Appearance is AAA** | VERIFIED (summarised by fetch model; re-read spec before quoting) | w3.org |
| Computed contrast for proposed palettes passes AA on tested pairs; 8-hue chart sets fail CVD/3:1 | VERIFIED computation of PROPOSED values | V3 script |
| npm names `chromaframe`, `@chromaframe/ui`, `@chromaframe/react`, `chroma-frame`, `chromaframe-ui`, `anamorph-ui`, `cinematica`, `cinematica-ui` returned 404 on the check day | VERIFIED (observation, not reservation) | registry |
| `kino-ui` is taken on npm | VERIFIED | registry |
| github.com/chromaframe and /ChromaFrame returned 404; a Go tool `DHY0627/chromaframe` (HTML->video) exists | VERIFIED | GitHub |

## Corrections to earlier findings
1. Package is `@base-ui/react`, not `@base-ui-components/react`.
2. MUI post title/date: "MUI Update: What we've been working on (and why)", 2026-01-01 (earlier reports misnamed it; also "core Material UI development is paused" was an agent paraphrase, not quoted: the verified claims are Pigment CSS on hold and Base UI as foundational focus).
3. Governance/E-report: WCAG 2.4.13 Focus Appearance is AAA, not AA. AA focus requirements are 2.4.11 plus 1.4.11 (3:1 UI contrast). Our own policy may still choose the 2.4.13 sizing as a design target.
4. Vitest browser: provider packages are separate; Storybook is v11; TypeScript 7.x; Vite 8.x (Rolldown-based); @tanstack/react-table 9.x; react-day-picker 10.x. Report F (no versions) and C/B2 API claims must be re-checked against these majors.
5. Headless UI depends on React Aria and Floating UI packages.
6. Report E's reading of "Kino UI nothing exact found": `kino-ui` exists on npm (ISC, small React library). Kino UI is now a weaker candidate.
7. Base UI 'Combobox' lacks creatable/free-form (VERIFIED); earlier "Base UI has Toast/Field" holds.
8. "Dune Sand" etc. naming advice remains PROPOSED; theme names in V3 supersede E's provisional names for the six films (all unchecked).
9. Report E's seven-theme collection is superseded by the owner's six-film decision.

## Remaining UNKNOWN / blocked
- Trademark clearance for any name (USPTO, WIPO, EUIPO unreachable). **Owner action needed**, see manual-checks list below.
- Domain ownership/WHOIS (DNS failed in sandbox; might be the proxy).
- npm scope `@chromaframe` ownership on npmjs.com (404 on package names only).
- Per-component bundle cost (bundlephobia 403, packagephobia 429; installs not allowed). Resolved only by the spike.
- RAC transitive dependency count; RAC keyboard docs fetch for Select/ComboBox/DateRangePicker; RAC ComboBox virtualization; Base UI Alert Dialog default dismissal; FormData shape for multi-value Select/Combobox.
- Radix official maintenance statement; publish dates for most packages; maintenance of vitest-axe, react-day-picker 10, TanStack Table 9; @property Baseline status; Node 22 EOL date.
- Film palettes for Rush, Midsommar, Grand Budapest (primary sources 403/undecodable); Copyright Office circulars on colour; non-US IP.
- PrimeReact capabilities (C report) and component families 4-7 competitor matrix (only existence verified).

## Manual trademark/domain checks for the owner (names to check: ChromaFrame, then final theme names)
- USPTO: https://tmsearch.uspto.gov/ query `chromaframe` and phonetic variants `chroma frame`, `chromafram*` (classes 9, 42, 41, 35).
- EUIPO: https://euipo.europa.eu/eSearch/ ; WIPO: https://branddb.wipo.int/ ; UKIPO: https://trademarks.ipo.gov.uk/ipo-tmtext
- WHOIS for chromaframe.com/.dev/.io/.org; npmjs.com/org/create to test `@chromaframe` scope availability **without creating it** (the agent must not create accounts or scopes).
- Counsel review before publishing theme names and credits.
