# Refined component capability matrix (PROPOSED; scope adjustments A1-A5 in the addendum are APPROVED)

Evidence: derived from reports C and D plus verification reports V1-V3. Capability lists are PROPOSED engineering recommendations; "competitor support" claims live in `reports/C-capability-matrix.md` with their own evidence labels (only families 1-3 were doc-verified there; others UNKNOWN beyond existence).
Abbreviations: HL = headless library chosen by spike E01-S02 (Base UI or React Aria Components); Cx = implementation complexity (L/M/H); Mt = maintenance burden (L/M/H); A11y = accessibility complexity (L/M/H). "Have vs capable" rule: a component is listed as *shipped* only when every **Essential** item is implemented, documented and tested.

Common contract for all components (not repeated): visible focus ring (>=3:1 per WCAG 2.2 1.4.11, not obscured per 2.4.11; 2.4.13 Focus Appearance is AAA and used only as an optional design target), disabled/invalid/loading states where relevant, tokens-only styling (`--cin-*` semantic tokens), `className` + `style` passthrough, ref forwarding, `data-*` state attributes, reduced-motion respect, forced-colors fallback, SSR-safe ids, documented unsupported list.

## Tier 1: Essential foundations (Milestone M2)

| Component | Purpose | Essential capabilities | Selected advanced | Keyboard / a11y | Composition | Cx / Mt / A11y | Deps | Explicit limitations |
|---|---|---|---|---|---|---|---|---|
| Typography (Text, Heading, Code) | Consistent type scale | semantic element choice, size/weight/tone via tokens, truncation, `as`/asChild | line-clamp, balanced wrap | heading-level guidance | polymorphic | L/L/L | none | no rich text/markdown |
| Icon (wrapper) | Sized, labelled icons | size tokens, decorative vs labelled (`aria-hidden`/`aria-label`) | - | name or hidden | wraps any SVG | L/L/L | none (no bundled icon set in v1; adapter docs for lucide etc.) | no icon library |
| Layout: Box, Stack, Flex, Grid, Container, Divider, Spacer, AspectRatio | Spacing and structure | token-based gap/padding, responsive props via CSS (container/media queries) | container-query variants | `<hr>` semantics for Divider | polymorphic | L/L/L | none | no CSS-in-JS style props |
| Visually hidden, Portal, Focus ring utilities | A11y utilities | sr-only, portal with theme scope inheritance | - | - | - | L/L/M | HL portal | - |
| Button | Primary action | variants (solid/secondary/outline/ghost/destructive), 3+ sizes, leading/trailing icon, loading (aria-busy, keeps width), disabled (`aria-disabled` option), full width, native `type`, form submit, asChild/link composition | icon-only variant requires label | native button, Space/Enter, focus-visible | asChild | L/L/L | none | no split-button logic in v1 |
| IconButton, ButtonGroup, ToggleButton, Link | Related actions | IconButton requires accessible name (type-enforced); group spacing + roving optional; toggle `aria-pressed` controlled/uncontrolled; Link external-rel handling, router composition via asChild | ToggleGroup single/multiple | arrows in toggle group | asChild | L/L/M | HL toggle-group optional | no router bundled |
| Text input, Textarea, Password, Search, Number input | Text entry | label association, description, invalid state + message, prefix/suffix slots (InputGroup), clear button (search), numeric stepping + min/max/step (number), show/hide toggle (password), `name`/`ref` for RHF, controlled/uncontrolled | autosize textarea, char counter, input masks (deferred) | native semantics, announce errors via `aria-describedby`/live | InputGroup | M/M/M | HL Field/Input or none; Number via HL | no masking, no OTP in v1 |
| Checkbox (+Group), Radio group, Switch | Boolean/choice inputs | indeterminate, group labelling, native form value, controlled/uncontrolled, invalid | card-style checkable variants | Space, arrows for radio | Field | M/L/M | HL or native | - |
| Field, Label, HelpText, ValidationMessage, Fieldset | Form plumbing | id wiring, required/optional marking not by colour alone, error summary pattern, RHF/TanStack Form examples | error summary component | `aria-invalid`, `aria-describedby`, live region on submit | context-based | M/M/M | none | no validation engine |
| Badge, Status indicator, Kbd | Status and shortcuts | semantic tones (non-colour cue: icon/text), size | dot/pulse (reduced-motion safe) | text alternative | - | L/L/L | none | - |
| Avatar (+Group) | Identity | image with fallback initials, sizes, status | group overflow | alt text | - | L/L/L | HL or own | no image uploading |
| Card, Panel | Surface | header/body/footer slots, elevation tokens, interactive variant is a link/button not a div click | - | landmark optional | compound | L/L/L | none | - |
| Alert (inline), Callout | Inline feedback | tones with icon + text, dismiss optional, role by severity | actions slot | `role=alert/status` rules | slots | L/L/M | none | - |
| Spinner, Progress (linear/circular), Skeleton | Loading | determinate/indeterminate, label, reduced-motion static alt | Skeleton shape variants | `role=progressbar` + value text | - | L/L/M | HL progress optional | - |
| Empty state, Error state | Data states | icon/title/description/action slots | illustration slot (user-supplied, no bundled film art) | heading semantics | slots | L/L/L | none | - |
| Tooltip | Supplemental label | hover/focus, delay, Esc dismiss, placement, portal theming | delay groups | not for essential info; `aria-describedby` | asChild trigger | M/M/H | HL (spike component) | no interactive content (use Popover) |
| Tabs | Panels switching | horizontal/vertical, controlled/uncontrolled, automatic vs manual activation, disabled tab, lazy panel | overflow scroll, closable | APG tabs: arrows/Home/End | compound | M/M/M | HL | no drag-reorder |
| Dialog, Alert Dialog | Modal interaction | focus trap/restore, scroll lock, Esc/outside-press (configurable), title/description wiring, nested dialogs, size variants, portal theming | form-in-dialog patterns, async confirm with loading | APG dialog/alertdialog | compound | M/M/H | HL (spike component) | no stacking-order manager beyond nesting |

