# D - Application-driven requirements, adoption/abandonment themes, adoptability

Evidence labels: [DOC] official docs/changelog/issue tracker; [SURVEY] survey data (secondary reporting); [BLOG] individual opinion/anecdote; [INF] my own inference from app types (not sourced; treat as hypothesis to validate with user interviews).
Research limits: web search only; I did not read raw State of JS/React datasets, only secondary summaries. No GitHub issue-level mining was possible beyond what search surfaced. No project files were touched.

## Task 1 - Application x capability matrix

All of Task 1 is [INF]: it is a derivation from what each application type must render, not a literature finding. The "external" column is where evidence from sources below (shadcn docs requiring TanStack Table/date-fns, etc.) corroborates the inference.

### 1a. Per-application needs and what forces external deps

(a) Developer tools
- Diagram/canvas editing app: canvas/diagram editor (nodes, edges, drag, zoom/pan), resizable split panes (prompt | canvas | feedback), timer, markdown/rich text answer area, tabs, tooltips, kbd shortcut hints, progress/score. External forcers: diagram engine (React Flow/tldraw/Excalidraw), markdown renderer.
- API testing client: key-value editors (headers/params/env), tabbed requests, code editor (JSON/XML/GraphQL body), JSON/response viewer (collapsible tree, search, copy), split panes (request|response), method badge/select, status chips, history list (virtual), command palette, kbd shortcuts, resizable panels, copy button, tree/sidebar collections, context menus. External forcers: Monaco/CodeMirror, JSON tree viewer, syntax highlighter, virtualization.
- AI prompt manager: prompt editor with variable/placeholder highlighting, versions/diff viewer, tag inputs, search+filter, list/grid toggle, key-value (model params), sliders, side-by-side compare (split), copy button, empty states, streaming/loading output (skeleton, spinner), toast. External forcers: code/prompt editor, diff viewer, markdown renderer.
- Monitoring dashboard: time-series/line/bar/sparkline charts, stat/KPI tiles, status badges/health dots, data table (sort, filter, sticky header, virtualization), date-range + relative-time picker, auto-refresh controls, alert banners, density modes, dark mode, grid layout (draggable widgets optional), log viewer (virtual, monospace, search). External forcers: chart lib, virtualization, grid-layout lib.
- Config manager: key-value editors, env tables with secret masking/reveal, JSON/YAML editor with validation, diff viewer, toggles/switches, tree nav, confirm dialogs for destructive ops, inline editing, dirty-state/unsaved-changes guards, audit-log table. External forcers: code editor, diff, schema-form generators.

(b) SaaS
- User management: data table (sort, paginate, filter, row select, bulk actions), avatar, role badges, invite dialog, multi-select/tag input, action menus, confirm dialogs, form validation, empty states, toasts, skeleton.
- Billing/subscription (UI only): pricing cards, plan comparison table, usage meters/progress, invoice table, status badges, stepper/wizard, card-form layout (payment fields are third-party iframes: out of scope), alerts/banners, date formatting.
- Project management: kanban (drag and drop between columns), list/table views, timeline/gantt (external), task detail drawer, inline editing, assignee picker (combobox w/ avatar), tag/label inputs, date picker, comments feed, filters/saved views, keyboard shortcuts, command palette. External forcers: dnd library, gantt/calendar lib, rich text editor.
- Admin panel: app shell (sidebar, topbar, breadcrumbs), data tables with server-side pagination, CRUD forms, filters, bulk actions, drawers/modals, tabs, stat cards, charts, settings pages, RBAC-based hiding (logic out of scope).

(c) Analytics/financial
- Financial market dashboard: candlestick/line/area charts with brush/zoom, watchlist table (live-updating cells, flash up/down, tabular numerals, right-align), sparkline-in-cell, tickers, sentiment/status badges, number/currency/percent formatters (Intl), date-range presets, comparison selectors, dense layout. External forcers: financial chart lib (TradingView lightweight-charts etc.), virtualized grid.
- Financial reporting: pivot/grouped tables with subtotals, expandable rows/tree table, frozen columns/headers, column visibility/reorder/resize, number formatting + negative styling, export (CSV/PDF), print styles, period selectors, footnotes/tooltips. External forcers: data grid (AG Grid/TanStack), pivot, PDF.
- Data exploration: schema/field tree, drag-fields-to-shelf, query builder (filter groups), editable data grid, column stats mini-charts, SQL editor, result tabs, split panes, virtualized tables with millions of rows, saved views. External forcers: code editor, grid, chart lib, query builder.
- Metrics dashboards: KPI tiles with delta, sparkline, chart containers with legend/tooltip, global filter bar, date-range picker, tabs, grid layout, drilldown drawers, skeleton for async tiles, per-tile error/retry states, density, theme-aware chart palettes.

