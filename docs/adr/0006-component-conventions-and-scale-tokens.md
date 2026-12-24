# ADR 0006: Component conventions and global scale tokens (E05-S01)

**Status: ACCEPTED PROVISIONALLY by the owner (2026-12-24).** The stacking ladder in section 4 is explicitly provisional and is verified against real nested-overlay interactions during the Dialog, Select and Tooltip PRs; any amendment lands with that PR. Implementation of the first-slice components (E05, E07-S06) cannot start until this ADR is Accepted. It binds the first slice only (Button, Text and Heading, Input and TextField, Dialog, Select, Tooltip); later components follow it unless an ADR amends it. This ADR is numbered 0006 because 0005 was used for the theme runtime; the epic's earlier "ADR 0005" and "ADR 0006" labels for E05-S01 and E06-S01 are superseded (E06-S01 is deferred).

## 1. Approved inputs (not reopened)
| Input | Source |
|---|---|
| React Aria Components is the headless foundation; wrappers add styling and a small typed API, not an abstraction layer | D30, ADR 0002 |
| Three token tiers: themes declare semantic tokens only; component tokens are private mappings in `cin.components` that reference semantic tokens; `--cin-` prefix; cascade layers `cin.tokens` and `cin.components` | ADR 0003 |
| Overlays portal into the provider's layer through the private `PortalHost`; the layer carries the scope's theme, mode and overrides | ADR 0005 |
| System font stacks first; spacing and type scales are global, theme-independent tokens; the playground consumes the public API only; each component PR ships exports, types, states, keyboard and accessibility behaviour, tests and a playground example | Owner, 2026-12-24 |
| The first milestone is a usable development preview, not a production-readiness claim | Owner, 2026-12-24 |

## 2. Public API shape
- **Named exports from the package entry**, one explicit export line per component and its props type (`Button`, `ButtonProps`). No `export *`. Nothing internal is exported.
- **One directory per component:** `src/components/<name>/` holding `<Name>.tsx` (starts with `'use client'`), `<name>.css`, and `index.ts`. CSS is assembled into `dist/styles.css` by the existing build.
- **Props:** a component accepts the React Aria Components props of the element it wraps, plus a small set of Cinema props (`variant`, `size`). Function-valued `className` and `style` and render-prop `children` are supported wherever React Aria Components supports them for the wrapped element: our prop types are React Aria's, and each component forwards them and keeps its own class (`cin-<component>`) alongside any consumer class. Each component PR tests this for its own element, and composes the class locally; no shared merge helper or abstraction is added until a real component needs one. Class order in the attribute does not decide precedence, CSS does: library rules sit in `@layer cin.components` at single-class specificity, so unlayered consumer CSS wins regardless of specificity, a consumer layer declared after `cin` wins, and inside one layer the usual specificity and source order apply. React Aria's types therefore appear in our declarations; this is accepted pre-release and revisited before the first public release (E10).
- **Refs:** a component that renders one DOM element forwards its ref with `forwardRef`, because the peer range includes React 18.2. React 19 compatibility is unaffected.
- **Naming of the first slice:** `Button`; `Text` and `Heading`; `Input` (bare control) and `TextField` (label, control, description and error message together); `DialogTrigger` and `Dialog` (modal plus dialog in one component, with a required accessible name); `Select` and `SelectItem`; `TooltipTrigger` and `Tooltip`. Details are fixed in each component's PR.
- **Button variants:** `primary`, `neutral` and `danger`. `danger` is an outline in the danger text and border tokens and is never a filled red, so filled red always means the brand action. Any destructive action (Delete, Discard) uses `danger`, including in examples and the playground; primary is for the safe, intended action.
- **Why props, not compound parts:** the common case needs few moving parts, and every extra export is API we must keep. A compound form is added only when a real use needs it.

## 3. DOM and styling conventions
- **Classes name parts, attributes carry state.** A root class `cin-<component>`, parts `cin-<component>__<part>`. Variants and sizes are `data-variant` and `data-size`. State uses React Aria's attributes (`data-hovered`, `data-pressed`, `data-focus-visible`, `data-disabled`, `data-invalid`, `data-selected`, `data-open`, `data-placeholder`); we never add state classes.
- **Specificity stays low:** one class plus at most one attribute, inside `@layer cin.components`. No `!important`, no ids. Any unlayered consumer rule beats the library.
- **Component tokens** (`--cin-button-*`) exist only where a value is reused across states. A theme never defines one (ADR 0003).
- **Focus (resolves the open E05 item):** `:focus-visible` is drawn with `outline`, not `box-shadow`, so forced-colors and increased-contrast keep it: `outline: var(--cin-focus-ring-width) solid var(--cin-color-focus-ring); outline-offset: 2px`. The offset is required, because the contrast contract only guarantees the ring against surfaces and not flush against a filled action. Outlines are never removed without this replacement.
- **No animation in the first slice.** Nothing depends on motion, so reduced-motion mapping (E02-S05) is additive later.
- **Disabled controls** use `data-disabled` and the disabled text and surface tokens, and stay legible. They are exempt from contrast pairs, as the contract states.

