# B1: Comprehensive libraries and design systems (research report, 2026-12-23)

Method note: `npm view` was blocked by the sandbox network allowlist, so versions, licenses and peer deps were read from registry.npmjs.org/<pkg>/latest via WebFetch (VERIFIED). Migration pages for MUI 9, Chakra 3, Mantine 9, antd 6 were fetched (VERIFIED). Items marked (K) are from my background knowledge and were NOT re-verified this session; treat as needing a check before relying on them. Issue counts and release cadence were not fetched; I give qualitative notes only (K).

## Part 1: Libraries

| Library | Latest (npm) | License | React peer | Source |
|---|---|---|---|---|
| Material UI (@mui/material) | 9.6.0 | MIT | 17 / 18 / 19; emotion optional peer; `@mui/material-pigment-css` optional peer | registry.npmjs.org/@mui/material/latest |
| Ant Design (antd) | 6.7.4 | MIT | >=18 | registry.npmjs.org/antd/latest |
| Mantine (@mantine/core) | 9.9.1 | MIT | ^19.2.0 only | registry.npmjs.org/@mantine/core/latest |
| Chakra UI (@chakra-ui/react) | 3.38.0 | MIT | >=18, requires @emotion/react >=11 | registry.npmjs.org/@chakra-ui/react/latest |
| PrimeReact | 11.2.4 | MIT per LICENSE.md (package.json says "SEE LICENSE IN LICENSE.md"; file reads MIT, (c) PrimeTek) | >=19 | npm + raw.githubusercontent.com/primefaces/primereact/master/LICENSE.md |
| React Bootstrap / Bootstrap | 2.10.10 / 5.3.9 | MIT / MIT | >=16.14 | npm registry |

### Per-library detail

**Material UI (v9)**
- Styling/runtime: Emotion by default (runtime CSS-in-JS); `sx` prop and `styled`. Pigment CSS (zero-runtime) is an optional peer, not the default (npm peerDeps). CSS-variables theme mode exists (`cssVariables`) (K).
- Theming: single `createTheme` object (palette, typography, spacing, shape, component `styleOverrides`/`variants`/`defaultProps`); CSS vars + color schemes for dark mode without flicker (K). Whole-app re-theme is easy for color/type/shape; deep restyle means per-component overrides keyed to internal slot class names.
- Size: ~70-80 components (K): inputs, data display, feedback, navigation, layout, surfaces; plus separate MUI X (DataGrid, Date pickers, Charts; some Pro/Premium commercial) (K).
- v9 migration (VERIFIED, mui.com/material-ui/migration/upgrade-to-v9): GridLegacy removed, Grid `size` prop; Stepper/Tabs markup and keyboard changes; `components/componentsProps` replaced by `slots/slotProps`; system props (`mt`) removed from Box/Stack/Typography in favour of `sx`; deprecated class names removed; higher browser floor (Chrome 117, Safari 17); codemods provided. Pattern: a major roughly yearly with real migration cost.
- Documented friction (K): Emotion runtime cost, RSC needs "use client" boundaries and an SSR style-registry setup; large default bundle if barrel imports misused; Material look is hard to move away from.
- a11y (K): generally strong ARIA/keyboard, but various open issues in complex widgets (Autocomplete, Select).

**Ant Design (v6)**
- Styling: v5 used runtime CSS-in-JS (@ant-design/cssinjs); v6 enables CSS variables by default and moves to "semantic DOM" with `classNames`/`styles` per-part props (VERIFIED, ant.design/docs/react/migration-v6). Whether v6 fully dropped runtime style generation was not stated on that page; do not assume.
- Theming: `ConfigProvider` with `theme.token` (seed, map, alias tokens), algorithms (dark, compact), per-component tokens. This 3-tier seed/map/alias token model is a notable reference.
- v6: React >=18 only; IE gone; default size renamed `default` -> `medium`; many props deprecated for removal in v7 (`iconPosition` -> `iconPlacement`, `destroyOnClose` -> `destroyOnHidden`); DOM restructuring can break custom selectors (VERIFIED).
- Size: ~70+ components, strong in enterprise: Table, Form, Tree, Transfer, DatePicker, Upload (K). Large bundle; tree-shaking works with ESM but base weight is high (K).
- Weaknesses (K): a11y historically weaker than headless-based libs; strong visual identity; Chinese-first ecosystem docs for some extras; SSR style extraction needed before v6 vars.

