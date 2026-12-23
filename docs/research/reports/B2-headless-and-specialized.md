# Report B2: headless/composable and specialized ecosystems (build vs reuse)

> Recovered verbatim in substance from the subagent hand-back (the original file was a stub).
> Evidence classification (per user's scheme): items marked [V] = VERIFIED by directly fetched page; [K] = model knowledge, i.e. UNVERIFIED (treat as UNKNOWN until re-checked). See `VERIFICATION-RESULTS.md` for later re-checks.

## Evidence limits
- `npm view` blocked (registry.npmjs.org E403 via org allowlist). No verified npm data (versions, sizes, license fields, dates) from this agent.
- Only two pages fetched and verified:
  - https://base-ui.com/react/overview/releases
  - https://github.com/radix-ui/primitives
- Everything marked [K] is training knowledge; sizes/dates approximate.

## Part 1: headless and composable

### Verified facts [V]
- **Base UI** (https://base-ui.com/react/overview/releases):
  - Latest release v1.10.0 (Dec 18, 2026); 1.0 declared stable Dec 11, 2025.
  - Listbox and Password Field marked preview; new Select filtering preview.
  - 39 components: Accordion, Alert Dialog, Autocomplete, Avatar, Button, Checkbox, Checkbox Group, Collapsible, Combobox, Context Menu, Dialog, Drawer, Field, Fieldset, Form, Input, Listbox, Menu, Menubar, Meter, Navigation Menu, Number Field, OTP Field, Password Field, Popover, Preview Card, Progress, Radio Group, Scroll Area, Select, Separator, Slider, Switch, Tabs, Toast, Toggle, Toggle Group, Toolbar, Tooltip.
- **Radix Primitives** (https://github.com/radix-ui/primitives): "Maintained by @workos", copyright WorkOS 2022-present; MIT; ~116 open issues, ~57 open PRs; only collaborators open PRs. Page showed no release dates or unified-package mention.

### Per-library notes [K] unless marked

**shadcn/ui** (https://ui.shadcn.com)
- CLI copies component source into the repo; not an npm library.
- Dependencies: Tailwind, class-variance-authority, clsx, tailwind-merge, Radix; recent versions also offer a Base UI variant; registry system; wires in Sonner, cmdk, react-day-picker, react-hook-form, TanStack Table. MIT.
- Lesson: popular distribution model, but users own/fork code, depends on Tailwind, a11y inherited from primitive layer.

**Radix UI** (https://www.radix-ui.com)
- ~30 primitives (Dialog, Popover, Dropdown/Context Menu, Select, Tabs, Accordion, Tooltip, Toast, Slider, Switch, Checkbox, Radio, Toggle, Navigation Menu, Scroll Area, Hover Card, Avatar, Progress, Toolbar).
- Strong a11y with some known issues (Select, focus handling, pointer events). Unstyled with data-* attrs/CSS vars. SSR fine; client components for RSC.
- Per-component `@radix-ui/react-*` plus unified `radix-ui` package (~2025). Community concern about slowed maintenance since WorkOS; sparse releases through 2025 (unverified). ~1-10 kB gzip per primitive. React 19 supported. MIT.

**Headless UI** (Tailwind Labs, https://headlessui.com)
- ~15 components: Menu, Listbox, Combobox, Dialog, Popover, Disclosure, Tabs, Switch, Radio Group, Checkbox, Input/Field, Select, Transition. Unstyled w/ data-*; React 19; v2 uses Floating UI; MIT; leans Tailwind; no date/slider/toast/tooltip.

**React Aria / React Aria Components** (Adobe, https://react-spectrum.adobe.com/react-aria)
- Layers: hooks (react-aria, react-stately), RAC components, @internationalized/*.
- Widest coverage: Button, ToggleButton, Checkbox, RadioGroup, TextField, NumberField, SearchField, ComboBox, Select, Slider, Switch, Color*, DateField, TimeField, DatePicker, DateRangePicker, Calendar, RangeCalendar, ListBox, GridList, Table, Tree, TagGroup, Tabs, Breadcrumbs, Disclosure, Meter, ProgressBar, Menu, Popover, Modal/Dialog, Tooltip, Toast, Toolbar, Link, Autocomplete, DropZone; built-in drag and drop.
- Strengths: interaction normalization, real-AT testing, ~30+ locales with RTL. Styling via render props/data-*; Tailwind and CSS-modules recipes. SSR ok; RSC with "use client". React 19. Apache-2.0. Monthly-ish cadence.
- Bundle heavier (~10-40 kB gzip per component; Calendar/Table heaviest). Limits: opinionated DOM/state model; deep restructuring means dropping to hooks.

**Base UI** (MUI, https://base-ui.com) [V status/coverage above]
- Authors include former Radix and Floating UI authors; Floating UI built in; unstyled with data-* and `render` prop.
- Gaps vs React Aria: no date/calendar, Table, Tree, ColorPicker, drag-and-drop, i18n layer. Gap vs Radix: has Toast and Field/Form. MIT [K]. Smaller per-component bundle [K].

## Part 2: specialized ecosystems [K]

| Package | Role | License | Size (approx) | Health | Recommendation |
|---|---|---|---|---|---|
| TanStack Table | Headless table logic | MIT | ~15 kB | Very active | Peer integration; style a Table, don't reimplement engine |
| TanStack Virtual | Virtualization | MIT | ~4 kB | Active | Optional dependency / interop doc |
| AG Grid | Full grid | Community MIT, Enterprise commercial | ~250 kB+ | Very active vendor | Interop only; theme adapter; Enterprise features paid |
| React Hook Form | Forms | MIT | ~9 kB | Very active | Adapter; fields forward refs, Controller-compatible |
| Formik | Forms | MIT | ~13 kB | Largely dormant | Interop doc only |
| TanStack Form | Typed forms | MIT | small | Active, newer | Interop doc |
| Zod / Valibot | Validation | MIT | ~13 kB / ~1 kB | Active | Not our dependency; resolvers / Standard Schema |
| date-fns | Date utils | MIT | tree-shakeable | Active | Interop |
| Temporal polyfill | Future standard | n/a | ~20 kB | In flux | Don't depend; revisit |
| @internationalized/date | Date objects (React Aria) | Apache-2.0 | ~10 kB | Active | Needed only if adopting RA date components |
| react-day-picker | Calendar | MIT | ~10 kB | Active (used by shadcn) | Delegate/adapter option |
| Recharts | React SVG charts | MIT | ~90 kB | Active | Theme adapter via CSS vars; weak a11y by default |
| visx | Primitives | MIT | modular | Slow | Optional |
| Nivo | Charts | MIT | heavier | Active | Interop; theming props |
| ECharts | Charts | Apache-2.0 | ~300 kB+ | Very active | Interop; aria option with decal patterns |
| Chart.js | Canvas charts | MIT | ~70 kB | Active | Interop; canvas needs fallback table |
| uPlot | Time series | MIT | ~45 kB | Maintained | Documented interop |
| Observable Plot | Exploratory | ISC | moderate | Active | Interop |
| cmdk | Command palette | MIT | ~5 kB | Slowed, stable | Optional dep or documented pattern |
| kbar | Command palette | MIT | ~15 kB | Low activity | Exclude |
| Sonner | Toasts | MIT | ~5 kB | Active | Interop |
| react-hot-toast | Toasts | MIT | ~5 kB | Low activity | Interop only |
| Floating UI | Positioning | MIT | ~10 kB | Active | Via primitive layer |
| react-resizable-panels | Splitters | MIT | ~8 kB | Active | Optional dep/adapter |
| react-dropzone | File selection | MIT | ~10 kB | Moderate | Interop; native input + styled dropzone covers most |
| Tiptap / Lexical | Rich text | MIT (Tiptap Pro paid) | large / ~25 kB | Active | Theming docs only |

Opinion: charts are the weakest a11y area; no mainstream chart library is accessible by default.

## Build-vs-reuse recommendation (PROPOSED by agent)

| Family | Recommendation |
|---|---|
| Buttons, badges, cards, typography, skeletons, avatars, separators | Implement directly |
| Text inputs, textarea, checkbox, radio, switch, labels, field error plumbing | Implement directly with careful testing (native elements; match RHF ref/name) |
| Dialog, popover, tooltip, menu, select, combobox, tabs, accordion, slider, toast | Build on a primitive (Base UI or RAC); pick one, don't mix with Radix |
| Date picker, calendar, date/time fields, color picker, tree, table w/ selection, DnD | Delegate to RAC or exclude from v1; Base UI has no equivalent; fallback styled react-day-picker adapter |
| Data table | Styled adapter around TanStack Table (+Virtual) |
| Data grid | Exclude; AG Grid theme adapter |
| Forms | Interop with RHF and Standard Schema |
| Charts | Styled adapter (theme tokens for Recharts/ECharts); state a11y limits |
| Command palette | Build on primitive or delegate to cmdk |
| Toasts | Base UI Toast or RAC Toast; document Sonner interop |
| Resizable panels, file upload, rich text | Interop docs or thin wrapper |
| Positioning | Delegate (Floating UI via primitive layer) |

## Independent value retained (PROPOSED)
- Film-inspired themes: tokens, typography, motion, component-level variants.
- Consistent API surface across primitives.
- Theme-specific a11y defaults (contrast, reduced motion); contrast testing as differentiator.
- Chart/table theming and form integrations.
- Reduced abandonment risk: depend on one primitive layer behind our own wrappers.

## Biggest uncertainties (as listed by agent)
1. Radix maintenance status / 2025-26 announcements.
2. Exact current versions and gzip sizes.
3. React Aria vs Base UI (date and i18n needs decide).
4. Whether shadcn's Base UI variant is now default.
5. Recent licensing changes at AG Grid, Tiptap, others.
