# C - Capability matrix (research only)

Legend: yes / partial / no / unknown. "unknown" = not verified against a doc page fetched in this session. I did NOT fill cells from memory. Coverage is uneven: families 1-3 were verified for most libraries; families 4-7 only at component-inventory level (see "Coverage gaps").

Abbrev: MUI, AntD, Mantine, Chakra (v3), shadcn (copy-in layer over Radix or Base UI), Radix (Primitives), RAC (React Aria Components), BUI (Base UI), HUI (Headless UI), PR (PrimeReact).

Source URLs fetched (all current as of 2026-12): mui.com/material-ui/react-autocomplete, mui.com/x/react-data-grid, mui.com/x/introduction/licensing, ant.design/components/select, ant.design/components/table, mantine.dev/core/multi-select, mantine.dev/dates/getting-started, mantine.dev/core/package, chakra-ui.com/docs/components/{combobox,date-picker,concepts/overview}, base-ui.com/react/components/combobox, base-ui.com/react/overview/releases, react-aria.adobe.com/{ComboBox,Table,DateRangePicker}, headlessui.com, headlessui.com/react/combobox, ui.shadcn.com/docs/components, ui.shadcn.com/docs/components/{data-table,date-picker}, radix-ui.com/primitives/docs/components/dialog. Not reachable/not read: primereact.dev pages beyond redirect (datatable URL 404), Radix component list.

Fetch caveat: WebFetch summarizes pages with a small model; "not mentioned" was recorded as "no/unknown" conservatively, and I flag where a summary looked doubtful.

---
## 1. Select / Multi-select / Combobox / Autocomplete

| Capability | MUI Autocomplete | AntD Select | Mantine (Select/MultiSelect) | Chakra Combobox/Select | shadcn | Radix | RAC ComboBox | BUI Combobox | HUI Combobox | PR |
|---|---|---|---|---|---|---|---|---|---|---|
| Single | yes | yes | yes (Select: unverified) | unknown (Combobox page lacks single-vs-multi detail; `multiple` is opt-in => single yes) | unknown | unknown | yes | yes | yes | unknown |
| Multiple | yes | yes | yes | yes | unknown | unknown | yes (`selectionMode="multiple"`) | yes (`multiple`, chips) | yes | unknown |
| Search/filter | yes | yes | yes (`searchable`) | yes (filter via collection) | unknown | unknown | yes | yes | yes (you write filter) | unknown |
| Grouped options | yes (`groupBy`) | yes | yes | yes (ItemGroup) | unknown | unknown | yes (sections) | yes (Group) | no (no documented API) | unknown |
| Disabled options | yes | yes | yes | unknown | unknown | unknown | yes | unknown | yes | unknown |
| Keyboard nav | yes | unknown | yes (skips disabled) | unknown | unknown | unknown | unknown | yes (APG) | yes (documented) | unknown |
| Controlled + uncontrolled | yes | yes (`value`/`defaultValue`) | partial (controlled documented) | unknown | unknown | unknown | yes | unknown | unknown | unknown |
| Async options | yes (3 patterns) | yes (remote search) | partial (`loading`, controlled search; no fetching) | yes (example) | unknown | unknown | yes (via ListBox/`useAsyncList`) | yes (`onInputValueChange`) | partial (BYO fetch) | unknown |
| Loading state | yes | yes | yes (`loading`) | unknown | unknown | unknown | partial | yes (`Combobox.Status`) | no (BYO) | unknown |
| Empty state | partial | unknown | yes (`nothingFoundMessage`) | yes (`Combobox.Empty`) | unknown | unknown | partial (`allowsEmptyCollection`; no renderer) | yes (`Combobox.Empty`) | unknown | unknown |
| Clearable | yes | yes (`allowClear`) | yes | partial (`ClearTrigger` part, no prop docs) | unknown | unknown | no (build yourself) | yes (`Combobox.Clear`) | partial (null value, no clear button doc) | unknown |
| Custom option render | yes | yes | yes (`renderOption`) | unknown | unknown | unknown | yes (composition) | yes (composition) | yes | unknown |
| Native form value | partial/unknown (docs silent) | unknown | partial (value only; no form-lib doc) | yes (`name`, hidden input) | unknown | unknown | yes (`name`, native validation default) | yes (`name`, `form`, `itemToStringValue`) | yes (hidden inputs, `name`/`form`) | unknown |
| A11y pattern | yes (WAI-ARIA combobox) | partial (stated "support") | unknown | unknown | unknown | unknown | yes | yes (APG; you must translate strings) | yes | unknown |
| Large list / virtualization | yes (documented, 10k) | yes (virtual list) | no (`limit` only) | yes (tanstack-virtual example, `limit`) | unknown | unknown | unknown ("not covered") | yes (`virtualized`, 10k example) | yes (`virtual`) | unknown |
| Creatable / free text | yes (`freeSolo`) | yes (tags mode) | no (MultiSelect); TagsInput separate | yes (example, "not fully tested") | unknown | unknown | yes (`allowsCustomValue`) | no (points to Autocomplete) | yes (example) | unknown |

