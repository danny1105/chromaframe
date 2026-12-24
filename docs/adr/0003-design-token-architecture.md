# ADR 0003: Design-token and theme architecture (E02-S01)

**Status: ACCEPTED by the owner.** Token architecture is the subject. The overlay-layer contracts (decision D32) are a separate, later ADR, drafted when it blocks E02-S04. Evidence labels: APPROVED (owner decision, source cited), PROPOSED (a contract this ADR asks the owner to accept), DEFERRED, MEASURED, JUDGMENT, UNKNOWN. This ADR adds no dependency and claims no browser, hydration or accessibility result beyond the evidence cited.

## 1. Approved inputs (not reopened)
| Input | Source |
|---|---|
| Plain CSS and custom properties; zero runtime style injection; semantic tokens; theme-independent components; independently consumable theme tokens | D7, ADR 0001 |
| Three source layers that stay separable and import no React in the first two: palette data, semantic tokens, CSS and React consumption | ADR 0001 section 1 |
| Methodology: primitive OKLCH scales, then semantic tokens, then component tokens only where needed; themes override the semantic tier only | Epic section 6 |
| A platform feature is used only if it is on the feature allowlist and Baseline Widely Available; allowlist today: `oklch()`, `color-mix()`, `light-dark()`, cascade layers, `:has()`, container queries (VERIFIED in ADR 0001); everything else is unknown until checked | ADR 0001 section 3 |
| `tsc` plus a small dependency-free script; no bundler; one `@layer cin.tokens, cin.components;` order statement | D29, E01-S11 |
| Cascade layers `cin.tokens` and `cin.components`; exports `./tokens.css` and `./themes/*.css` | E01-S11 |
| Source format: TypeScript modules and a small dependency-free generator. OKLCH authoring and output, sRGB-only gamut, no emitted hex fallbacks. Prefix `--cin-`. Axes: mode, contrast, motion; density reserved | Owner, E02-S01 outline approval |
| Root-level overlay layers carry the scope attributes and token overrides; arbitrary inherited CSS is not assumed to reach them | D32 |
| Accessibility requirements outrank cinematic fidelity; automated tests are never proof of compliance | Governance 6, D19 |

## 2. Tiers and source layout
1. **Primitive**: reference-palette OKLCH scales per theme, with provenance (layer 1).
2. **Semantic**: the contract components consume, named by role (`surface`, `text`, `border`, `action`, `status`, `focus`, `overlay`), never by color (layer 2).
3. **Component**: private mappings, such as `--cin-button-bg: var(--cin-color-action-bg)`, defined once in `cin.components`. They reference semantic tokens only. **A theme never defines a component token, so adding a theme changes no component code.** If a component needs per-theme variation, that variation is a new semantic token, added through an ADR amendment.

Names: `--cin-<category>-<role>[-<variant>][-<state>]`. Theme ids match `[a-z][a-z0-9-]*`. The semantic token list is finalized in E02-S02 together with the first two themes; this ADR fixes categories and rules only. Non-color semantic tokens (radius, shadow, font family) follow the same completeness rule as color.

Source (PROPOSED paths; E02-S02 finalizes): `src/tokens/contract.ts` (token names and types), `src/themes/<id>.ts` (theme data, no React), `scripts/build-tokens.mjs` (generator), provider in a React layer (E02-S04). The generator must stay small, deterministic and dependency-free, and is not a bundler (D29).

**Source format options considered.** A (chosen): TypeScript modules; typed, no new dependency, fits B3. B: DTCG JSON plus Style Dictionary; standard, but adds a dependency and a second build tool. C: DTCG-shaped JSON plus an in-repo generator; portable, untyped. A DTCG export for interoperability stays deferred (E11).

## 3. Theme data and mode support
A theme declares: `id`, `label`, `modes` (a non-empty subset of `light` and `dark`), `defaultMode` (one of `modes`), per-mode primitives and semantic values, and optional contrast-increase overrides per mode.
- **Themes may support one mode or two.** A missing mode is never generated or derived from the other. A single-mode theme is complete as it is.
- **Completeness (generator-enforced, build error otherwise).** For every theme and mode, the semantic block declares every token in the contract and no other. A theme without a complete block does not build.

## 4. Scope contract and nesting
A scope is any element carrying `data-cin-theme="<id>"` and `data-cin-mode="<light|dark|system>"`. Generated CSS, inside `@layer cin.tokens`, has one block per theme and mode: `[data-cin-theme="x"][data-cin-mode="m"] { <every semantic token> }`.
- **No leakage across themes.** Custom properties inherit only when undeclared. Every themed scope declares the complete contract, so a nested scope with another theme or mode never inherits a theme value from its parent. Equal specificity is fine: the nearest ancestor declaration wins by inheritance.
- A nested scope resolves its own mode from its own inputs. It does not inherit the parent's mode implicitly.
- The scope attributes are only valid in combinations the provider produced (section 5). Hand-written unsupported combinations are outside the supported API; the provider warns in development.
- Overlay layers repeat the same two attributes, so the same CSS applies there (D32; details in the overlay ADR).

## 5. Mode resolution (deterministic, pure, no React)
Inputs, all optional: `mode` (explicit configuration), `preferredMode` (a persisted value the consumer supplies), and the theme. Candidate values are `light`, `dark` and `system`.
1. Consider `mode`, then `preferredMode`, in that order. Ignore any value that is invalid.
2. A candidate `light` or `dark` is used if the theme supports it; otherwise it is skipped.
3. A candidate `system` on a two-mode theme yields `system`. On a one-mode theme it yields that mode.
4. If no candidate is usable, use the theme's `defaultMode`.
5. The result is always `light`, `dark` or `system`, and is written to `data-cin-mode`.

