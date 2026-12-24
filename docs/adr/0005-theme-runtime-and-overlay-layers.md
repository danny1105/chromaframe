# ADR 0005: Theme runtime and overlay layers (E02-S04)

**Status: ACCEPTED by the owner** after the merge of PR #3 (2026-12-24). The owner approved the approach and the increment sequence with the corrections recorded here (D42). **Amendment 1 (2026-12-24, owner decision, D43):** browser verification showed that a nested layer inside its parent's layer does not stack a nested scope's overlays above ancestor overlays opened later, so layers are body-level siblings ordered after their parent's layer (section 5). It defines the runtime half of ADR 0003 (provider, mode resolution in code, nested scopes, SSR) and the overlay-layer contracts that decision D32 deferred. It reopens nothing: tokens are ADR 0003, the headless foundation is ADR 0002, CI is ADR 0004. Evidence labels: APPROVED, PROPOSED (a contract this ADR asks the owner to accept), INTENDED (a property the design aims for that is not yet verified), MEASURED, DOCUMENTED, SOURCE-READ, JUDGMENT, UNKNOWN. No hydration, browser or accessibility guarantee is claimed beyond the evidence cited.

## 1. Approved inputs (not reopened)
| Input | Source |
|---|---|
| Scope = element with `data-cin-theme` and `data-cin-mode`; every scope declares the complete token contract; no leakage across themes; a nested scope resolves its own mode | ADR 0003 section 4 |
| Mode resolution: explicit `mode`, then consumer `preferredMode`, then the theme's `defaultMode`; `system` resolved by CSS; persistence optional and consumer-owned; no shipped blocking script, no inline styles or scripts | ADR 0003 sections 5-6 |
| React Aria Components foundation; no swappable abstraction; `UNSAFE_PortalProvider` behind one internal module, never public, no stability claim; exact compatible pins; duplicate-instance detection; behavioural regression tests | D30, D31, ADR 0002 |
| Root-level themed layers in `document.body`, a nested scope's layer a later sibling of its parent's layer in the body (amendment 1), carrying the scope attributes and token overrides; inherited CSS is not assumed to reach layers | D32 as amended by D43; portal feasibility summary (MEASURED) |
| `CinemaProvider`, `useCinema()`, manifest-based `theme` prop, typed semantic token overrides; six development dependencies approved in principle; two temporary demo themes; squash merges by the owner | D42 |

## 2. Public API (PROPOSED)
```ts
type Mode = 'light' | 'dark' | 'system';
interface ThemeManifest { readonly id: string; readonly modes: readonly ('light' | 'dark')[]; readonly defaultMode: 'light' | 'dark'; }

<CinemaProvider theme mode? preferredMode? onModeChange? tokens? className? style? children />
useCinema(): { theme: ThemeManifest; mode: Mode; setMode(mode: Mode): void }
```
`CinemaProvider` is the epic's name; there is no `ThemeProvider` alias. The `Cinema` prefix is provisional with the project name (E01-S03). Nothing else is public: `resolveMode`, the layer context and `LayerPortal` are internal. Not in the first slice: `useResolvedMode`, density, `dir` and locale, a document-level scope (attributes on `<html>`); each is added when a component needs it.

**Manifest.** The runtime needs `modes` and `defaultMode`, which exist today only inside generated CSS. A theme module exports a small manifest beside its palette data. The main entry re-exports manifests only, never palette data. The CSS is imported separately (`chromaframe/themes/<id>.css`); every theme the app may switch to has its CSS loaded up front. Switching is an attribute change and loads nothing.

**Terms.** *Requested mode*: the first usable candidate from the inputs below. *Effective mode*: the value `resolveMode` writes to `data-cin-mode`, always `light`, `dark` or `system`. `useCinema().mode` is the effective mode. The requested mode is not exposed: it differs from the effective mode only when a value is unsupported or absent, and no component needs the difference.