**Mantine (v9)**
- Styling: moved off Emotion in v7 to CSS Modules + CSS variables, zero-runtime, RSC-friendly (K). Mantine 9 requires React 19.2+ for all packages (VERIFIED, mantine.dev/changelog/9-0-0). That is the narrowest React support of any lib here.
- Theming: `MantineProvider` + `createTheme`: colors (10-shade scales), `primaryColor`, radius, spacing, fontSizes, `fontWeights` (new in 9), `defaultRadius` (default changed sm -> md in 9), per-component `defaultProps/classNames/styles/vars`; color scheme via `data-mantine-color-scheme` + `light-dark()` helper (K). Re-theming is among the easiest of the group.
- Size: 100+ components and ~60+ hooks across packages (core, dates, charts, notifications, tiptap, spotlight, schedule new in 9) (K/partly VERIFIED).
- 9.0 changes (VERIFIED): `Collapse in` -> `expanded`, `Text color` -> `c`, Grid `gutter` -> `gap`, `Typography` rename, async form validation, Standard Schema resolver, `@mantine/mcp-server` for AI docs access.
- Friction: React 19.2 floor; postcss-preset-mantine needed for its CSS features (K); frequent majors.
- a11y: good baseline; own implementations rather than a headless layer (K).

**Chakra UI (v3)**
- Still Emotion (`@emotion/react` required) but `@emotion/styled` and framer-motion removed; `sx`/`__css` replaced by `css`; most components now compound (`Dialog.Root`, `Menu.Trigger`); props renamed (`isOpen`->`open`, `isDisabled`->`disabled`) (VERIFIED, chakra-ui.com/docs/get-started/migration).
- Theming: `extendTheme` -> `createSystem(defaultConfig, {...})`; tokens must be `{ value }` objects; `semanticTokens`, recipes and slot recipes (Panda-inspired); `colorScheme` -> `colorPalette`; color mode delegated to `next-themes`; `preflight` toggles reset (VERIFIED).
- "Snippets" model: Provider, Tooltip, color-mode components are generated into your repo with the CLI (`npx @chakra-ui/cli snippet add`), shadcn-style (VERIFIED). Behaviour layer is built on Ark UI/Zag state machines (K; the migration page only says compound pattern was inspired by Radix/Ark).
- Friction: v2 -> v3 is a near rewrite (codemod helps); RSC story improved but still Emotion runtime (K).

**PrimeReact (v11)**
- Requires React >=19 (VERIFIED). Styled mode with themes (Aura, Lara, Material, Bootstrap presets) built on a design-token system with CSS variables, plus an "unstyled/pass-through" mode for Tailwind (K).
- Size: 90-100+ components with strong data-heavy set (DataTable, TreeTable, Scheduler-like, Editor) (K). Licensing: MIT per repo LICENSE.md (VERIFIED); some premium templates and Figma kits are paid (K).
- Friction: historically weaker a11y reputation and sprawling API surface (K); Prime moved focus toward PrimeNG/PrimeVue (K).

**Bootstrap / React Bootstrap**
- Bootstrap 5.3.9 CSS framework; React Bootstrap 2.10.10 wraps it in React components (VERIFIED versions). React >=16.14.
- Styling: Sass + global CSS; runtime-free. Theming: Sass variables/maps plus CSS custom properties; 5.3 added `data-bs-theme` for light/dark (K). Whole-app re-theme means recompiling Sass or overriding vars; coarse tokens.
- ~25-30 components (K): no data grid, date picker, tree. a11y baseline decent (K). Tree-shaking OK (per-component imports). SSR trivial because CSS is static.
- Friction: heavily recognisable look; React Bootstrap lags upstream releases (K); the 2.10.x line for a long time suggests slow major cadence.

### Cross-library takeaways (opinion, grounded in the above)
- Trend: runtime Emotion is being abandoned or demoted (Mantine -> CSS Modules; antd 6 -> CSS vars default; Chakra removed `@emotion/styled`; MUI offers Pigment as optional). RSC and perf are the driver.
- Trend: majors cost users real migration work and every library here shipped a recent one (MUI 9, antd 6, Mantine 9, Chakra 3, PrimeReact 11). Migration friction is a top adoption complaint. A small, stable API surface with codemods and deprecation windows is a differentiator.
- Trend: React floors are rising (Mantine 9 and PrimeReact 11 need 19+). Supporting 18 and 19 is still a wide market.
- Whole-app re-theming difficulty (opinion): Mantine and Chakra 3 and antd (token-based) easy; MUI moderate (theme easy, structure hard); PrimeReact moderate; Bootstrap coarse (variables only). None ships "themes as first-class distributable artifacts with art direction" (film-style moods, motion, texture, shape language) in the box; they ship light/dark and primary color.

