# Pitlane (Rush-inspired) palette brief (E03-S01, E03-S03a)

**Status: base palette APPROVED by the owner (2026-12-24); not yet implemented.** The visual identity is judged and refined later in the playground with the real components, not in static HTML. This is the first cinematic theme. It follows [METHODOLOGY.md](METHODOLOGY.md). The palette is an interpretation, not a colour match to the film.

## 1. Decisions
1. The base palette (section 3) is approved. Refinement happens against real components, and any palette change stays subject to the owner's approval.
2. The name "Pitlane" stays provisional and uncleared (E03-S09).
3. Dark mode only (D10), with the value tokens in section 4 (radii, shadow, system font stacks) as the starting values.

Not decided: other themes, light mode, forced-colors and increased-contrast overrides (E02-S05), clearance of any name.

## 2. Inspiration and provenance
The film is *Rush* (2013), cinematography by Anthony Dod Mantle. Sources are in [the V4 sourcing report](../research/reports/V4-theme-sourcing-and-semantics.md).
- **Documented (VERIFIED, class A or A-):** a saturated but not washed-out 1970s feel with a modern slant; colour pushed into the cars so they read as bold against a generally desaturated period; each Grand Prix given its own feel; the palette informed by archive footage of the 1976 season.
- **Not documented:** hue values, and any link to dark surfaces. The report states that the owner-approved dark mode is a **product decision** (INFERRED link to night, tunnel and garage scenes), not a sourced fact. This brief keeps it labelled that way.
- **Direction approved earlier (D19):** Pitlane keeps a racing red. Surfaces are near-black with a slight cool tint and text is a warm off-white (bone). The cyan counter-accent in the proposal is not used in the first slice.

## 3. Primitives (dark)
Hex for review, OKLCH (lightness / chroma / hue) for authoring; all are inside the sRGB gamut.

| Primitive | Hex | OKLCH |
|---|---|---|
| `ink-0` | #141416 | 0.1921 / 0.004 / 286.02 |
| `ink-1` | #1E1E22 | 0.2367 / 0.0076 / 285.81 |
| `ink-2` | #24242A | 0.2628 / 0.0111 / 285.61 |
| `ink-sunk` | #101012 | 0.1739 / 0.0041 / 285.97 |
| `ink-3` | #2C2C32 | 0.2955 / 0.0108 / 285.72 |
| `ink-4` | #363640 | 0.3369 / 0.0174 / 285.43 |
| `ink-5` | #40404A | 0.3753 / 0.0169 / 285.55 |
| `ink-wine` | #3A2B2E | 0.3074 / 0.0227 / 5.13 |
| `ink-off` | #26262B | 0.2707 / 0.0092 / 285.77 |
| `edge` | #6A6A72 | 0.527 / 0.0124 / 285.97 |
| `edge-strong` | #8C8C96 | 0.6433 / 0.0148 / 285.98 |
| `bone` | #F2EEE6 | 0.95 / 0.0115 / 84.58 |
| `bone-dim` | #A9A59C | 0.7226 / 0.0136 / 86.85 |
| `bone-faint` | #6F6C66 | 0.5321 / 0.0099 / 84.59 |
| `on-bone` | #141416 | 0.1921 / 0.004 / 286.02 |
| `red` | #D93025 | 0.5785 / 0.2063 / 29.01 |
| `red-hover` | #C22A20 | 0.5321 / 0.1895 / 29.03 |
| `red-active` | #A8231A | 0.4781 / 0.1704 / 29.09 |
| `white` | #FFFFFF | 1 / 0 / 89.88 |
| `pink` | #FF7A93 | 0.7403 / 0.1629 / 10.16 |

Plus `scrim`: black at 60% opacity (modal backdrop).