## Tier 2: Application completeness (Milestone M3)

| Component | Purpose | Essential | Selected advanced | Notes (a11y / complexity / deps / limits) |
|---|---|---|---|---|
| App shell, Sidebar, Collapsible rail, Top bar | App layout | responsive collapse, persistent state hook (consumer-supplied storage), skip link, landmarks, mobile drawer | resizable sidebar (via panels adapter) | Cx M, A11y M; no router; no routing logic |
| Navigation menu / nav list, Breadcrumbs | Navigation | `aria-current`, link composition (asChild) | collapsed breadcrumbs | Cx L-M |
| Menu (Dropdown), Context menu, Menubar (defer) | Command menus | items/groups/separators, checkbox/radio items, submenus, typeahead, disabled, icons/shortcut hints | long-list scroll | Cx H, A11y H, HL; touch long-press for context menu is a known gap |
| Popover, Drawer/Sheet | Overlays | focus management, placement/collision, side drawers, modal vs non-modal, portal theming | arrow, anchor virtual element | HL |
| Select (single, multi lite) | Pick from known list | grouped options, disabled, controlled/uncontrolled, native form value, clearable, placeholder, loading/empty slot, custom option render | virtualization via external virtualizer slot | Cx H, A11y H, HL (spike); NOT searchable (that is Combobox) |
| Toast / Notification region | Transient feedback | queue, severity, actions, pause on hover/focus, `aria-live`, programmatic API | promise toast | HL toast or own; limits: no persistent notification center in v1 |
| Table (semantic primitives) | Static tabular data | thead/tbody, sticky header, caption, density, zebra/hover, `aria-sort` display, loading/empty/error slots, selection column helper, responsive overflow | row expansion | Cx M, A11y M. **Not a Data Table**; documented as primitives |
| Pagination, Stepper | Paging/progress | page links/buttons, current, disabled, page-size select; stepper states (complete/current/error) | cursor pagination | Cx L-M |
| Accordion, Collapsible | Disclosure | single/multiple, controlled, disabled, animated with reduced-motion | - | HL |
| Slider (+Range) | Numeric range | step/min/max, keyboard, `aria-valuetext`, range with two thumbs, marks | vertical, tooltip | HL; A11y M |
| Key-value display, List, Description list | Data presentation | semantic `dl`, copy affordance | inline edit | Cx L |
| Copy button, Inline edit, Tag/Chip input | Dev-tool/admin staples | copy w/ feedback (live region); inline edit commit/cancel; tag input with add/remove, paste split | tag validation | Cx M, A11y M; own-build with HL focus utilities |
| Split panes / Resizable panels | IDE/dev layouts | keyboard-resizable separator (`role=separator`), min/max, persist hook | collapse | adapter over react-resizable-panels is PROPOSED; own build is a custom-engine risk (UNKNOWN cost) |
| Density modes (compact/comfortable) | Tooling UIs | global token set swapped by attribute | - | token architecture item |
| Statistic / KPI tile, Timeline | Dashboards | value, delta with non-colour direction cue, trend slot | sparkline slot | Cx L |
| Code Block (display) | Dev tools | monospace block, line numbers optional, copy button, language label; syntax highlighting via adapter (Shiki) | - | highlighting is external (adapter); not an editor |
| Tree view (display) | Hierarchies | expand/collapse, selection single, arrow-key nav, `role=tree` | multi-select, async children | Cx H, A11y H; may move to Tier 3 pending HL |