(d) Productivity
- Task manager: list with checkbox, inline edit, drag reorder, quick-add input, due-date picker, priority/labels (tag input), filters/sort/group, keyboard-driven (j/k, shortcuts, command palette), undo toast, empty states, swipe/context menu.
- Settings: grouped sections, switches, radio/segmented, select, theme/density/language preferences, form validation, save/dirty bar, key-value/API-token list w/ copy and reveal, destructive-zone confirmations, vertical nav.
- Knowledge base: tree nav/sidebar, full-text search with highlighted results + command palette, breadcrumbs, table of contents (scrollspy), markdown/rich content rendering, code blocks with copy, callouts, tabs, tags, backlinks. External forcers: rich text editor (TipTap/Lexical), markdown/MDX, syntax highlighting, search engine.
- Document management: file tree + list/grid views, upload dropzone w/ progress, breadcrumbs, multi-select + bulk actions, context menu, preview pane (split), sort/filter, tags, share dialog, version history, storage meter. External forcers: upload lib, doc previewers, virtualization.

### 1b. Cross-cutting workflows (what each requires from a UI library)
- Auth screens: form layout, text/password (show/hide), OTP/PIN input, checkbox, social buttons slot, inline + form-level errors, centered card layout, loading button state. (Logic out of scope.)
- App layout/nav: shell (sidebar collapsible/resizable, topbar, content, aside), breadcrumbs, tabs, nav menu, drawer for mobile, user menu, command palette, skip-link, responsive collapse.
- Search/filter: search input w/ debounce slot + clear, combobox/autocomplete, filter chips/pills, faceted filter popovers, multi-select, date range, saved views, result highlighting.
- CRUD: table + create/edit drawer/modal, row actions menu, optimistic/pending states, undo toast, confirm-delete dialog, empty state with CTA, bulk select.
- Forms+validation: field wrapper (label, hint, error, required), all input types, async validation states, form-level summary, a11y error association, controlled/uncontrolled, adapter story for react-hook-form/Zod (almost always external; library should interoperate, not replace).
- Confirm dialogs: alert-dialog semantics, destructive variant, type-to-confirm, imperative `confirm()` API, focus return.
- Data display: table, list, card, description list, badge/status, avatar, stat, timeline, tree, code/JSON.
- Sort/paginate: sortable headers (aria-sort), pagination (page, cursor/"load more"), page-size select, virtual scrolling/infinite scroll.
- Loading/error: skeleton, spinner, progress, inline error + retry, error boundary UI, offline banner, partial-failure states.
- Notifications: toast (stack, action, undo, promise toast), banner/alert, badge counts, notification inbox list, live-region announcements.
- User preferences: theme (light/dark/system), density, locale/direction, reduced motion, persisted token sets (storage itself out of scope), font size.
- Responsive: container queries/breakpoint hooks, responsive table (collapse to cards), drawer vs modal switch, touch targets.
- Keyboard-driven: command palette, shortcut registration + `<Kbd>` display, roving tabindex, focus management, type-ahead, shortcut help dialog, visible focus rings.

### 1c. Matrix (M = must-have, N = nice, E = usually external dep, "-" = not needed)
Columns of apps: SD=diagram/canvas, API=API client, PRM=prompt mgr, MON=monitoring, CFG=config, USR=user mgmt, BIL=billing, PM=project mgmt, ADM=admin, STK=stock, FIN=fin reporting, EXP=data explore, MET=metrics, TSK=task mgr, SET=settings, KB=knowledge base, DOC=doc mgmt (17).