## Part 2: Design systems

| System | Code license | Notes on assets/other | Source |
|---|---|---|---|
| Material Design 3 | Docs/guidelines Google; Material Web components Apache-2.0 (K); icons Apache-2.0 (K) | Material Web is in maintenance mode (K) | m3.material.io |
| IBM Carbon | @carbon/react Apache-2.0 (VERIFIED, npm) | IBM Plex is OFL (K); pictograms/icons separate terms (K) | carbondesignsystem.com |
| Atlassian Design System | Atlaskit packages have a proprietary Atlassian license restricting use to Atlassian-related products (K, verify) | Do not reuse | atlassian.design |
| GitHub Primer | @primer/react MIT (VERIFIED, 38.50.0); Octicons MIT, but GitHub logos excluded (K) | | primer.style |
| Adobe Spectrum | react-aria-components Apache-2.0 (VERIFIED 1.23.0); spectrum-design-data (tokens) Apache-2.0 (VERIFIED) | Spectrum visual design/brand assets not necessarily licensed for reuse (K) | spectrum.adobe.com, react-spectrum.adobe.com |
| Shopify Polaris | @shopify/polaris 13.9.5 is DEPRECATED ("no longer maintained", VERIFIED npm); license is MIT-style with restriction to apps that integrate with Shopify or are visually distinct (VERIFIED, Shopify/polaris LICENSE.md in the archive repo) | Not freely reusable; successor is Polaris web components (VERIFIED from deprecation text) | polaris.shopify.com |
| Microsoft Fluent 2 | @fluentui/react-components MIT (VERIFIED, 9.75.3) | Fluent icons MIT (K) but brand/Segoe fonts excluded (K) | fluent2.microsoft.design |

Do not copy code or visual assets from any of these; use them for ideas only.

### Token structure
- Material 3 (K): reference tokens (raw palette `md.ref.palette.*`) -> system tokens (`md.sys.color.primary`, role-based) -> component tokens (`md.comp.button.*`). Roles with on-colors (`primary` / `on-primary` / `*-container`) are the key idea. Dynamic color from a source color via HCT.
- Carbon (K): theme tokens (`$background`, `$layer-01`, `$text-primary`) over 4 themes (white, g10, g90, g100); layering model where each nested layer picks the next layer token; component-level tokens rarer. Spacing and type via fixed scales (2x grid, productive/expressive type).
- Atlassian (K): design tokens named `color.background.brand.bold.hovered`, `elevation.surface.raised`, `space.100`; naming = property.role.emphasis.state. Strongly semantic, with states encoded in the name. Light/dark/spacing/typography themes selectable via data attributes.
- Primer (K): base (primitive) -> functional (`bgColor-default`, `fgColor-muted`, `borderColor-emphasis`) -> component/pattern tokens; light, dark, dimmed, high contrast variants, colorblind themes; published as DTCG-leaning JSON via Style Dictionary.
- Spectrum (K/partly VERIFIED): global tokens -> alias tokens -> component tokens, in published JSON (spectrum-design-data repo, Apache-2.0, VERIFIED to exist). Color "scales" (light/dark/darkest historically), platform scales (desktop/mobile sizing).
- Polaris (K): tokens `--p-color-bg-surface`, `--p-space-400`, `--p-border-radius-200`; semantic color roles grouped as bg/text/border/icon; deprecation noted above.
- Fluent 2 (K): global (palette, neutrals, brand ramps) -> alias (`colorNeutralBackground1`, `colorBrandForeground1`) tokens; component styles use alias only; themes = 16-step brand ramp -> full theme generated (`createLightTheme(brand)`); `FluentProvider` applies CSS vars via Griffel (atomic CSS-in-JS compiled at build).

### Documentation conventions (K, consistent across systems)
- Standard page skeleton: Overview/Usage (when to use / when not to use), Anatomy (numbered parts), Variants, Sizes, States (default, hover, focus, active, disabled, loading, error, read-only), Content guidelines (writing/labels), Accessibility (keyboard, focus order, ARIA roles, contrast, screen-reader behaviour), Related components, Design vs code API.
- Carbon and Spectrum are the most explicit about a dedicated Accessibility tab (keyboard interaction table: key -> behaviour). React Aria documents ARIA pattern + "interactions" + "testing" per component.
- Atlassian pairs each component with "Examples", "Code", and "Accessibility" sections and token usage guidance. Primer adds an explicit "Status" (alpha/beta/stable) per component, plus a11y findings per component.