**Inputs and precedence (preserves ADR 0003 section 5).** `resolveMode(manifest, { mode, preferredMode })` is a pure function with no React import and the only implementation of that section. The provider supplies `mode` as: the `mode` prop if defined; otherwise the runtime selection (state set by `setMode`); otherwise undefined. `preferredMode` is passed as given. The runtime selection is the uncontrolled form of `mode` and takes its place in the order: explicit or selected, then `preferredMode`, then `defaultMode`.
- **`preferredMode` is a reactive input, not an initial value.** It is re-read on every render as the second candidate. It is never copied into state. A consumer that restores from `localStorage` after mount passes it then; the attribute changes after hydration (a visible flash, which ADR 0003 already attributes to such consumers). Once the user has selected a mode (uncontrolled), the selection outranks later changes to `preferredMode`.
- **Controlled** means `mode !== undefined`. **`setMode(m)`, controlled:** state does not change; `onModeChange(m)` is called; the consumer decides whether to change `mode`. **Uncontrolled:** the selection state is set to `m`, then `onModeChange(m)` is called. In both cases the callback is called from the event path, never from a state updater or render, so React StrictMode does not double-call it (INTENDED, tested). It is called on every valid call, with no deduplication; an invalid value is ignored with a development warning. Switching between controlled and uncontrolled warns in development; the selection state is not updated while controlled.
- **`system`.** Requested on a two-mode theme, the effective mode is `system` and CSS resolves it through `prefers-color-scheme` (ADR 0003 section 5); JavaScript does not resolve it, so `useCinema().mode` can be `system`. Requested on a one-mode theme, the effective mode is that theme's mode.
- **Theme change with an unsupported requested mode.** The theme change only re-runs resolution. An unsupported candidate is skipped per ADR 0003, so the next candidate (`preferredMode`) and then the new theme's `defaultMode` apply. The runtime selection is kept, never rewritten by resolution, and `onModeChange` is not called by a theme change. Switching back to a theme that supports the selection restores it. A skipped explicit value logs one development warning per provider per (theme id, value).
- **`useCinema()` outside a provider throws** an error in every build ("must be used inside a CinemaProvider"). Components that only consume tokens need no runtime provider but are unthemed outside a scope, because the tokens exist only inside one. Overlay components require a provider and throw the same error (section 5).

**Scope element.** One `div` with the two attributes, the class `cin-scope`, `className`, `style` and the token overrides. `cin-scope` (layer `cin.components`) sets the page surface, primary text color and body font from tokens. A nested provider renders its own `div`. React 18.2 compatibility: `Context.Provider` rather than `<Context value>`, no `use`, no ref-as-prop. The provider file carries `'use client'`; a build check asserts that the directive survives into `dist` (JUDGMENT).

## 3. Token overrides (PROPOSED)
`tokens?: Partial<Record<TokenName, string | undefined>>`. A key maps to the custom property `--cin-<key>` (`color-surface-page` becomes `--cin-color-surface-page`).
- **Application.** Written as inline custom properties on the scope element, after `style`, so `tokens` wins over a same-named property in `style`. Mirrored onto the scope's layer.
- **Removal.** A key that is absent or `undefined` is removed from both the scope and the layer, so the theme value applies again. The layer is updated imperatively and removes properties it no longer has.
- **Precedence.** `tokens`, then `style`, then the theme's `@layer cin.tokens` block. Inline declarations beat layered ones (DOCUMENTED cascade behavior; the unit test checks the DOM, the browser check confirms computed values).
- **Propagation.** Overrides are per scope. They are not inherited by a nested scope, because a nested scope's block declares the complete contract, and declared values beat inherited ones, including for a nested scope of the same theme. A nested scope that wants an override passes its own. The layer mirrors only `tokens`, not `style` or `className`. A `--cin-*` property placed in `style` reaches the scope but not its layer.
- **No validation.** Runtime overrides are not covered by the build-time gamut check or the contrast contract (ADR 0003, E02-S03), which validate theme sources only. The value is not parsed; an invalid value makes the dependent declaration invalid at computed-value time. **The consumer is responsible for the contrast, gamut, forced-colors and increased-contrast behavior of any value they override.**

## 4. SSR and hydration (PROPOSED; hydration result UNKNOWN until tested)
- Attributes and the scope `div` come from props only. Server HTML and the first client render are meant to be identical (INTENDED); no `matchMedia`, storage or `window` read happens during render.
- No layer exists on the server or in the first client render; layers add no server markup.
- A cookie-persisting consumer reads the cookie on the server and passes `preferredMode`. A `localStorage`-only consumer cannot be correct before hydration (ADR 0003).
- Evidence plan: `renderToString` plus `hydrateRoot` in jsdom with an `onRecoverableError` collector. jsdom is not a browser, so the result is labeled accordingly. Real-browser hydration and layout shift stay with E04-S06 (UNKNOWN).