## Tier 3: Selected advanced (Milestone M4; each needs its own architecture story)

| Component | Essential capabilities for "production-usable" | Advanced (later) | Deps / complexity / risks |
|---|---|---|---|
| Combobox / Autocomplete / Multi-select | filter-as-you-type, single + multiple with removable tags, async via controlled input callback, loading + empty states, groups, disabled options, clearable, custom option render, native form values, a11y per APG combobox, controlled/uncontrolled, stable ids | creatable (freeSolo), virtualized lists via external virtualizer, async pagination | HL; Cx H, A11y H, Mt M. Not supported in v1: server-driven caching |
| Data Table | typed column defs, custom cells, sorting (aria-sort), global + column filters (UI + state), pagination, row selection (single/multi, header select-all, indeterminate), empty/loading/error states, client + server-side modes (state hoisted), column visibility, sticky header, responsive overflow, keyboard-accessible controls, density | column resize/pin/reorder, row expansion, virtualization via TanStack Virtual adapter, grid keyboard navigation (APG grid), CSV export | TanStack Table (peer/dependency, PROPOSED), HL for menus; Cx H, A11y H, Mt H; **explicit non-goal: spreadsheet/enterprise grid** (AG Grid theme bridge instead) |
| Date Picker, Date Range Picker, Time field | locale-aware segmented field, calendar popover, min/max/unavailable dates, range with hover preview, ISO form output, controlled/uncontrolled, date-library-agnostic value contract | presets, non-Gregorian calendars, timezone helpers | RAC (native) or Base UI + external calendar (spike decides); Cx H, A11y H, Mt H |
| Command palette | open via shortcut, search, groups, keyboard nav, recent/empty states, actions registry | nested pages, async results | cmdk or HL combobox+dialog (spike/ADR); Cx M-H |
| File upload with progress | dropzone + button fallback, multiple, type/size validation messages, per-file progress/error/retry/cancel UI | image previews | no upload transport (consumer supplies); Cx M |
| Chart theme adapter + chart tokens | categorical (CVD-safe 6-8 hue) + sequential/diverging palettes per theme, legend and tooltip styling helpers, accessible-table fallback guidance | pre-styled wrappers for one chart lib (ADR) | **no custom charting engine**; Recharts/ECharts/etc. as peers; Cx M, a11y limits documented |

## Tier 4: deferred / excluded (not in initial scope; interop only)
Rich text editor, code editor, spreadsheet/enterprise grid, custom charting engine, custom virtualization engine, drag-and-drop framework, copy-in CLI, MCP server, full calendar scheduler, diagramming, maps, tree-grid. For each: provide tokens/CSS-variable styling guide and a documented integration example (Tiptap/Lexical, Monaco/CodeMirror, AG Grid, Recharts/ECharts, TanStack Virtual, dnd-kit) in later milestones. Demand evidence: D report (charts 6 apps, virtualization 6, code editor 5, DnD 4, rich text 4, diff 3 of 17 app types; inference, not survey).