### Contract patterns worth borrowing (ideas only)
- Slots/parts API with stable names (Material slots/slotProps, antd `classNames`/`styles` per semantic part, Mantine Styles API) so theming never relies on DOM structure.
- Headless behaviour layer separated from styling (React Aria hooks/RAC, Radix, Ark/Zag). Fluent and Spectrum both keep behaviour hooks separate from visuals.
- `data-*` state attributes for styling (react-aria-components exposes `data-pressed`, `data-focus-visible`, `data-selected`) rather than class toggles.
- Tokens consumed only at the alias/semantic tier by components (Fluent, Atlassian).
- Layering token for nested surfaces (Carbon).
- Explicit component maturity status (Primer) and deprecation lifecycles (antd v6 deprecate-then-remove in next major).
- Controlled/uncontrolled pairs (`value`/`defaultValue`), `onXChange` naming, polymorphic `as`/`asChild` (Chakra 3 chose compound + `asChild`).

### Cross-system patterns to adopt (opinion)
1. Three-tier tokens: primitive -> semantic role (with on-color pairs) -> optional component tokens. Component code references only semantic or component tokens.
2. Token naming grammar documented and lintable (Atlassian style: category.property.role.emphasis.state).
3. One theme = one JSON/CSS-vars bundle plus a schema; light/dark/high-contrast modes inside each theme.
4. Per-component doc template: Overview, Anatomy, Variants, States matrix, Keyboard table, ARIA/semantics, Content guidance, Theming hooks (tokens + slots), Do/Don't, Status.
5. Automated a11y gates in CI (axe, keyboard tests) and a published conformance statement per component.
6. Deprecation policy and codemods; changelog with migration notes.

## Implications for our library
- Zero/low-runtime styling: use CSS variables + CSS Modules or static CSS; avoid runtime CSS-in-JS. The market is moving this way and RSC compatibility becomes a selling point.
- Make "themes" the product: ship a theme as a typed token bundle (primitive + semantic + optional component overrides) with a schema, so film-inspired themes are drop-in packages and third-party themes are easy to publish.
- Go beyond color: no incumbent treats typography personality, shape/radius language, elevation/texture, motion curves and sound-free "mood" as first-class theme dimensions. Define these as tokens (including motion duration/easing and reduced-motion variants).
- Semantic roles with on-color pairs (Material/Primer/Fluent pattern) and automated contrast checking at theme build time; fail the build if a theme violates WCAG AA, including for high-contrast and forced-colors modes.
- Behaviour on top of a proven headless layer (React Aria Components is Apache-2.0, 1.23.0; others exist) rather than hand-rolling focus, ARIA and keyboard for complex widgets; this is where large libs have a11y bugs. Evaluate license, bundle and how much it constrains design.
- Deliberately controlled scope: target roughly 30-45 components, favouring core inputs, overlays, navigation, feedback; skip data grid, charts, rich-text, scheduler (where every incumbent is huge). Say explicitly what is out of scope.
- Stable, tiny API surface: slots/parts naming, `data-*` state attributes, controlled/uncontrolled convention, and a published deprecation policy; incumbents' recurring majors (MUI 9, antd 6, Mantine 9, Chakra 3) are a pain point to exploit.
- Support React 18 and 19 (Mantine 9 and PrimeReact 11 require 19; antd 6/Chakra 3 >=18). Ship ESM with `sideEffects` correct, per-component entry points, and publish size budgets in CI.
- Documentation template per component (anatomy, states matrix, keyboard table, ARIA notes, theming hooks, status) generated from one source so docs cannot drift; include per-component a11y test results and a live theme switcher across all themes.
- SSR/RSC clarity: declare which components are server-safe; avoid FOUC in theme/dark-mode switching using attribute-based themes set before paint.
- AI/tooling angle: Mantine 9 ships an MCP server for docs; a machine-readable component/token manifest (and optionally MCP) is cheap differentiation. Consider shadcn/Chakra-style copy-in "recipes" as an optional layer, but keep the core package installable.
- Licensing hygiene: MIT or Apache-2.0 for code; take care that film-themed visuals do not use trademarked names, logos, fonts or stills; derive inspired palettes and original assets, and document it. Avoid copying from systems whose licenses restrict reuse (Polaris, Atlassian).

## Unverified items to check before decisions
Release cadence and open-issue counts for each repo; Atlassian license text; Material Web maintenance status; Mantine's exact styling internals; whether antd 6 still generates any runtime styles; MUI cssVariables default status in v9.