## 5. Overlay layers (PROPOSED; provisionally accepted by the owner)
**Ownership.** Each `CinemaProvider` owns one `div[data-cin-layer]`, created in an isomorphic layout effect and appended to `scopeElement.ownerDocument.body`. It is published through context and removed in the effect cleanup. Effects run child first, so a nested provider waits until its parent has created its layer (state) and only then appends its own; the nested layer is therefore a later sibling of its parent's layer, never inside it (amendment 1). Until then it has none.
- **Mirror.** The layer carries `data-cin-theme`, `data-cin-mode`, `data-cin-layer`, the class `cin-layer` (sets `color` and `font-family` from tokens) and the `tokens` overrides, and is updated whenever the scope's change. It receives no consumer `className` or `style`, so a consumer cannot accidentally give it a stacking context or clip.
- **Gating.** Overlay components render their portaled part through one internal `LayerPortal`, which renders nothing until the layer exists, and throws outside a provider. Consequences: no overlay is ever portaled to an unthemed `body`; a `defaultOpen` overlay appears one commit after mount and not in server HTML.
- **No registry, no global state, no overlay manager.** The context chain locates the layer. A registry would be added only if the browser checks below show a need.
- **Unmount.** Cleanup removes the layer; portal content is React-owned, so it unmounts with the provider. Cleanup of layers and portals after a normal unmount was MEASURED in the feasibility prototype; unmount **while an overlay is open**, StrictMode and multiple roots were never exercised (UNKNOWN). Focus restoration after such an unmount is UNKNOWN and not promised.

**Avoiding clipping and unwanted stacking contexts.** Layers are children of `body`, outside the application tree, so an app container's `overflow`, `transform` or `z-index` cannot clip or re-parent them (MEASURED for root-level layers: no clipping, no transform offset). The layer itself must create neither a containing block nor a stacking context: the intended style is `display: contents`, with no `position`, `z-index`, `transform`, `filter`, `contain`, `will-change`, `opacity`, `isolation`, `overflow` or `clip-path`. A `display: contents` element has no box, so a `z-index` on it would not apply anyway. Whether Chromium, Firefox and WebKit all behave this way for `position: fixed` and `position: absolute` descendants was not recorded in the feasibility work. The lab check measured it in Chromium: `display: contents` with zero-size boxes, a fixed overlay at its viewport coordinates and an absolute overlay at its document coordinates inside a transformed `overflow: hidden` ancestor, and no clipping. Firefox and WebKit are UNKNOWN. If it fails in one, the fallback is a plain static block with the same restrictions; that choice is made on evidence.