Notes: Radix Primitives is not confirmed to ship a Combobox (unverified; a Radix intro page only mentions it as an ARIA pattern). shadcn lists Combobox, Select, Native Select, Command as components (components index) but I could not verify their underlying lib or feature set. PrimeReact page redirected to primereact.dev and was not read.

**Conclusions (family 1)**
- Common baseline (verified in 5+ libs): single, multiple, search, disabled options, grouping, custom option render, loading, empty state, async via controlled search/input callbacks, virtualization as opt-in recipe.
- Expected by developers: native form `name` value, clearable, controlled+uncontrolled, keyboard + APG combobox semantics, empty and loading states.
- Frequently-used advanced: async/remote search with stale-selection handling (BUI doc explicitly says keep selected item in `items`), creatable/free text, virtualization, tags/chips with max-count.
- Deferrable: infinite scroll pagination, custom filter fuzzy/accent logic, tokenization on paste (AntD only), responsive tag collapse.
- Disproportionately expensive: virtualization + keyboard/a11y correctness (aria-activedescendant with virtual items), creatable + multiple + async combined, IME/mobile screen reader behavior, translated a11y strings (BUI explicitly ships none).
- Gotcha documented: MUI notes browser autofill interference; AntD FAQ: dropdown closing when interacting with custom popup content.

**v1 draft contract (Select/Combobox)**: Two components: `Select` (closed set) and `Combobox` (typeahead). Required: single+multiple, controlled/uncontrolled, `name` + native form value (hidden input, `form` attr), disabled (whole + per-option), groups, clearable, loading, empty slot, `renderOption`/`renderValue`, async via `onInputChange` with consumer-supplied items and selected-item retention, APG combobox/listbox roles, full keyboard map, `required`/invalid wiring. Optional v1: `virtualized` as integration point (accept external virtualizer, as BUI/HUI do) rather than built-in. Defer: creatable (ship later as `allowCustomValue`), max-count tag collapse, tokenization.

---
## 2. Data Table

| Capability | MUI X DataGrid | AntD Table | Mantine | Chakra Table | shadcn Data Table | Radix | RAC Table | BUI | HUI | PR DataTable |
|---|---|---|---|---|---|---|---|---|---|---|
| Typed columns | unknown | yes (generic `Table<T>`) | unknown (core Table is basic; not verified) | unknown | yes (TanStack Table; typed columns) | no (no table) | partial (declarative Column; typing unverified) | no (not listed) | no | unknown |
| Custom cells | unknown | yes | unknown | unknown | yes | n/a | yes (composition) | n/a | n/a | unknown |
| Sorting | yes (Community) | yes | unknown | unknown | yes (guide) | n/a | yes | n/a | n/a | unknown |
| Filtering | yes (Community; multi-filter is Pro) | yes | unknown | unknown | yes (guide) | n/a | no (not in docs) | n/a | n/a | unknown |
| Pagination | yes (Community) | yes | unknown | partial (separate Pagination component listed) | yes (guide) | n/a | no (infinite loading only) | n/a | n/a | unknown |
| Row selection | unknown (not on fetched page) | yes | unknown | unknown | yes | n/a | yes | n/a | n/a | unknown |
| Empty/loading/error | unknown | partial (loading, empty yes; error no doc) | unknown | unknown | partial (DIY) | n/a | partial (`renderEmptyState`, load-more) | n/a | n/a | unknown |
| Server-side | unknown | yes (via `onChange`) | unknown | unknown | partial (TanStack manual modes; not verified here) | n/a | partial (async list) | n/a | n/a | unknown |
| Column visibility | unknown | unknown | unknown | unknown | yes (guide) | n/a | partial (example only) | n/a | n/a | unknown |
| Column resizing | PAID (Pro) | unknown | unknown | unknown | unknown | n/a | yes | n/a | n/a | unknown |
| Column pinning | PAID (Pro) | yes (fixed columns) | unknown | unknown | unknown | n/a | no | n/a | n/a | unknown |
| Sticky header | unknown | yes | unknown | unknown | unknown | n/a | yes | n/a | n/a | unknown |
| Virtualization | PAID? (page lists virtualization under Pro; MUI Community grid virtualizes rows historically - unverified) | yes (`virtual`) | unknown | unknown | unknown | n/a | no (not mentioned) | n/a | n/a | unknown |
| Keyboard grid nav | unknown | unknown (summary claimed yes; unverified) | unknown | unknown | unknown | n/a | yes | n/a | n/a | unknown |
| Expandable rows | unknown (detail panel: Pro per docs structure, unverified) | yes | unknown | unknown | unknown | n/a | yes (tree column) | n/a | n/a | unknown |