## 4. Semantic mapping and values (dark)
| Token | Primitive |
|---|---|
| `color-surface-page` | `ink-0` |
| `color-surface-raised` | `ink-1` |
| `color-surface-overlay` | `ink-2` |
| `color-surface-field` | `ink-sunk` |
| `color-surface-inverse` | `bone` |
| `color-surface-disabled` | `ink-off` |
| `color-text-primary` | `bone` |
| `color-text-secondary` | `bone-dim` |
| `color-text-disabled` | `bone-faint` |
| `color-text-inverse` | `on-bone` |
| `color-text-on-action` | `white` |
| `color-border-default` | `edge` |
| `color-border-strong` | `edge-strong` |
| `color-action-primary-bg` | `red` |
| `color-action-primary-bg-hover` | `red-hover` |
| `color-action-primary-bg-active` | `red-active` |
| `color-action-neutral-bg` | `ink-3` |
| `color-action-neutral-bg-hover` | `ink-4` |
| `color-action-neutral-bg-active` | `ink-5` |
| `color-status-danger-text` | `pink` |
| `color-status-danger-border` | `pink` |
| `color-focus-ring` | `white` |
| `color-overlay-scrim` | `scrim` |
| `color-item-hover-bg` | `ink-3` |
| `color-item-selected-bg` | `ink-wine` |

| Value token | Value |
|---|---|
| `radius-control` | `3px` |
| `radius-container` | `6px` |
| `shadow-overlay` | `0 12px 32px rgb(0 0 0 / 0.6)` |
| `font-family-body` | `system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif` |
| `font-family-heading` | `system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif` |
| `focus-ring-width` | `2px` |

- **Brand versus danger.** Primary actions are the brand red (`red`). Danger is the lighter, pinker `pink`, used for text and outlines only, never as a filled button. Brand red is never an error colour. This follows V4 section 3.2 (the earlier measurement showed a lightness gap and a CVD-safe delta of 17.5 to 29.7 dE00 between the two).
- **Focus.** The ring is white, 2px, offset 2px (ADR 0006). It is guaranteed 3:1 against the four surface tokens by the contract; against the red primary it is not guaranteed flush, which the offset resolves.
- **Disabled** controls use `ink-off` and `bone-faint`; they are exempt from the contrast pairs, as the contract states.

## 5. Contrast results (MEASURED with the repository's generator and pairs)
The candidate was built through `scripts/build-tokens.mjs` with the real contract and the 32 pairs in `src/tokens/contrast.ts`. **All 32 pairs pass; the generator accepted every token and every colour is inside the sRGB gamut.** Tightest margins:

| Pair (foreground on background) | Ratio | Minimum |
|---|---|---|
| text-on-action on action-primary-bg | 4.77 | 4.5 |
| border-default on surface-field | 3.55 | 3 |
| text-secondary on item-selected-bg | 5.46 | 4.5 |
| text-secondary on item-hover-bg | 5.65 | 4.5 |
| text-on-action on action-primary-bg-hover | 5.76 | 4.5 |

**Contract extended to 36 pairs (E02-S03b; four pairs added, palette unchanged):** danger text on surface-overlay 6.21 (minimum 4.5), and danger border on surface-page 7.40, surface-raised 6.68 and surface-overlay 6.21 (minimum 3). All pass, so no palette change was needed.

Other useful numbers: text-primary on page 15.90; text-secondary on page 7.49; danger text on page 7.41; primary red against the page 3.86 (shape, not a contract pair). The primary-action margin (4.77) is the one to watch if the red is changed. These are numeric checks, not a WCAG conformance claim.

## 6. Differentiation
Pitlane is the only theme with a red primary. Against the other proposed dark themes the primary hue differs by at least 41 degrees (V4 section 3.4), so the differentiation rule is satisfied for the themes that exist in the proposal.

## 7. Unknowns and deferred checks
- UNKNOWN: colour-vision-deficiency results for this exact palette. V4's figures were measured on an earlier draft's brand and danger pair and say nothing about this palette. V4's Machado coefficients were typed from memory and are unverified (V4 open item 5), and no independent source was available when this brief was written. Scheduled as **E03-S03c** in `epic.md`: verify the coefficients against the published source, then run the V4 method (severity 1.0, linear RGB, CIEDE2000) on the final palette. It reports for owner review; it changes no palette by itself.
- Deferred: forced-colors and increased-contrast mappings (E02-S05); name and trademark clearance (E03-S09); application-level validation (the playground, then reference apps); chart palettes.
- Dark only: a light variant would be a separate owner decision.

## 8. Implementation notes (after approval)
`src/tokens/themes/pitlane.ts` using `defineTheme`, plus a `pitlane` manifest exported from the main entry (ADR 0005 section 2); tests assert the manifest matches the theme, every token is declared and the 32 pairs pass. The generated `dist/themes/pitlane.css` is imported by consumers as `chromaframe/themes/pitlane.css`. Story: E03-S03b.