**Intended stacking.** Provider-layer ordering (rules 2 to 4 below) is MEASURED in Chromium by the lab check (2026-12-24, after amendment 1); Firefox and WebKit are UNKNOWN. Stacking of modal and popover parts inside one scope (for example the modal underlay against popover z-indexes) is a different question, validated during React Aria integration in increment 6. All overlay content competes in the root stacking context, because layers add none. The ordering rules, strongest first:
1. An overlay's own `z-index` (DOCUMENTED: RAC popovers set inline `z-index: 100000`; whether the modal underlay sets one is UNKNOWN).
2. At equal `z-index`, DOM order. Within one layer, portal content is appended when it mounts, so the later-opened overlay is on top. A popover opened from inside a dialog belongs to the same scope's layer and so is above it.
3. Nested scopes (amendment 1): every layer is a child of the body, and a nested layer is appended after its parent's layer, so a nested scope's overlay is above every ancestor scope's overlays that share a z-index, whichever overlay opened last. The first design put the nested layer inside its parent's layer; the lab check (Chromium) showed an ancestor overlay opened after the nested provider mounted painted above the nested overlay, because overlay content is appended when it opens, after a layer created at mount.
4. Sibling providers, and providers in separate React roots: layers are ordered by creation, not by open order, and the roots do not coordinate (a nested layer is created after its parent's, so it is above it; its position against an unrelated scope's layer also follows creation order). Because a nested provider waits one render pass for its parent's layer, providers mounted in the same commit get their layers ordered by depth, then tree order: a nested layer sits above a top-level sibling's layer mounted alongside it (MEASURED: in the lab the nested overlay was above the sibling's in both open orders). Providers mounted in different commits are ordered by mount time. A later-created sibling's overlays are above an earlier one's at equal z-index. Two overlays from sibling scopes can overlap only when both are open; modal overlays make the page behind them inert, so this is expected to be rare. This is a documented limit, not a guarantee, and is revisited only if the browser checks or a component story show a concrete problem.
5. Application content with a higher z-index than the overlays (or in its own stacking context) can cover them; layers do not claim to sit above arbitrary application z-indexes.

## 6. React Aria integration (PROPOSED; implements ADR 0002 controls; pins retained)
- `src/internal/portal-host.tsx` is the only file that imports `UNSAFE_PortalProvider`; it provides `getContainer={() => layer}` through `LayerPortal`. It is not exported from `src/index.ts`. A test fails if `UNSAFE_` appears in any other source file or in `dist/index.d.ts`.
- **Pins:** `react-aria-components` 1.23.0 and `react-aria` 3.54.0, exact, both in `dependencies` (RAC 1.23.0 depends on exactly `react-aria` 3.54.0; `UNSAFE_PortalProvider` is exported by `react-aria`). Upgrades are separate PRs that rerun the regression tests and record migration notes.
- **Duplicate copies.** `scripts/check-react-aria-dedupe.mjs` fails when `node_modules` holds more than one physical directory for `react-aria`, `@react-aria/utils`, or any other `@react-aria/*` or `@react-stately/*` package (`npm ls` version equality is not enough: ADR 0002). It runs in CI and later in the packed-package fixtures (E04-S05). A consumer's own React Aria copy does not affect our layers, but consumer-written RAC overlays are not themed by them.
- Components use RAC directly; no other React Aria API is wrapped.

## 7. Verification plan
Automated tests show the behaviour of the cases tested and are not evidence of accessibility conformance.

| Contract | Test | Environment |
|---|---|---|
| Mode resolution, one- and two-mode themes, invalid and unsupported values, `system` | Table-driven unit tests | Node |
| Controlled and uncontrolled, `setMode`, `onModeChange` payload and count, theme change keeping the selection, `useCinema` outside a provider | RTL | jsdom |
| Token override application, removal, precedence, no nested inheritance | RTL (DOM) plus browser (computed values) | jsdom, browser |
| SSR and hydration | `renderToString`, `hydrateRoot` with an error collector | jsdom |
| Layer lifecycle, nesting, mirroring, cleanup, StrictMode, multiple roots | RTL and a plain `createPortal` fixture | jsdom |
| React Aria placement, dedupe, `UNSAFE_` isolation | RAC Modal and Popover through `LayerPortal`; scripts | jsdom, Node |
| **Browser verification** (focused, in a real browser against the demo): nested modal and popover stacking; simultaneous overlays from separate sibling scopes; theme and mode switching while an overlay is open, and token-override propagation into layers; provider unmount with an open overlay; StrictMode lifecycle and layer cleanup; multiple React roots; `display: contents` behaviour for fixed and absolute descendants; RAC underlay and `z-index` behaviour | Demo page, computed-style and geometry assertions | Chromium first; Firefox and WebKit when available |

The browser mechanism is Playwright against the demo build. Playwright is not among the approved dependencies, so adding `@playwright/test` is a separate dependency proposal in the layers increment. Until it is approved, the same checks run manually from the retained feasibility workspace's Playwright against the demo and are recorded as MEASURED with browser versions. Any claim of StrictMode or multiple-root safety waits for those results.

## 8. Dependencies and demo
- **Increment 1** adds only the approved development dependencies for jsdom and component testing: `vite`, `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/dom`, `@testing-library/user-event`. Versions evaluated in the feasibility workspace are candidates, not decisions. Before the install command is given to the owner, the registry is queried for each exact version's existence, Node `engines`, peer dependencies and the mutual compatibility of the set. No version is upgraded automatically; the owner runs the install. The harness scope is not extended (no Playwright, axe or browser mode; E04-S03 owns those).
- **Demo themes.** Two temporary development themes under `demo/`, not production themes and not cinematic: they use the real 31-token contract, are built by `build-tokens` with the real gamut and contrast validators, and produce generated CSS. They are unpackaged (`files` is `["dist"]`), unexported, never under production theme discovery, named `demo-*`, and marked "temporary development theme" in their source. They exercise theme switching, mode switching, nested scopes and computed token values; no additional components and no polish. E03 replaces them.

## 9. Consequences
- A few hundred lines of runtime plus one small internal module. No generalized overlay framework, registry, z-index scale or global state.
- `defaultOpen` overlays are not in server HTML and appear after mount.
- Every switchable theme's CSS must be loaded up front; there is no lazy theme loading.
- Runtime overrides can break contrast and gamut by design; responsibility sits with the consumer.
- Sibling-scope overlay order is creation order, a documented limit.
- Hydration, `display: contents`, RAC underlay z-index, StrictMode, multi-root and unmount-while-open results remain UNKNOWN until their increments run.

## 10. Acceptance
This ADR is `Accepted` only when the owner says so. A later change to an accepted section needs a superseding ADR (Governance 4).
