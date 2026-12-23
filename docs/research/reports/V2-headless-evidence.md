# V2 Headless Evidence: Base UI vs React Aria Components (verification pass)

Date of fetches: 2026-12-23. Tags: VERIFIED (fetched primary source, URL given), INFERRED, PROPOSED, UNKNOWN.
Caveat: WebFetch summarizes with a small model; "not mentioned in fetched page" means absent from that fetch, not unsupported. Several pages were truncated at 100k chars.

## 1. Package and project facts

| Fact | Base UI (@base-ui/react) | React Aria Components (RAC) |
|---|---|---|
| Latest version | VERIFIED 1.10.0 (https://registry.npmjs.org/@base-ui/react/latest) | VERIFIED 1.23.0 (https://registry.npmjs.org/react-aria-components/latest) |
| License | VERIFIED MIT (registry) | VERIFIED Apache-2.0 (registry) |
| unpackedSize / files | VERIFIED 11,113,036 B / 3,738 files (1.10.0; whole package, all components) | VERIFIED 7,415,629 B / 1,476 files (1.23.0; excludes deps) |
| Runtime deps | VERIFIED 5: @babel/runtime, @base-ui/utils 0.6.0, @floating-ui/utils, @floating-ui/react-dom, use-sync-external-store | VERIFIED 8: react-aria, react-stately, @react-types/shared, @internationalized/date, @internationalized/string, @swc/helpers, client-only, use-sync-external-store (react-aria/react-stately themselves pull in many @react-aria/* packages; transitive count UNKNOWN, not fetched) |
| Peer deps | VERIFIED react/react-dom ^17 \|\| ^18 \|\| ^19; optional peers date-fns ^4, @date-fns/tz ^1.2, @types/react | VERIFIED react/react-dom ^16.8 \|\| 17 \|\| 18 \|\| 19; optional @types/react |
| Entry points | VERIFIED ~81 exports keys, per-component subpaths e.g. `@base-ui/react/dialog` (https://raw.githubusercontent.com/mui/base-ui/master/packages/react/package.json) | INFERRED single package with named exports (Modal.tsx imports from `react-aria/Overlay`); per-component import cost not measured |
| Per-component import cost | UNKNOWN (not bundled/measured; no installs allowed). Subpath exports make tree-shaking plausible (INFERRED) | UNKNOWN |
| Maintainer org | VERIFIED team of 7 named; "From the creators of Radix, Material UI, and Floating UI" (https://base-ui.com/react/overview/about.md). Repo mui/base-ui; npm maintainers 8 listed (1.4.1 entry) | VERIFIED repo adobe/react-spectrum; npm maintainers devongovett, aspro83 (nightly entries) |
| Release cadence | VERIFIED GitHub releases: 1.7.0 2026-08-04, 1.8.0 09-04, 1.9.0 10-09, 1.10.0 12-18 (https://api.github.com/repos/mui/base-ui/releases). 1.0.0 stable existed by Apr 2026 (1.4.0 on Apr 13). Roughly monthly to bi-monthly minors | VERIFIED RAC 1.21.0 2026-09-04, 1.22.0 10-09, 1.23.0 12-02 (https://api.github.com/repos/adobe/react-spectrum/releases). Roughly monthly to bi-monthly |

Note: Base UI package is larger on disk than RAC package, but RAC's real footprint includes react-aria + react-stately + @internationalized (INFERRED, not measured). Disk size is not bundle size; do not compare without a bundler measurement (PROPOSED spike item).

## 2. Component evidence

### Dialog / Alert Dialog
Base UI (https://base-ui.com/react/components/dialog, https://base-ui.com/react/components/alert-dialog.md)
- VERIFIED anatomy: Root, Trigger, Portal, Backdrop, Viewport, Popup, Title, Description, Close. Separate `alert-dialog` subpath with the same part list (role of popup not stated in fetched page).
- VERIFIED controlled: open/defaultOpen/onOpenChange(open, eventDetails with reason, cancel()); triggerId, handle (`Dialog.createHandle()`) for detached triggers; actionsRef (close, unmount).
- VERIFIED focus: `initialFocus` (false/true/ref/function; default first tabbable, popup itself on touch), `finalFocus` (default trigger/previously focused). `modal` true | false | 'trap-focus'.
- VERIFIED portal: `Dialog.Portal container` accepts element, ShadowRoot, ref or null; default `<body>`; container must exist on the client under SSR. This is the documented mechanism for a theme-scope container (per-Portal prop, no global provider found).
- VERIFIED styling: data-open/closed/nested/nested-dialog-open/starting-style/ending-style; CSS var `--nested-dialogs`; `render` prop and className/style as state functions.
- VERIFIED form: no dedicated API; plain controlled example. Limitation: no gestures/snap points (use Drawer).
- UNKNOWN: alert-dialog role="alertdialog" and outside-press default behavior (not in fetched pages).
RAC (https://react-aria.adobe.com/Modal.md)
- VERIFIED anatomy: DialogTrigger > ModalOverlay > Modal > Dialog (Heading slot=title, Text slot=description, Button slot=close). `Dialog role` = "dialog" | "alertdialog" (default dialog).
- VERIFIED controlled: isOpen/onOpenChange on Modal/ModalOverlay; DialogTrigger isOpen/defaultOpen/onOpenChange. isDismissable (default false), isKeyboardDismissDisabled, shouldCloseOnInteractOutside.
- VERIFIED focus: returns to previously focused element; `restoreFocus` ref/function; focus waits for entry animation (`isEntering`).
- VERIFIED portal: Modal.tsx declares `UNSTABLE_portalContainer?: Element` marked `@deprecated - Use a parent UNSAFE_PortalProvider` (https://raw.githubusercontent.com/adobe/react-spectrum/main/packages/react-aria-components/src/Modal.tsx). Docs page https://react-aria.adobe.com/PortalProvider.md: `UNSAFE_PortalProvider` (from `@react-aria/overlays`) with `getContainer`; applies to Modals, Popovers, Toasts, Tooltips. Page warns some portal locations may break styling/a11y, recommends body/app root. The Modal doc page does not mention it.
- VERIFIED styling: data-entering/data-exiting, render-prop className/style, `render`. CSS vars in examples are app-defined, not an API.
- UNKNOWN: SSR notes specific to Modal (none in fetched page).

### Select
Base UI (https://base-ui.com/react/components/select)
- VERIFIED anatomy: Root, Label, Trigger(Value, Icon), Portal, Backdrop, Positioner, Popup, ScrollUp/DownArrow, Arrow, List, Item(ItemText, ItemIndicator), Group/GroupLabel, Separator; v1.10 adds FilterProvider, Input, Clear, Empty (filterable select; https://base-ui.com/react/overview/releases/v1-10-0.md, labeled preview).
- VERIFIED: value/defaultValue/onValueChange, open/onOpenChange, `multiple`; typeahead on closed trigger; `name`, `form`, `required`, `inputRef` (hidden input); Portal `container` prop; positioner CSS vars --anchor-width, --available-height, --transform-origin etc.; many data-* (data-popup-open, data-selected, data-highlighted, data-placeholder, field validity attrs).
- VERIFIED generics: `Select.Root.Props<Value, Multiple>`. Limitation: need a null item to clear when placeholder used; `alignItemWithTrigger` disabled for touch/filterable.
- UNKNOWN: exact FormData serialization of multiple values (not mentioned in fetched page).
RAC (https://react-aria.adobe.com/Select.md)
- VERIFIED: Select > Label, Button(SelectValue), Text, FieldError, Popover > ListBox; value/onChange/defaultValue, isOpen; `selectionMode="multiple"` supported; `name` submits item id; isRequired, validate, validationBehavior native|aria; `form`; `--trigger-width`; data-placeholder/data-pressed; generics `Select<T, M extends 'single'|'multiple'>`; localized default placeholder.
- NOT mentioned in fetched page: keyboard behavior, virtualization, portal container (inherited via UNSAFE_PortalProvider through Popover, INFERRED).

### Combobox
Base UI (https://base-ui.com/react/components/combobox; 47k chars unread)
- VERIFIED: async = pattern only (fetch in onInputValueChange, `filter={null}`, keep selected in items, Combobox.Status, aria-busy); multi via `multiple` + Chips/Chip/ChipRemove (consumer must supply SR strings); groups via Group items + Collection; `virtualized` + `useFilteredItems()` with e.g. @tanstack/react-virtual; `createItems`; controlled value/inputValue/open; name/form/required/itemToStringValue; generics `Combobox.Root.Props<Value, Multiple, Item>`.
- VERIFIED creatable: NOT supported: "Combobox does not allow free-form input"; Autocomplete allows free-form text (https://base-ui.com/react/components/autocomplete.md). Creating items would be consumer-built (INFERRED: add a synthetic "Create X" item).
- VERIFIED recent churn in Combobox fixes every release 1.4 to 1.10 (https://raw.githubusercontent.com/mui/base-ui/master/CHANGELOG.md): maturity signal (INFERRED).
- UNKNOWN: Portal container prop on Combobox.Portal (not visible in truncated fetch; assumed same as other Portals, INFERRED).
RAC (https://react-aria.adobe.com/ComboBox.md)
- VERIFIED: value/onChange + inputValue/onInputChange (both must be updated by consumer); multiple via `selectionMode="multiple"` + ComboBoxValue; sections via ListBoxSection; `allowsCustomValue` (free text; formValue then text); "Create" item via item onAction example; `allowsEmptyCollection`; menuTrigger input|focus|manual; `name`, `formValue` key|text, validation; generics `ComboBox<T, M>`.
- Async: only referenced as ListBox feature ("asynchronous loading"); virtualization not mentioned on page (RAC has a Virtualizer elsewhere; not fetched: UNKNOWN here).

### Date Range Picker
Base UI: VERIFIED none shipped. llms.txt lists no Calendar/DatePicker/DateField (https://base-ui.com/llms.txt); src dirs contain none (https://api.github.com/repos/mui/base-ui/contents/packages/react/src). VERIFIED partial scaffolding: package.json exports `internals/temporal` and `internals/temporal-adapter-date-fns`, optional peers date-fns/@date-fns/tz. Umbrella issue #1709 open: Calendar PR #1973 merged (closed, scope: temporal) but not public; Range Calendar, Date/Time Fields planned; Date Picker and Date Range Picker "to be decided"; Dec 2025 maintainer said Calendar expected Q1 (2026), not confirmed delivered; Nov 2026 comment speculating a paid "Plus" tier is unconfirmed speculation (https://github.com/mui/base-ui/issues/1709). Consumer must therefore build calendar grid, range selection, date fields, popover composition, locale/calendar-system and a11y themselves, or use a third-party lib (PROPOSED).
RAC (https://react-aria.adobe.com/DateRangePicker.md): VERIFIED complete: DateInput slots start/end, RangeCalendar in Popover; value/onChange/defaultValue, isOpen; min/maxValue, isDateUnavailable(date, anchor), allowsNonContiguousRanges, granularity, zoned values, hourCycle, maxVisibleMonths, commitBehavior, firstDayOfWeek; I18nProvider calendar override, createCalendar; startName/endName (ISO 8601 strings); validation. Keyboard, RTL, presets: not mentioned in fetched page. Uses @internationalized/date (separate value types, consumer must convert to Date/Temporal).

### Tooltip
Base UI (https://base-ui.com/react/components/tooltip): VERIFIED Provider/Root/Trigger/Portal/Positioner/Popup/Arrow/Viewport; Provider delay/closeDelay/timeout(400ms); Trigger delay 600ms default; open on hover or focus; close reasons escape-key, outside-press, trigger-press; disabled on touch; docs say tooltips are visual-only, trigger needs matching aria-label; Portal container prop; handles for detached triggers; data attrs and CSS vars as listed on page.
RAC (https://react-aria.adobe.com/Tooltip.md): VERIFIED TooltipTrigger > Trigger + Tooltip(OverlayArrow); warmup/cooldown global behavior; instant on focus; not shown on touch (suggests PreviewTrigger/Popover); isOpen/defaultOpen/onOpenChange on Tooltip; data-placement/entering/exiting. delay/closeDelay props and Escape: not mentioned in fetched page. Portal via UNSAFE_PortalProvider (listed as covering Tooltips).

## 3. Cross-cutting
- Theme scope on portalled content. Base UI: VERIFIED per-Portal `container` (element/ShadowRoot/ref); needs repeated passing or a wrapper that reads a context (PROPOSED wrapper). RAC: VERIFIED `UNSAFE_PortalProvider getContainer` covers Modal/Popover/Toast/Tooltip in one place, but name is UNSAFE_ and docs caution. Alternative both: put theme attribute on `<html>`/body, or set it on the portal container (PROPOSED).
- Forms. Base UI: VERIFIED Form/Field, hidden inputs, `errors` prop, validationMode (https://base-ui.com/react/handbook/forms.md). RAC: VERIFIED native validationBehavior default, name/form props.
- SSR. RAC: VERIFIED SSRProvider unnecessary on React 18+ (https://react-aria.adobe.com/SSRProvider.md). Base UI: VERIFIED portal container must exist on client; v1.10 hydration mismatch fixes for Meter/Progress/Slider; no dedicated SSR page fetched (UNKNOWN).
- React versions. Base UI: 17/18/19. RAC: 16.8 to 19; test utils need React 18+.
- i18n/RTL. RAC: VERIFIED 30+ languages claim, 36 locales listed, I18nProvider, lang/dir guidance, mirrored layouts (https://react-aria.adobe.com/quality.md). Base UI: VERIFIED `direction-provider` export exists; accessibility page does not mention i18n/RTL; no built-in localized strings (Combobox chips require consumer-supplied labels); RTL fixes appear in 1.5.0 changelog only.
- A11y/testing claims. Both claim WAI-ARIA APG, screen-reader/browser testing. RAC lists specific SR/browser pairs (VoiceOver, JAWS, NVDA, TalkBack). Base UI states generically "tested across a wide range of browsers, devices, platforms, screen readers". RAC ships `@react-aria/test-utils` (Select, ComboBox, Dialog via Modal/Popover; not Tooltip/DatePicker). Base UI test utilities: UNKNOWN.
- Styling hooks. Base UI: data attributes plus `render` and state-function className/style; few documented CSS vars (positioner). RAC: render props, data-attributes, `className` default `react-aria-*`, `--trigger-width`.

## 4. Ecosystem verifications
1. shadcn/ui default primitive layer: VERIFIED changelog entry "Base UI as the Default" (July 2026): new projects use Base UI by default; Radix remains fully supported, not deprecated; `shadcn init -b radix` to choose Radix; React Aria also offered for some components (Oct 2026 entry: "available for Base UI, React Aria and Radix across all eight styles"). Sources: https://ui.shadcn.com/docs/changelog and https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default. Entry cites Base UI 1.6.0 and 6M+ weekly downloads (as stated by shadcn; not independently checked).
2. Radix Primitives maintenance: VERIFIED active as of fetch day: repo not archived, pushed 2026-12-23, README description "maintained by WorkOS", 173 open issues, MIT (https://api.github.com/repos/radix-ui/primitives); recent commits 2026-12-22/23 by Chance Strickland and others (tooltip, popover, tabs, DismissableLayer fixes). `radix-ui` npm latest 1.9.1 (https://registry.npmjs.org/radix-ui). GitHub Releases list was empty (releases not published there; changelog location UNKNOWN). No official "maintenance mode" statement found in what was fetched; UNKNOWN whether one exists elsewhere.
3. MUI post: the post is titled "MUI Update: What we've been working on (and why)", Jan 1 2026, at https://mui.com/blog/2026-and-beyond/ (the title "Material UI in 2026 and beyond" did not match; URL guessed from blog index returned 404 for the other slug). VERIFIED quotes: "Pigment CSS remains in alpha phase and is currently on hold."; "Base UI is where we are concentrating our foundational work going forward."; MUI Base "has been deprecated and replaced by Base UI"; "Base UI is a major area of focus this year." Post does not mention Base UI Calendar/pickers or paid tiers; MUI X (including Date and Time Pickers) is where advanced components live. CORRECTION candidate: earlier claim attributed to "Material UI in 2026 and beyond" should cite this post.
4. Base UI roadmap/gaps: VERIFIED no roadmap page (base-ui.com/react/overview/roadmap 404; About page states no roadmap). Known gaps: no Calendar/DatePicker/DateRangePicker (above); Combobox no free-form; no built-in i18n strings; Listbox, Password Field and Select filtering new in 1.10 (preview). UNKNOWN: whether Calendar will ship as paid; commercial plans.

## 5. Comparison table

| Criterion | Base UI | RAC |
|---|---|---|
| Dialog | VERIFIED full, handles, nested | VERIFIED full, role alertdialog |
| Alert Dialog | VERIFIED separate subpath; role UNKNOWN | VERIFIED via Dialog role |
| Select | VERIFIED single/multi, filterable preview | VERIFIED single/multi |
| Combobox async | VERIFIED pattern only | VERIFIED via collection loading (details UNKNOWN) |
| Combobox multi | VERIFIED chips (consumer-supplied labels) | VERIFIED ComboBoxValue |
| Combobox groups | VERIFIED | VERIFIED |
| Combobox virtualization | VERIFIED via external lib | UNKNOWN (not on page) |
| Combobox creatable | VERIFIED unsupported; build via item | VERIFIED allowsCustomValue + Create item |
| Date Range Picker | VERIFIED absent; planned scaffolding | VERIFIED complete |
| Tooltip | VERIFIED | VERIFIED |
| Portal container | VERIFIED `container` prop per Portal | VERIFIED UNSAFE_PortalProvider (UNSTABLE prop deprecated) |
| Native forms | VERIFIED hidden input, Form/Field | VERIFIED name/form/validation |
| SSR | INFERRED OK (notes thin) | VERIFIED no provider on React 18+ |
| React support | VERIFIED 17-19 | VERIFIED 16.8-19 |
| i18n/RTL | VERIFIED thin (DirectionProvider; no strings) | VERIFIED strong (30+ langs, I18nProvider) |
| Test utils | UNKNOWN | VERIFIED @react-aria/test-utils (partial) |
| Package size (unpacked) | VERIFIED 11.1 MB, 5 deps | VERIFIED 7.4 MB, 8 direct deps |
| Bundle cost per component | UNKNOWN | UNKNOWN |
| License | VERIFIED MIT | VERIFIED Apache-2.0 |
| Maintainer | VERIFIED MUI team | VERIFIED Adobe |
| Cadence | VERIFIED ~monthly | VERIFIED ~monthly |
| Momentum | VERIFIED shadcn default (Jul 2026) | VERIFIED offered by shadcn as an option |

## 6. UNKNOWNs and blockers
- Bundle/import cost per component: no installs or bundling permitted this pass.
- RAC transitive dependency count; RAC keyboard docs for Select/ComboBox/DateRangePicker (pages did not mention; likely on hook docs).
- RAC Virtualizer / async-loading details for ComboBox; RAC Dialog page (`Dialog.md`) not in llms.txt; Dialog covered via Modal.
- Base UI Alert Dialog role and default dismissal; Combobox Portal container prop (truncated fetch); FormData shape for multi Select/Combobox.
- Base UI commercial/Plus plans for Calendar (speculative comment only).
- Radix: no release list or maintenance statement retrieved (GitHub releases empty).
- GitHub raw paths `packages/react-aria-components/docs/*.mdx` and `@react-aria/overlays/src/Overlay.tsx` returned 404; used react-aria.adobe.com/*.md instead. Not retried.
- Transient classifier failure on two fetches; retried once successfully.