| Component/capability | SD | API | PRM | MON | CFG | USR | BIL | PM | ADM | STK | FIN | EXP | MET | TSK | SET | KB | DOC | M count |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Button/IconButton/input/select/checkbox/switch/radio (form primitives) | M | M | M | M | M | M | M | M | M | M | M | M | M | M | M | M | M | 17 |
| Dialog/modal + confirm (alert dialog) | M | M | M | M | M | M | M | M | M | N | M | M | N | M | M | M | M | 14 |
| Toast/notifications | M | M | M | M | M | M | M | M | M | N | N | N | N | M | M | M | M | 13 |
| Tabs | M | M | M | M | M | M | M | M | M | M | M | M | M | N | M | M | N | 14 |
| Tooltip/popover | M | M | M | M | M | M | N | M | M | M | M | M | M | M | N | M | M | 14 |
| Dropdown/context menu | N | M | N | M | N | M | N | M | M | N | N | M | N | M | N | M | M | 9 |
| Form layout + validation states | M | M | M | N | M | M | M | M | M | N | N | N | N | M | M | N | M | 11 |
| Data table (sort/select/sticky) | - | M | M | M | M | M | M | M | M | M | M | M | M | N | N | N | M | 12 |
| Pagination / load-more | - | N | M | M | N | M | M | M | M | N | N | N | N | N | - | M | M | 8 |
| Virtualized list/table | N | E | N | E | N | N | - | N | N | E | E | E | N | N | - | N | E | 0 (E 6) |
| Search input + combobox/autocomplete | N | M | M | M | M | M | N | M | M | M | N | M | M | M | N | M | M | 12 |
| Multi-select / tag input | N | N | M | N | N | M | - | M | M | N | N | M | N | M | - | M | M | 8 |
| Date / date-range picker | - | - | N | M | - | N | M | M | M | M | M | M | M | M | - | N | N | 8 |
| Skeleton/loading states | N | M | M | M | N | M | M | M | M | M | M | M | M | N | N | M | M | 12 |
| Empty states | M | M | M | M | M | M | M | M | M | N | N | M | M | M | N | M | M | 13 |
| Error state / retry / alert banner | M | M | M | M | M | M | M | M | M | M | M | M | M | M | M | M | M | 17 |
| App shell: sidebar/topbar/breadcrumbs | M | M | M | M | M | M | M | M | M | M | M | M | M | M | M | M | M | 17 |
| Command palette | N | M | N | N | N | N | - | M | N | N | - | M | N | M | N | M | N | 5 |
| Kbd shortcut display (`<Kbd>`) + hotkey registry | M | M | N | N | N | N | - | M | N | N | - | M | - | M | N | M | N | 6 |
| Copy button | N | M | M | N | M | N | N | N | N | - | - | M | - | - | M | M | N | 6 |
| Code editor (syntax, lint) | - | E | E | - | E | - | - | - | - | - | - | E | - | - | - | E | - | 0 (E 5) |
| JSON/response viewer (tree, collapse) | - | M | M | N | M | - | - | - | N | - | - | M | - | - | - | - | - | 4 |
| Split panes / resizable panels | M | M | M | N | M | - | - | N | - | N | - | M | - | - | - | M | M | 7 |
| Key-value editor | - | M | M | - | M | - | - | - | - | - | - | N | - | - | M | - | - | 4 |
| Inline editing (cell/text) | N | N | N | - | M | N | - | M | M | - | N | M | - | M | N | N | N | 5 |
| Charts | N | N | N | E | - | N | N | N | E | E | E | E | E | - | - | - | N | 0 (E 6) |
| Stat/KPI tile + sparkline | - | - | - | M | - | N | M | M | M | M | M | M | M | N | - | - | M | 8 |
| Status badge / health dot | M | M | N | M | M | M | M | M | M | M | N | N | M | M | N | N | M | 12 |
| Drawer / sheet | N | N | N | M | M | M | N | M | M | N | N | M | M | M | N | N | M | 9 |
| Tree view / nested nav | N | M | M | N | M | - | - | N | N | - | M | M | - | N | N | M | M | 8 |
| Drag & drop / reorder | N | N | N | N | - | - | - | E | N | - | - | E | - | E | - | N | E | 0 (E 4) |
| Rich text / markdown editor | E | N | E | - | - | - | - | E | - | - | - | - | - | N | - | E | N | 0 (E 4) |
| File upload / dropzone | - | N | - | - | N | N | - | N | N | - | - | N | - | - | - | N | M | 1 |
| Stepper/wizard | - | - | - | - | N | M | M | N | N | - | - | - | - | - | N | - | - | 2 |
| Theme + density switch (light/dark/compact) | M | M | N | M | N | N | N | N | M | M | M | M | M | N | M | N | N | 9 |
| Diff viewer | - | N | E | - | E | - | - | - | - | - | - | - | - | - | - | E | N | 0 (E 3) |
| Pricing/plan card, usage meter | - | - | - | - | - | N | M | - | N | - | - | - | - | - | - | - | N | 1 |
| Kanban/board | - | - | - | - | - | - | - | E | - | - | - | - | - | N | - | - | - | 0 |