Key licensing facts (verified): MUI X Pro (commercial) adds multi-filter/sort, column resizing, pinning, reordering, tree data, virtualization; Premium adds row grouping and Excel export (mui.com/x/introduction/licensing, mui.com/x/react-data-grid). shadcn deliberately ships no Data Table component, only a guide on TanStack Table + base Table (ui.shadcn.com/docs/components/data-table). Radix, BUI, HUI list no table.

**Conclusions (family 2)**
- Common baseline: typed columns, custom cell render, sorting, pagination (or infinite load), row selection, empty/loading state, sticky header.
- Expected: server-side (controlled sort/filter/page state), column visibility, error state slot.
- Frequently-used advanced: column resizing/pinning, expandable rows, virtualization, filtering UI.
- Deferrable: row grouping/aggregation, Excel export, cell editing, tree data, drag reorder (MUI gates these as Premium/Pro, a signal they are costly).
- Disproportionately expensive: virtualization + sticky + pinning + a11y grid role/keyboard nav together; a true APG `grid` pattern; column resize touch/keyboard.
- Evidence of industry direction: the headless ecosystem (shadcn, RAC, BUI) treats the table as headless-engine territory (TanStack Table) or leaves it out.

**v1 draft contract (Data Table)**: Recommend `Table` (semantic, styled primitives: sticky header, empty/loading/error slots, selection checkbox column, sortable header with `aria-sort`) plus a documented adapter pattern for a headless engine (TanStack) rather than an in-house grid. Typed `Column<T>` API is a design deliverable. Defer virtualization, resizing, pinning, expansion, keyboard grid nav to v1.x/v2.

---
## 3. Date Picker / Range / Time

| Capability | MUI X | AntD | Mantine | Chakra v3 | shadcn | Radix | RAC | BUI | HUI | PR |
|---|---|---|---|---|---|---|---|---|---|---|
| Date picker | yes (Community; not fetched, listed in licensing) | unknown | yes (many variants) | yes | yes (Popover + Calendar, react-day-picker) | no (unverified) | yes | no (not in release list) | no (not listed) | unknown |
| Date range | PAID (Pro) | unknown | unknown (not stated on page) | yes (`selectionMode="range"`) | yes (example) | no | yes | no | no | unknown |
| Time picker | partial (Time Range is Pro) | unknown | yes (TimePicker, TimeInput, TimeGrid) | no (not listed in nav) | yes (example: time input field) | no | yes (granularity, time field) | no | no | unknown |
| Form value | unknown | unknown | partial: strings `YYYY-MM-DD` without timezone | unknown | unknown | n/a | yes (`name`, `startName`/`endName` ISO 8601) | n/a | n/a | unknown |
| i18n / non-Gregorian | unknown | unknown | partial (dayjs locales) | unknown | unknown | n/a | yes (`I18nProvider`, custom calendar) | n/a | n/a | unknown |
| Min/max, unavailable dates | unknown | unknown | unknown | unknown | unknown | n/a | yes | n/a | n/a | unknown |
| Date library coupling | unknown | unknown | dayjs mandatory ("cannot change") | unknown | react-day-picker | n/a | own `@internationalized/date` (not verified here) | n/a | n/a | unknown |