**`system` is resolved by CSS, not by script.** For a two-mode theme the generator emits, for `data-cin-mode="system"`, the `defaultMode` tokens, followed by an `@media (prefers-color-scheme: <other mode>)` block with the other mode's tokens. If the media feature does not match or is unsupported, the theme's default mode shows. The server and the first client render therefore write the same attribute with no matchMedia call and no inline script. This removes JavaScript-dependent mode initialization. It does not by itself guarantee the absence of FOUC, which also depends on the stylesheet being loaded before first paint and on SSR integration; both still need verification (E02-S04, E04-S06). After mount, `useMode()` may read the system preference for components that need it in JavaScript; this is a normal post-hydration update.

## 6. Persistence, SSR and CSP
- **Persistence is optional and consumer-owned.** The library never writes or reads cookies or `localStorage`. It exposes a change callback so the consumer can persist, and accepts `preferredMode` so the consumer can restore. (Proposed prop names; finalized in E02-S04.)
- **Precedence:** explicit `mode`, then `preferredMode`, then the theme default (section 5). `system` is a value those inputs can hold, not an implicit fallback.
- **SSR.** The attributes are computed from props only. A consumer that persists in a cookie reads it on the server and passes `preferredMode`, so the first HTML is already correct. A consumer that persists only in `localStorage` cannot be correct before hydration; the library ships no blocking script. Such a consumer adds its own early script; the documentation shows a pattern with a CSP nonce. The library injects no inline styles or scripts, so it works under a CSP that forbids them.
- **Evidence.** The headless-library spike measured hydration without errors for its fixture components (ADR 0002). A theme-provider hydration test does not exist yet. That result is UNKNOWN until E02-S04 and E04-S06 produce it. The design is deterministic by construction (JUDGMENT), and no hydration guarantee is claimed.

## 7. Contrast, forced colors, motion, density
- **User preferences cannot be overridden by configuration.** `prefers-contrast`, `forced-colors` and `prefers-reduced-motion` come from the user's system through media queries; the provider offers no attribute to weaken them.
- **Increased contrast (`prefers-contrast: more`)** applies a theme's optional per-mode contrast overrides to semantic tokens. If a theme provides none, nothing changes, and the theme still has to meet the contrast contract at its default (E02-S03).
- **Forced colors (`forced-colors: active`)** is distinct: the browser replaces authored colors with the user's palette. Semantic tokens for borders, focus, selection and state map to system colors (such as `CanvasText`, `Highlight`, `ButtonBorder`, `LinkText`); decorative cinematic color is dropped; state is carried by borders, outlines and text, never by background color alone; `forced-color-adjust: none` is not used on component surfaces. Mappings are specified in E02-S05.
- **Reduced motion:** `prefers-reduced-motion: reduce` sets the global motion tokens to no animation. Components never depend on animation for meaning.
- **Density:** the `data-cin-density` attribute name is reserved. No values or CSS are defined now.
- **Global, theme-independent token sets:** motion (and density, when defined). Everything else is per theme.
- **Evidence.** Forced colors were observed only in Playwright emulation on Chromium and Firefox; WebKit and real Windows High Contrast are UNKNOWN (feasibility findings). No claim about forced-colors rendering is made.

## 8. Color rules
Primitives are authored in OKLCH and emitted as `oklch()`. Chroma is clamped to the sRGB gamut at authoring, so there is no P3 output. The generator also computes sRGB-resolved values, including `color-mix()` and alpha, for the contrast-contract tests (E02-S03). They are test input only and are not emitted. `light-dark()` is allowlisted but not used, because themes may support different modes.

## 9. Allowlist prerequisites (UNKNOWN until checked)
This ADR relies on features that are not on the ADR 0001 allowlist: `prefers-color-scheme`, `prefers-contrast`, `forced-colors`, `prefers-reduced-motion`, the `color-scheme` property, and `:where()`. Each must be checked against its Baseline status and added to the allowlist, with its source, before its first use in E02-S02 or E02-S05. If one is not Baseline Widely Available, it needs an owner decision. Nothing is claimed about their browser support here.

## 10. Consequences
- A theme is one data module plus generated CSS. Component code and other themes are untouched.
- Completeness checks make missing tokens a build error, not a runtime surprise.
- A `system` block duplicates one mode's tokens in generated CSS. The size cost is UNKNOWN; E02-S02 measures it.
- No client script runs by default. Early restoration from `localStorage` is the consumer's job.
- With no `mode` and no `preferredMode`, the theme's declared `defaultMode` applies (owner decision), preserving the curated look. Following the system preference stays an explicitly supported option (`mode="system"`).

## 11. Remaining implementation decisions
1. **Decided (owner):** with no `mode` and no `preferredMode`, use the theme's declared `defaultMode`.
2. The exact semantic token list and which non-color tokens a theme sets (E02-S02).
3. Allowlist additions in section 9 (E02-S02, E02-S05).
4. Provider and theme-manifest prop names (E02-S04).
5. The overlay-contract ADR, drafted before E02-S04 needs it.

## 12. Acceptance
Accepted by the owner. A change to an accepted section needs a superseding ADR (Governance 4).
