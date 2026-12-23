# Refined application coverage matrix (PROPOSED / INFERRED, not approved)

Basis: `reports/D-application-requirements.md` (the agent's own inference from what each app must render; not user-validated) crossed with `COMPONENT-MATRIX.md`. "Covered" = delivered by the proposed Tier 1-3 capabilities once built; nothing is built yet. Status labels: INFERRED unless noted.

Legend: C = covered by library; A = adapter/token styling provided, engine external; X = external dependency, documented interop only; B = potential adoption blocker.

## Developer tools
| App | Required components | Capabilities covered (C) | Adapter / external (A/X) | Integration requirements | Adoption blockers (B) |
|---|---|---|---|---|---|
| Diagram/canvas editing app | App shell, tabs, split panes, cards, timer/progress, dialog, toast, select, markdown-ish text | shell, tabs, panes (adapter), progress | X: diagram/whiteboard canvas, X: code/markdown editor, A: syntax highlight (Shiki) | external canvas must be themed via CSS vars | no diagram support is expected; B if users expect built-in whiteboard |
| API testing client | Tabs, key-value editor, select (method), input, code block/JSON viewer, split panes, table (history), tree (collections), command palette, kbd hints | tabs, select, KV display, tree, palette (Tier 3), split panes | X: code editor (Monaco/CodeMirror) for bodies, X: JSON viewer (possible own display-only), A: virtualization for large responses | editor themes need token bridge | **B: key-value *editor* and JSON viewer are common gaps; code editor is external** |
| AI prompt manager | Textarea, tag input, combobox, data table, tabs, dialog, diff view, copy button | textarea, tags, table, copy | X: prompt/diff editor, X: markdown rendering | form lib integration | B if diff/editor expected |
| Monitoring dashboard | KPI tiles, charts, table, filters, status badges, date range, skeletons, toasts | KPI, badges, date range (Tier 3), table, skeleton | A: chart palette adapter (Recharts/ECharts), X: charting itself, A: virtualized logs | chart libs themed via tokens | B: chart a11y limits (must be documented) |
| Config management | Forms, tree/nav, toggle, validation, diff, dialog confirm, code block | forms, tree, dialog | X: YAML/JSON editor, diff | RHF/TanStack Form | B: schema-driven forms not provided (non-goal) |

## SaaS
| App | Required | Covered | Adapter / external | Integration | Blockers |
|---|---|---|---|---|---|
| User management | Data table w/ filters, selection, bulk actions, avatar, badge, menu, dialog, invite form, tabs, pagination | all via Tier 2-3 Data Table | A: TanStack Table for engine | server-side pagination/sort hooks | **B: Data Table depth (selection, server mode, column visibility) decides adoption** |
| Billing/subscription | Cards, tables (invoices), progress/usage meter, stepper/checkout form, badges, alerts | covered | X: payment widgets (Stripe Elements) themed through tokens only | iframe widgets can't read CSS vars (document limits) | B: third-party iframes unstyled |
| Project management | Kanban/board, list/table, tabs, menus, avatar groups, date picker, comboboxes, drawer, toasts | table, date, combobox, drawer | X: drag-and-drop (dnd-kit) for boards, X: timeline/Gantt | DnD library must be styled/focus-compatible | **B: boards need DnD (explicit non-goal)**; keyboard-accessible DnD is hard |
| Admin panel | App shell, nav, tables, forms, filters, dialogs, toasts, breadcrumbs, tabs | covered | A: CSV export hook | router integration via asChild | B: no router-aware nav components beyond composition |

## Analytics and financial
| App | Required | Covered | Adapter / external | Integration | Blockers |
|---|---|---|---|---|---|
| Financial market dashboard | KPI/statistic with delta, charts (line/area/candlestick), data table w/ sorting, date range, select/combobox for tickers, tabs, skeletons | KPI, table, combobox, date range | X: charts (incl. candlestick, e.g. ECharts/lightweight-charts), A: chart tokens (up/down colours must have non-colour cues) | financial colour semantics vary by locale (red/green) | B: charting is external; token palettes must be CVD-safe |
| Financial reporting | Dense tables, number formatting, sticky headers/columns, export, filters, print styles | table primitives + Data Table sticky header | X: pivot/group-by grids, X: spreadsheet-like editing (non-goal) | Intl formatting is consumer's | **B: pinned columns, grouping, virtualization absent in v1** |
| Data exploration | Filters, faceted search, table, charts, saved views, command palette | filters UI, palette, table | X: query builder, X: charts | state in URL is consumer-owned | B: query builder not provided |
| Metrics dashboards | KPI, time range selector, charts, alerts list | covered except charts | A/X charts | | same as monitoring |

## General productivity
| App | Required | Covered | Adapter / external | Blockers |
|---|---|---|---|---|
| Task manager | List, checkbox, date picker, menus, tags, drawer, inline edit, keyboard shortcuts | covered (inline edit, tags in Tier 2) | X: DnD reorder | DnD |
| Settings interface | Forms, switch, select, tabs, fieldset, toasts, destructive dialogs, theme/density switcher | covered; theme switcher is first-class | | none expected |
| Knowledge base | Tree, search/combobox, breadcrumbs, code block, prose styles | tree, combobox, code block display, typography | X: rich text/markdown editor | B: no editor |
| Document management | Data table, file upload, tree, menu, breadcrumbs, preview drawer | upload UI (Tier 3), table, tree | X: viewers/preview, X: upload transport | B: upload backend is consumer's |

## Cross-cutting workflows
| Workflow | Components | Status |
|---|---|---|
| Auth screens | Card, form fields, password input, alert, button loading, link | C (no auth logic) |
| App layout/navigation | Shell, sidebar, breadcrumbs, menu, tabs, drawer | C |
| Search/filter | Search input, combobox, filter chips, table filters, palette | C (filter *UI*; no query engine) |
| CRUD | Table, dialog, form, toast, empty/error states | C |
| Form validation | Field plumbing + RHF/TanStack Form/Zod interop docs | C + A |
| Confirmations | Alert Dialog | C |
| Loading/error | Skeleton, spinner, error state, retry action | C |
| Preferences | Switch, select, theme + density + reduced-motion controls | C |
| Responsive | Container/media queries, shell collapse, table overflow | C (needs responsive testing) |
| Keyboard-driven | Palette, shortcut hints (Kbd), roving focus, focus management | C (global shortcut registry is NOT provided) |

## Findings
1. Foundational gaps most likely to cause post-adoption regret: Data Table depth, key-value *editor*, JSON viewer, tag input, inline edit, split panes, density modes, copy button, KPI tile. All are placed in Tier 2/3.
2. Unavoidable externals (documented interop, not built): charts (6/17 apps), virtualization (6), code editor (5), DnD (4), rich text (4), diff (3), diagrams. These need a dedicated "Integrations" docs milestone with tokens-as-CSS-variables examples.
3. Honest blockers to document up front: no DnD board, no spreadsheet grid, no editor, no schema-driven form generator, charts external.
4. Validation needed: this matrix is inference; confirm against 3-5 real applications by reviewing which components they use. Story E07-S02 (executed privately; generalized findings only).

---
## Addendum (research checkpoint): superseded assumptions
Real-application evidence is summarised in `epic.md` section 16 (detailed notes are private). Only one application examined had UI code. Where this matrix's "Diagram/canvas editing app" row conflicts with that research (split panes, toast, editor, Shiki not present), the research wins. This matrix remains INFERRED for all other rows.