**Conclusions (family 3)**
- Common baseline: single date, calendar popover + typed input, min/max, disabled dates, locale, range (but MUI gates range behind paid).
- Expected: ISO string/native form value, timezone-explicit semantics, keyboard-accessible segmented field.
- Frequently-used advanced: range with presets, date+time, week/month/year pickers.
- Deferrable: non-Gregorian calendars, quarter/year pickers, masked input.
- Disproportionately expensive: time zones/DST, i18n/calendar systems, segmented field accessibility, choosing a date library (Mantine's hard dayjs dependency is a documented lock-in; RAC avoids by using its own date types).
- v1 draft: `DatePicker` + `DateRangePicker` + `TimeField` with date-library-agnostic value contract (ISO strings or a platform-neutral date type), `name` / `startName`/`endName` form output, min/max/isDateUnavailable, locale. Defer presets, week/month/year, non-Gregorian.

---
## 4-7. Verified at inventory level only

Component existence (verified from official indexes):

| Component | MUI | AntD | Mantine | Chakra v3 | shadcn | Radix | RAC | BUI | HUI | PR |
|---|---|---|---|---|---|---|---|---|---|---|
| Dialog | unknown | unknown | unknown (in core nav) | yes | yes | yes (focus trap, `modal` prop; scroll lock not documented) | unknown | yes | yes | unknown |
| AlertDialog | unknown | unknown | unknown | unknown (no separate listed) | yes | unknown | unknown | yes | unknown | unknown |
| Drawer | unknown | unknown | unknown | yes | yes (Drawer, Sheet) | unknown | unknown | yes (stable v1.3.0, 2026-03-12) | no (not listed) | unknown |
| Popover / Tooltip | unknown | unknown | unknown | yes / yes | yes | unknown | unknown | yes / yes | Popover yes / Tooltip no (not listed) | unknown |
| Tabs | unknown | unknown | unknown | yes | yes | unknown | unknown | yes | yes | unknown |
| Menu / Dropdown | unknown | unknown | unknown | yes | yes | unknown | unknown | yes | yes | unknown |
| Context menu | unknown | unknown | unknown | no (not in sidebar) | yes | unknown | unknown | yes | no (not listed) | unknown |
| Command palette | unknown | unknown | unknown | yes (Command, marked new) | yes (Command) | no (unverified) | unknown | no (not listed) | no | unknown |
| Accordion | unknown | unknown | unknown (in core nav) | yes | yes | unknown | unknown | yes | partial (Disclosure) | unknown |
| Tree view | unknown | unknown | unknown (core nav lists Tree) | yes | no (not in index) | unknown | unknown | no (not listed) | no | unknown |
| Toast | unknown | unknown | unknown (Notifications) | yes | yes | unknown | unknown | yes | no | unknown |
| Slider | unknown | unknown | unknown (core nav) | yes | yes | unknown | unknown | yes | no | unknown |
| File upload | unknown | unknown | unknown (FileInput/Dropzone not verified) | yes | no (not in index) | no | unknown | no (not listed) | no | unknown |
| Form field / validation | unknown | unknown | partial (`@mantine/form` is a separate package) | yes (Field, Fieldset) | yes (Field) | unknown | yes (native validation default, `validate`) | yes (Field, Form) | partial (Field/Fieldset via combobox page) | unknown |
| Number input | unknown | unknown | unknown | yes | no (Input OTP, Input Group instead) | unknown | unknown | yes (Number Field) | no | unknown |

Button (family 4): not verified for any library in this session. Findings relevant: Chakra v3 lists Button, Close Button, Icon Button, Download Trigger. Everything else unknown. Do not rely on this for the contract; recommend a follow-up fetch of each Button page for variants/sizes/loading/asChild/`type` default semantics.

**Directional conclusions (families 4-7, low confidence, based on inventory only)**
- Baseline across headless libs: Dialog, Popover, Tooltip, Menu, Tabs, Accordion, Toast. Gaps: Tree (only Chakra and Mantine among those checked), Command (Chakra, shadcn), File upload (Chakra), Context menu (BUI, shadcn; Chakra not).
- Deferrable: Tree, Command palette, File upload, Context menu.
- Disproportionately expensive (from general design reasoning, not doc evidence): nested/stacked overlays with focus and scroll-lock coordination, Toast queueing/a11y live regions, tree keyboard model.
- v1 draft: Button, Dialog/AlertDialog, Popover, Tooltip, Menu, Tabs, Accordion, Toast, Field/Input/Slider. Defer Tree, Command, File upload, Context menu, Drawer unless needed.

---
## Adoption / leaving evidence

Documented limitation (fact, from official docs/licensing):
- MUI X: range date picker, column resizing/pinning, virtualization(per page), row grouping, Excel export require commercial plans (mui.com/x/introduction/licensing, mui.com/x/react-data-grid).
- Mantine dates require dayjs, "cannot change" (mantine.dev/dates/getting-started). MultiSelect has no virtualization, no custom values (mantine.dev/core/multi-select).
- BUI Combobox does not allow free-form text; ships no translated a11y strings (base-ui.com/react/components/combobox). BUI has no date picker, tree, command or file upload in its release notes. BUI v1 stable 2025-12-11.
- shadcn intentionally ships no Data Table component (ui.shadcn.com/docs/components/data-table).
- Headless UI has no documented grouping for Combobox and no clear button (headlessui.com/react/combobox).
- RAC ComboBox: no built-in clear, virtualization not documented there (react-aria.adobe.com/ComboBox); Table lacks filtering/pagination/pinning docs.
- Chakra v3 Combobox "Creatable" example described as "not fully tested" (chakra-ui.com/docs/components/combobox).

Documented migration/community material (secondary; web search snippets, I did not open the primary threads):
- Chakra v2 to v3: community posts describe large API churn (namespaced compound components, new theme schema, Toast moved from hook to snippet, framer-motion and icons package dropped); Chakra ships a codemod with 50+ transforms. One dev reverted to v2. Sources: dev.to/theoforger/sprint-5-chakra-ui-v3-migration-4pfi, dev.to/kazutora_hattori_66972c88/..., chakra-ui.com/docs/get-started/migration. Classification: individual accounts plus official codemod.
- Radix to Base UI: a 2025 DEV Community article raised Radix maintenance concerns for shadcn users (dev.to/mashuktamim/is-your-shadcn-ui-project-at-risk-a-deep-dive-into-radixs-future-45ei); shadcn has a migration discussion (github.com/shadcn-ui/ui/discussions/9562) and a migrate-radix-to-base skill. Secondary reports (one dated July 2026, not verified against a primary shadcn announcement) say Base UI is now shadcn's default and Radix remains supported. Base UI is maintained by MUI with Radix and Floating UI contributors and intentionally Radix-like API (InfoQ, infoq.com/news/2026/02/baseui-v1-accessible). Classification: maintenance concern = opinion/analysis; Base UI default = unverified secondary.
- MUI to shadcn: one vendor case study (metadesignsolutions.com) cites bundle bloat and growing customization friction; a different team found their 11 MB bundle came from their own setup, not MUI (dev.to/gkampitakis). Classification: individual opinion / mixed. MUI's own changelog documents moves to build-time CSS extraction (Pigment) to cut bundle size.
- No primary issue-tracker evidence (GitHub issues with reactions) was gathered for Ant Design, Mantine, PrimeReact or Headless UI. That is a gap.

Adoption drivers visible from docs (inferences): completeness out of the box (AntD Table/Select, Mantine, PrimeReact), headless a11y correctness (RAC, BUI), ownership via copy-in (shadcn), and cost of paid tiers (MUI X) as a leave driver.

---
## Coverage gaps (be explicit)
1. PrimeReact: nothing verified (primereact.org redirected to primereact.dev; datatable path 404 on retry). All PR cells unknown.
2. Button family: effectively unverified. Overlay/menu behaviors (focus trap, scroll lock, nesting, stacking, animation) verified only for Radix Dialog (focus trap yes; scroll lock, nesting, animation not documented).
3. AntD/Mantine/MUI cells for overlays, menus, tabs, etc.: unknown, not fetched.
4. shadcn and Radix select/combobox internals unverified; shadcn's Radix-vs-Base-UI variant paths (`/docs/components/base/`, `/aria/`) suggest it offers multiple underlying libs but this was inferred from link paths only.
5. MUI DataGrid Community feature set beyond sort/filter/paginate was not verified (page silent).
6. Recommend a second pass with targeted fetches: each library's Button, Dialog, Menu, Tabs, Toast, Tree, File upload pages, and GitHub issues search for "virtualization", "a11y", "controlled" per library.
