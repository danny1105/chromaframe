# Portal, theme isolation and overlay layers (E01-S10b evidence summary)

Supports `docs/adr/0002-headless-foundation.md` (portal risk) and the overlay-layer decision D32 in `epic.md`. Labels: MEASURED (Chromium 161, Firefox 162.0.1, WebKit 27.2, React 19.3.1 and 18.3.1; identical across browsers and React versions unless stated), DOCUMENTED, JUDGMENT, UNKNOWN.

## Requirement and fixture
Independently themed subtrees: a scope is an element with `data-cin-theme` (dark or light) whose surface token differs (`oklch(0.26 0.01 260)` dark, `oklch(1 0 0)` light; tokens on `:root` and `[data-cin-theme]`). Overlays tested: Dialog, Select, Combobox, Tooltip in both libraries.

## Three portal strategies (MEASURED)
| Strategy | Result |
|---|---|
| Default portal to `document.body` | Overlays from a dark scope render with the root (light) palette. Document-level theming is not sufficient. Switching theme while open does not restyle. |
| Explicit container inside each scope | Correct palette for simultaneous and nested scopes; theme switching while open restyles immediately. Select (both libraries) and RAC Combobox are clipped by an `overflow:hidden` scope; a CSS `transform` on the scope shifts `position:fixed` dialogs by the scope's offset (measured [64,64] vs [24,24]). |
| Root-level themed layers | Each scope gets a layer element in `document.body` (nested scope: inside its parent's layer) carrying `data-cin-theme` and the scope's token overrides. Simultaneous and nested scopes, token overrides, switching while open, no clipping and no transform offset (dialog [24,24]), focus return, `aria-controls` resolution and cleanup (0 layers and 0 stray portals after unmount) all passed for 4 overlay kinds x 2 libraries x 3 browsers. |

Costs of root-level layers (JUDGMENT): a small layer registry is needed; CSS inherited from intermediate ancestors that are not scopes (fonts, colour, `direction`, custom properties) does not reach the layer and must be re-supplied or declared as supported theme properties; the experiment was not run under StrictMode, multiple application roots, or provider unmount while open (to be covered in the implementing stories).

## Library mechanisms
- Base UI: `container` prop on `Dialog`, `Select`, `Combobox`, `Tooltip` and `Popover` portal parts (also accepts a ref or ShadowRoot). No extra dependency.
- RAC: `UNSAFE_PortalProvider` with `getContainer`, exported by `react-aria` (not by `react-aria-components` 1.23.0); the per-component `UNSTABLE_portalContainer` is marked deprecated in the types. `react-aria-components` 1.23.0 depends on exactly `react-aria` 3.54.0, so ChromaFrame would declare `react-aria` itself at that version.
- Stacking (nested case): RAC popovers set inline `z-index: 100000`; Base UI popups have no default z-index, so an outer popup was covered by later content and ChromaFrame must supply a stacking rule.
- Other scope hidden from assistive technology while open: RAC dialog, select, combobox: yes; Base UI dialog and combobox: yes, select: no; tooltip: no for both.
- Focus: Dialog traps Tab and returns focus to the trigger in both; Combobox and Tooltip are not trapped (expected).

## `UNSAFE_PortalProvider` facts (DOCUMENTED unless noted)
The documentation says the API is `UNSAFE` and some portal locations "may not work with styling, accessibility, or for a variety of other reasons". No stability or semver guarantee, intended audience, rationale for the prefix, or nested-provider statement was found. The implementation resolves `getContainer === null ? undefined : getContainer ?? parentGetContainer` (SOURCE-READ), so nested providers fall back to the parent and `null` clears it. Related history: introduced via a pull request in April 2024 ("UNSAFE portal container using context"); `UNSTABLE_portalContainer` deprecation merged April 2025; an issue reporting an undefined container in one release and one about menu clicks failing inside a web component (closed February 2026). Release version of the introduction and whether `react-aria` is a supported app entry point: not found (UNKNOWN). Risk of a second physical copy of `react-aria` creating a different context: INFERRED, not tested.