M counts are my tally from the table as written (rounding allowed; treat as approximate, not measured).

### 1d. Ranked components by number of app types needing them (M count, then M+N)
1. Form primitives (button, input, select, checkbox, switch, radio) - 17
2. App shell (sidebar/topbar/breadcrumbs) - 17
3. Error state / alert banner - 17
4. Tabs - 14
5. Tooltip/popover - 14
6. Dialog + confirm - 14
7. Toast - 13
8. Empty states - 13
9. Data table - 12; Search/combobox - 12; Skeleton - 12; Status badge - 12
10. Form layout/validation - 11
11. Dropdown/context menu - 9; Drawer - 9; Theme+density - 9
12. Pagination - 8; Multi-select/tag input - 8; Date/range picker - 8; KPI tile+sparkline - 8; Tree/nested nav - 8
13. Split panes/resizable - 7
14. Kbd display - 6; Copy button - 6
15. Command palette - 5; Inline editing - 5
16. JSON viewer - 4; Key-value editor - 4
17. Stepper 2; file upload 1; pricing/meter 1
Dependency-forcers (E): charts (6 apps), virtualization (6), code editor (5), drag/drop (4), rich text (4), diff (3).

### 1e. Capabilities often missed (priority for differentiation)
Strong demand across the developer-tool and data-heavy apps while commonly absent or thin in general libraries [INF]: key-value editor, JSON viewer, split panes/resizable, copy button, `<Kbd>` + hotkey display, inline editing, density modes, empty-state component, skeleton variants matching components, tag input, tree view, command palette, stat/KPI tile, status badge/health dot, tabular-numeral/number-cell typography. Corroboration that gaps drive extra deps: shadcn's own data-table docs require adding @tanstack/react-table and its date picker docs use date-fns/Popover composition [DOC: ui.shadcn.com/docs/components/data-table, /date-picker]; virtualization only appears through community registries [DOC-adjacent/search result, not verified].
Recommended scope boundary: build natively (cheap, high-reuse): everything in ranks 1-16 plus Kbd, copy, key-value, JSON viewer (read-only), split panes, empty state, skeleton. Provide adapters/slots, not implementations, for charts (theme-token palette + chart container/tooltip/legend chrome), code editor (themed wrapper recipe), virtualization, DnD, rich text.

## Task 2 - Why developers adopt, abandon, migrate

### Evidence on the landscape
- State of React 2025 (3,760 respondents): average respondent used 2.3 UI libraries; a significant share used none; most-used libraries sit ~50-57%; highest satisfaction not always the most used [SURVEY, secondary via certificates.dev / strapi summaries of Devographics; I did not read raw data]. shadcn/ui reported rising from ~20% to ~56% usage over two years, with 2024's edition showing ~42% and ~80% positivity [SURVEY, secondary]. MUI described as high usage but polarizing [SURVEY-summary/BLOG]. I could not retrieve State of JS 2025 library-level numbers; those should be pulled from stateofjs.com / state-of-react directly.
- npm weekly downloads (Mar 2026, one comparison): MUI ~6.74M, Ant ~2.43M, shadcn/ui ~1.87M (shadcn is CLI-copied so downloads undercount it) [BLOG/derived metric].
- RedMonk analysis of shadcn/ui "revenge of copypasta" (Apr 2025) frames ownership-of-source as the adoption driver [BLOG/analyst opinion: redmonk.com/kholterhoff/2025/04/22/...].