## Known open questions for owner
- Tree view and Menubar tier placement.
- Whether Icon set is bundled (PROPOSED: no).
- Whether Toast is HL-provided or own (spike).
- Count is an output, not a target: ~45 listed items collapse to roughly 55 exported components.

---
## Approved scope adjustments (owner, checkpoint 2). These five are approved; everything else here remains PROPOSED.
Source evidence: private read-only research on a single React application (generalized in `epic.md` section 16); other applications examined had no UI and provide no evidence. The inventory is not otherwise expanded; Tier 3 components stay candidates regardless of the examined applications' current needs.

### A1. Segmented-control presentation: semantics stay separate
Shared **presentation** only (one set of `--cin-*` tokens and a `variant="segmented"` look); the three interaction models are different components and are never merged behind a `type` prop:
| Need | Component | Semantics (PROPOSED, to be confirmed in each contract) | Keyboard |
|---|---|---|---|
| Switch between panels of content | `Tabs variant="segmented"` | tablist/tab/tabpanel; selection controls which panel is shown | arrows move focus (roving), Home/End; automatic or manual activation |
| Independent or optionally-deselectable toggles (single or multiple) | `ToggleGroup variant="segmented"` | group of buttons with `aria-pressed`; can be empty | Tab between items or roving per contract; Space/Enter toggles |
| Mutually exclusive value selection (the "pick one option" case) | `RadioGroup variant="segmented"` (native radios, visually hidden inputs) | radiogroup/radio; always one value (or none until chosen); native form value, `required`, `name` | arrows select; one tab stop |
Documentation must show which one to use. In the examined application, about 5 `aria-pressed` segmented sites that choose one option would map to RadioGroup, which fixes a semantics mismatch there (INFERRED from the research; confirm per site).

### A2. NativeSelect
A styled wrapper on the browser's `<select>`; separate from the custom `Select` and `Combobox`. Preserves native semantics: no ARIA roles or key handling added, native `option`/`optgroup`, `disabled`, `required`, `multiple` and `size` pass through, native form value and validation, native label association, mobile pickers unchanged. Styling limited to what CSS reliably allows (the control, not the popup list). Limitation documented: option-list appearance is browser-controlled. Evidence: 7 native selects in the examined application.

### A3. Typography: whitespace-preserving variant
`Text`/`Prose` option that preserves line breaks and spaces (CSS `white-space: pre-wrap`) while wrapping long lines and long tokens (`overflow-wrap`) so content reflows at narrow widths (WCAG 1.4.10). No semantic change; not for code (use CodeBlock). Evidence: about 20 uses in the examined application.

### A4. Filter-bar: documentation pattern only
A composition recipe, not a component: labelled controls (Field + NativeSelect/Select/SearchInput), result count in a polite live region, a Clear/Reset action, optional applied-filter chips with remove buttons. No new export. Evidence: 2 places in the examined application.

### A5. Progress, multi-segment Progress, and Gauge: accessibility and value announcements (to be encoded in the contracts)
- **Progress (task completion):** `role=progressbar`, `aria-valuemin/max/now` plus `aria-valuetext` when the number alone is unclear, accessible name required; indeterminate omits `aria-valuenow`. Do not announce every tick: no live region on every update; optional throttled status announcement at milestones, owned by the consumer.
- **Meter / Gauge (a value within a known range, e.g. a score):** `role=meter` (or native `<meter>`), same value attributes, required name, `aria-valuetext` like "72 of 100, good". The centre label is real text with contrast 4.5:1; the arc is a graphical object needing 3:1 against its track and background; threshold tones (good/warning/bad) are always also expressed in text or icon, never color alone. Decorative SVG is `aria-hidden`.
- **Multi-segment bar (parts of a whole):** a single `progressbar` cannot express several values, so the container exposes a text alternative that lists each segment's label and value (a visible legend or a visually hidden list), segments themselves are `aria-hidden` or `role=presentation`; segment colors also differ by pattern or adjacent labels per the chart rules. 
- **No charting engine** is introduced; these are small presentational components. Reduced motion: animations disabled under `prefers-reduced-motion`.
- Contracts for Progress, Meter/Gauge and multi-segment variants are stories in E05/E07 and require the keyboard/a11y evidence defined in governance section 6.