## 4. Global scale tokens (amends ADR 0003 section 7)
ADR 0003 allowed global, theme-independent token sets for motion and density only. This ADR adds spacing, type, sizing and stacking. They are fixed CSS custom properties in `styles/tokens/scale.css` (layer `cin.tokens`, on `:root`, so layers and portals inherit them), are not generated, and a theme neither declares nor overrides them. A consumer overrides them with ordinary CSS.

| Group | Tokens (rem unless stated) |
|---|---|
| Space | `--cin-space-1` 0.25, `-2` 0.5, `-3` 0.75, `-4` 1, `-5` 1.5, `-6` 2, `-7` 3, `-8` 4 |
| Type size | `--cin-text-xs` 0.75, `-sm` 0.875, `-md` 1, `-lg` 1.125, `-xl` 1.25, `-2xl` 1.5, `-3xl` 2 |
| Line height, weight | `--cin-leading-tight` 1.2, `-normal` 1.5; `--cin-weight-regular` 400, `-medium` 500, `-semibold` 600, `-bold` 700 |
| Sizing | `--cin-size-control-sm` 2, `-md` 2.5, `-lg` 3; `--cin-border-width` 1px |
| Stacking | `--cin-z-modal` 99000, `--cin-z-popover` 100000, `--cin-z-tooltip` 100100 |

- **Font families** stay per-theme semantic tokens (`font-family-body`, `font-family-heading`). Themes use system font stacks. Webfonts need a separate licence and dependency decision and are out of scope.
- **Stacking ladder (INTENDED, provisional):** modal below popover below tooltip, so a `Select` opened inside a `Dialog`, and a tooltip inside either, paint above their parent. React Aria sets popover `z-index: 100000` inline (MEASURED, increment 6) and sets none on the modal overlay, so the modal gets its own value from our CSS and the popover is left as React Aria leaves it. Whether a tooltip's inline value can be overridden is checked in the Tooltip PR; if not, the ladder is rebased on whatever React Aria sets. This is the Dialog-story item carried from increment 6, and ADR 0005's layer rules are unchanged.
- **Values are provisional** and may change at visual review of the playground; changing one is an edit to one CSS file.

## 5. Interaction, accessibility and forms
- **Every component states and tests** its relevant states (hover, pressed, focus-visible, disabled, invalid, selected, open, placeholder) and its keyboard behaviour, taken from React Aria's documented behaviour. Tests use `@testing-library/user-event` in jsdom. jsdom proves roles, names, attributes, focus movement and keyboard handling; it does not prove layout, contrast rendering or screen-reader output.
- **Names are required by types where the platform requires them** (a `Dialog` needs a title or label; a `TextField` needs a label or `aria-label`). Dev-only warnings follow ADR 0005's pattern.
- **Forms** use React Aria's own `name`, `value`/`defaultValue` and `onChange` semantics and native validation attributes. No form library, no custom validation framework. Invalid state and the error message come from React Aria's `isInvalid` and `validate`.
- **No accessibility conformance claim.** Automated tests are not a WCAG evaluation. Manual screen-reader and High Contrast testing, forced-colors mapping (E02-S05) and axe-based tests (E04-S03, which needs its own dependency approval) stay in their stories.

## 6. Per-component Definition of Done (first slice)
Each component PR contains: public export and its `Props` type; the TypeScript API as decided here; the relevant interaction states; accessibility and keyboard behaviour; tests; a section in the playground that imports only the public entry point (enforced by a test); and its `epic.md` status. A component that cannot meet this within 400 changed lines is split before review, never given an exception.

## 7. Verification plan
| Claim | Method | Status |
|---|---|---|
| Public declarations expose only the listed exports | `dist/index.d.ts` export test per PR | at each PR |
| Playground uses only the public entry | boundary test | PR 3 |
| Stacking ladder holds with real nested overlays (Select inside Dialog, Tooltip inside both, nested scopes) | Chromium lab check, owner-run, as in increment 6; the ladder is amended in that PR if it does not hold | Dialog, Select and Tooltip PRs |
| React 18.2 and consumer builds | E04-S05 | deferred, UNKNOWN |
| Forced colors, increased contrast, screen readers | E02-S05, manual passes | deferred, UNKNOWN |

## 8. Consequences
- Adding a component touches no theme. Adding a theme touches no component.
- The public API is small and explicit, and every export is deliberate.
- React Aria types are visible in our declarations, so a React Aria major upgrade can be breaking; pins are exact (ADR 0005).
- Scale values are shared by all themes, so a theme cannot change density or type size in this phase. Density is reserved (ADR 0003).

## 9. Acceptance
Provisional owner acceptance (2026-12-24) of sections 2 to 6, in particular: the first-slice names, props over compound parts, the outline-based focus ring, the scale and stacking values, and the Definition of Done. PR 5 (Typography with the scale file) may start.