### Themes with evidence strength
| Theme | Evidence | Strength |
|---|---|---|
| Ownership/customizability (copy source, no override layers) | Thrive Learning migration write-up: layers of MUI overrides to match brand, moved to shadcn; metadesignsolutions case study; RedMonk | Medium: several consistent individual write-ups [BLOG], some vendor-authored |
| Bundle size / runtime styling cost | One anecdote 1.2MB to ~600KB (eastondev); MUI's own post says Pigment CSS was built for performance over Emotion and RSC compat [DOC: mui.com/blog/introducing-pigment-css] | Medium: the vendor itself concedes the problem; quantified numbers are anecdotal |
| CSS-in-JS runtime / RSC support | MUI: Pigment CSS (the zero-runtime/RSC path) is on hold in alpha; MUI says it concentrated on Base UI; core Material UI dev paused [DOC: mui.com/blog/2026-and-beyond]. Chakra v3 keeps Emotion, an unverified diary reports SSR/RSC issues with Ark UI in Next.js [BLOG, weak]. Ant v6 defaults to CSS variables mode, drops IE, React Compiler-enabled bundles [DOC: ant.design/docs/react/migration-v6] | Strong that the problem is real and vendors are responding; weak for specific bug reports (I did not find a canonical GitHub issue) |
| Upgrade pain / major-version churn | Chakra v2 to v3 described as a "nightmare", lacking a full guide, codemod offered later [BLOG + DOC migration page]; Ant needed `@ant-design/v5-patch-for-react-19`, removed in v6 [DOC]; MUI v6 opt-in Pigment story abandoned in effect [DOC]; Radix to Base UI shadcn migration tooling [DOC: ui.shadcn.com changelog 2026-07-base-ui-default; discussion #9562] | Strong: many independent mentions, vendor-documented |
| Dependency/upstream abandonment risk | Radix maintenance concerns (2025) vs. counter-evidence that WorkOS invests in it; Base UI (from the same people) now shadcn default as of July 2026 while Radix "still fully supported" [DOC changelog; BLOG for the concern] | Medium: documented change, severity contested |
| Accessibility | React Aria positions strict, multi-screen-reader tested behavior (NVDA FF/Chrome, VoiceOver iOS, TalkBack) [DOC: react-aria.adobe.com/quality]; Argos migrated Radix to React Aria for non-negotiable a11y [BLOG]; Radix claims NVDA/JAWS/VoiceOver testing [DOC]; a 2026 "audit" says Radix, React Aria, Ark pass axe by default [BLOG-grade, unverifiable methodology; axe pass is not screen-reader proof] | Medium: strong vendor claims, thin independent verification |
| Missing components (data-heavy) | shadcn docs delegate table to TanStack Table, date handling to date-fns [DOC]; commentary says heavy data needs push to MUI/Mantine [BLOG, Mantine-over-shadcn post on hashnode, vendor-neutral but opinion] | Medium |
| Lock-in / migration cost | "Rewrite of the visual layer, not a swap" (21st.dev, vendor); "one of the most expensive refactors" [BLOG] | Weak-medium: opinions, but consistent; consistent with MUI/Chakra rewrites above |
| Design uniformity ("everything looks like shadcn/Material") | Implied by brand-override complaints (Thrive) and the vogue of copy-paste to escape Material look [BLOG] | Weak: inferred, little direct survey data |
| AI/LLM code-gen familiarity as adoption driver | Survey summary links shadcn's rise to AI code generation tools [SURVEY-secondary/commentary]; shadcn publishes agent skills (`migrate-radix-to-base`) [DOC] | Medium-weak causal claim; real behavior |
| Theming difficulty | Chakra/Mantine/Ant all converged on CSS variables + token APIs (Ant v6 above); MUI override layering complaints | Medium [DOC + BLOG] |
| Maintenance burden of copy-paste | "You own the maintenance" (Untitled UI, vendor) [BLOG] | Weak-medium |

Gap in my research: I found no systematic survey of why teams leave (only adoption share). Treat "abandon" themes as qualitative.

## Task 3 - What makes a new theme-centric library adoptable

Premise from Task 2: the market already has (1) full-styled libraries (MUI, Ant, Mantine, Chakra), (2) headless primitives (Radix, React Aria, Base UI, Ark), (3) copy-paste kits (shadcn). A new theme-centric library only wins if it clears a trust bar and fills a gap [INF unless cited].

### Differentiating bets suggested by the evidence
1. Theming as first-class contract: tokens as CSS variables (zero runtime styling cost; consistent with direction of Ant v6, MUI Pigment, Mantine) so RSC works without client-side style injection. Evidence: vendors converging [DOC]. Add theme swapping, density modes, and multiple built-in non-Material identities to counter design-uniformity.
2. Cover the "missed capabilities" list (1e): developer-tool and data-app primitives that otherwise force 5-8 deps.
3. Do not own what is hard and external: charts, code editor, virtualization, DnD, rich text. Offer tokenized adapters.
4. Build behavior on a proven primitive layer (React Aria or Base UI) rather than reinventing a11y; this avoids the Radix-style upstream risk by being able to swap the layer (shadcn's own pivot is a cautionary precedent) [DOC/BLOG].
5. Ship components both as a package and (optionally) via CLI/registry to capture shadcn-style ownership while keeping upgrades possible; ownership is the strongest observed adoption driver.

### Trust signals checklist (what teams look for) [INF, grounded where cited]
| Signal | Concrete bar |
|---|---|
| Docs | Live playgrounds, per-component API tables generated from types, copy-ready recipes for the app types above (dashboard, settings, CRUD), llms.txt/AI rules (Chakra and shadcn ship these [DOC]) |
| A11y statement | Published per-component keyboard/ARIA spec, tested screen reader + browser matrix like React Aria's quality page [DOC], axe in CI, honest known-issues list; avoid unverifiable "WCAG compliant" claims (axe pass is not enough) |
| TypeScript DX | Strict generics, polymorphic `as`/slot typing that does not explode compile time, exported prop types, autocomplete for theme tokens, no `any` leakage in public API; typed theme augmentation |
| Changelog/upgrade discipline | SemVer, per-release notes with migration snippets, codemods shipped with each major (Chakra v3 pain shows the cost of lacking them [BLOG/DOC]), deprecation window of at least one major, published roadmap and maintenance status (MUI's explicit "2026 and beyond" paused-status post is both a trust model and a warning [DOC]) |
| Bundle/perf | Tree-shakeable ESM, per-component size in docs, no runtime style injection, `"use client"` boundaries documented, RSC compatibility matrix |
| SSR/RSC | Tested with Next App Router, Remix/React Router, Vite; documented client/server component split |
| Governance/sustainability | Named maintainers, funding or company backing, bus-factor statement; evidence that upstream risk (Radix) worries users |
| Testing/stability | Visual regression + interaction tests visible in repo; example apps; public CI; stable v1 with scoped stability tiers (experimental flags) |
| Migration paths | Guides in and out (from MUI/Mantine/shadcn); token import from Figma/Style Dictionary; escape hatches (unstyled parts) to lower lock-in fear |
| Design uniformity | 3+ distinct example themes (not only one aesthetic), theme builder, token documentation |
| License/legal | MIT, no paywalled core (Chakra/MUI Premium upsell appears in docs headers [DOC observation]) |

### Risks to flag to the team
- Scope creep into charts/editors is the classic trap; stick to adapters.
- Competing with shadcn's ownership model and AI-familiarity advantage is hard; theme-centric wins only if theming is demonstrably easier (live theme editor, token diff) and AI-friendly (docs, llms.txt).
- A11y claims are expensive to substantiate; underpromising with a transparent test matrix is better than blanket compliance claims.

## Key sources
- State of React 2025 summaries: https://certificates.dev/blog/breaking-down-state-of-react-2025-results ; https://strapi.io/blog/state-of-react-2025-key-takeaways
- RedMonk, shadcn/ui and copypasta: https://redmonk.com/kholterhoff/2025/04/22/ui-component-libraries-shadcn-ui-and-the-revenge-of-copypasta/
- MUI "2026 and beyond" (Pigment on hold): https://mui.com/blog/2026-and-beyond/ ; Pigment intro: https://mui.com/blog/introducing-pigment-css/
- shadcn Base UI default changelog: https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default ; discussion https://github.com/shadcn-ui/ui/discussions/9562
- Thrive migration: https://www.thrivelearning.com/blog-news/from-three-design-systems-to-one-our-migration-to-shadcn-ui
- Chakra v3 migration: https://chakra-ui.com/docs/get-started/migration ; https://kitemetric.com/blogs/migrating-to-chakra-ui-v3-a-comprehensive-guide ; https://dev.to/theoforger/sprint-5-chakra-ui-v3-migration-4pfi
- Ant Design v6 migration: https://ant.design/docs/react/migration-v6
- React Aria quality: https://react-aria.adobe.com/quality ; Argos migration: https://argos-ci.com/blog/react-aria-migration
- Radix risk discussion: https://dev.to/mashuktamim/is-your-shadcn-ui-project-at-risk-a-deep-dive-into-radixs-future-45ei
- shadcn data-table/date-picker docs: https://ui.shadcn.com/docs/components/data-table ; https://ui.shadcn.com/docs/components/date-picker
- Mantine vs shadcn opinion: https://hashnode.com/posts/why-i-chose-mantine-over-shadcnui-for-every-dashboard-project/69c4fc9008e387ca500c5b0d
