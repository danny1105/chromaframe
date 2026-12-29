# Meadowlight (Midsommar-inspired) palette brief (E03-S04a)

**Status: visual palette APPROVED by the owner (2026-12-29) from rendered previews of the real components; not yet implemented (E03-S04b).** This is the second cinematic theme. It follows [METHODOLOGY.md](METHODOLOGY.md) and the Pitlane brief ([pitlane.md](pitlane.md)). The palette is an interpretation, not a colour match to the film.

## 1. Decisions
1. The palette (sections 3 and 4) is approved for both modes: **light is the default**, dark is the second mode. All colour values, the serif heading stack, the 10px and 16px radii, the focus-ring treatments, the warm shadows, the blush selection and the crimson and coral danger colours are retained as proposed.
2. The name "Meadowlight" stays provisional and uncleared (E03-S09).
3. No component implementation and no semantic token contract change is part of this theme (ADR 0003): it declares the existing 25 colour and 6 value tokens for each mode.

Not decided: other themes, chart palettes, success, warning and info colours (the contract has no such tokens yet), forced-colors and increased-contrast overrides (E02-S05), clearance of any name.

## 2. Inspiration and provenance
The film is *Midsommar* (2019), cinematography by Pawel Pogorzelski. Evidence is in [the V4 sourcing report](../research/reports/V4-theme-sourcing-and-semantics.md) (claims M1 to M6).
- **Documented (VERIFIED, class A or B):** the colour reference was "inspired by (not emulate)" three-strip Technicolor, rich and saturated but not garish (M1); filters and slight halation make whites glow, and the film is lit as high summer daylight (M2, M3); flora and greenery are central, and a white costume base is used, with green for the May Queen ceremony (M5, M6).
- **Not documented:** hue values. The palette is a hand-curated hypothesis; no frame extraction was performed.
- **Product decisions, not sourced facts:** the **dark mode** ("golden-hour dusk"), the blush and plum accents, the serif headings and the soft radii. The film's light-mode fit is strongly supported; its dark mode is not.
- **Film semantics are not UI semantics.** Yellow, blue and gold are death and ritual signals in the film (M5, M6), so they are not used for success, warning or info. Green marks ceremony in the film and is the brand and primary action colour here by design; danger is a separate crimson (light) and coral (dark), never green.

## 3. Primitives
Hex for review, OKLCH (lightness / chroma / hue) for authoring; all are inside the sRGB gamut. Names describe the colour, not its use. OKLCH is the source of truth and is the exact value the generator receives; the hex is derived from it and is within 1/255 per channel of the hex proposed in the preview, except `light-crimson` (#B22820 here, #B3261E proposed: its chroma was trimmed by 1.5 percent to stay inside the sRGB gamut). Every primitive was authored as hex and converted, except the light scrim, which was authored directly in OKLCH.

### Light (default)
| Primitive | Hex | OKLCH (L / C / h) |
|---|---|---|
| `light-cream` | #FBF7EA | 0.9756 / 0.0173 / 92.68 |
| `light-linen` | #FFFDF6 | 0.9936 / 0.0093 / 93.57 |
| `light-linen-bright` | #FFFEF9 | 0.9963 / 0.0065 / 97.35 |
| `light-linen-field` | #FFFDF4 | 0.993 / 0.0118 / 96.42 |
| `light-moss-ink` | #26281C | 0.2708 / 0.021 / 115.54 |
| `light-straw-off` | #EDE7D2 | 0.9271 / 0.0281 / 93.76 |
| `light-moss-mid` | #5A5D4A | 0.47 / 0.0292 / 114.84 |
| `light-moss-faint` | #9A9C86 | 0.6849 / 0.0309 / 111.44 |
| `light-white` | #FFFFFF | 0.9999 / 0.0 / 89.88 |
| `light-edge` | #7C806A | 0.5901 / 0.0323 / 115.78 |
| `light-edge-strong` | #686C54 | 0.5209 / 0.0359 / 115.37 |
| `light-green` | #3F7A2F | 0.5218 / 0.1227 / 139.45 |
| `light-green-hover` | #386C2A | 0.479 / 0.1108 / 139.45 |
| `light-green-active` | #305E24 | 0.4346 / 0.1001 / 139.56 |
| `light-straw` | #EFE8CF | 0.9299 / 0.0333 / 94.06 |
| `light-straw-hover` | #E6DDBD | 0.8964 / 0.0428 / 94.1 |
| `light-straw-active` | #DCD1AB | 0.8599 / 0.0511 / 93.79 |
| `light-crimson` | #B22820 | 0.5013 / 0.1756 / 28.7 |
| `light-plum` | #6B2748 | 0.3832 / 0.1026 / 352.94 |
| `light-meadow` | #E8EDD0 | 0.9347 / 0.038 / 115.09 |
| `light-blush` | #F6DCE3 | 0.9177 / 0.0296 / 359.54 |
| `light-scrim` | #16170C at 50% | 0.2 / 0.02 / 110 (alpha 0.5) |

### Dark
| Primitive | Hex | OKLCH (L / C / h) |
|---|---|---|
| `dark-night` | #141A10 | 0.208 / 0.0208 / 133.19 |
| `dark-night-raised` | #1B2316 | 0.2438 / 0.0261 / 133.77 |
| `dark-night-overlay` | #222C1C | 0.2784 / 0.0311 / 134.12 |
| `dark-night-field` | #0F140C | 0.1829 / 0.0174 / 133.98 |
| `dark-parchment` | #F3EEDC | 0.9482 / 0.024 / 94.07 |
| `dark-night-off` | #1F2819 | 0.2632 / 0.0293 / 133.3 |
| `dark-parchment-mid` | #B9BCA3 | 0.786 / 0.034 / 112.75 |
| `dark-parchment-faint` | #7A7D68 | 0.5811 / 0.0308 / 113.98 |
| `dark-on-leaf` | #14210C | 0.2292 / 0.0413 / 134.66 |
| `dark-edge` | #6F7660 | 0.5534 / 0.0334 / 121.86 |
| `dark-edge-strong` | #8F967D | 0.6603 / 0.0362 / 120.13 |
| `dark-leaf` | #9BCB78 | 0.7886 / 0.1202 / 133.05 |
| `dark-leaf-hover` | #8ABB66 | 0.7375 / 0.124 / 133.2 |
| `dark-leaf-active` | #79AB56 | 0.686 / 0.1254 / 133.78 |
| `dark-loam` | #2E3A25 | 0.331 / 0.0384 / 132.38 |
| `dark-loam-hover` | #38462D | 0.3743 / 0.0441 / 132.02 |
| `dark-loam-active` | #425337 | 0.4195 / 0.0488 / 133.58 |
| `dark-coral` | #FF8F7A | 0.766 / 0.1376 / 31.69 |
| `dark-butter` | #FFE69A | 0.9285 / 0.0972 / 91.95 |
| `dark-meadow` | #27321F | 0.3009 / 0.0356 / 132.66 |
| `dark-plum-dusk` | #3B2A33 | 0.3083 / 0.0287 / 345.89 |
| `dark-scrim` | #000000 at 65% | 0 / 0 / 0 (alpha 0.65) |

## 4. Semantic mapping and values
| Token | Light | Dark |
|---|---|---|
| `color-surface-page` | `cream` | `night` |
| `color-surface-raised` | `linen` | `night-raised` |
| `color-surface-overlay` | `linen-bright` | `night-overlay` |
| `color-surface-field` | `linen-field` | `night-field` |
| `color-surface-inverse` | `moss-ink` | `parchment` |
| `color-surface-disabled` | `straw-off` | `night-off` |
| `color-text-primary` | `moss-ink` | `parchment` |
| `color-text-secondary` | `moss-mid` | `parchment-mid` |
| `color-text-disabled` | `moss-faint` | `parchment-faint` |
| `color-text-inverse` | `cream` | `night` |
| `color-text-on-action` | `white` | `on-leaf` |
| `color-border-default` | `edge` | `edge` |
| `color-border-strong` | `edge-strong` | `edge-strong` |
| `color-action-primary-bg` | `green` | `leaf` |
| `color-action-primary-bg-hover` | `green-hover` | `leaf-hover` |
| `color-action-primary-bg-active` | `green-active` | `leaf-active` |
| `color-action-neutral-bg` | `straw` | `loam` |
| `color-action-neutral-bg-hover` | `straw-hover` | `loam-hover` |
| `color-action-neutral-bg-active` | `straw-active` | `loam-active` |
| `color-status-danger-text` | `crimson` | `coral` |
| `color-status-danger-border` | `crimson` | `coral` |
| `color-focus-ring` | `plum` | `butter` |
| `color-overlay-scrim` | `scrim` | `scrim` |
| `color-item-hover-bg` | `meadow` | `meadow` |
| `color-item-selected-bg` | `blush` | `plum-dusk` |

| Value token | Light | Dark |
|---|---|---|
| `radius-control` | `10px` | same |
| `radius-container` | `16px` | same |
| `shadow-overlay` | `0 16px 40px rgb(63 58 28 / 0.22)` | `0 16px 40px rgb(0 0 0 / 0.55)` |
| `font-family-body` | `system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif` | same |
| `font-family-heading` | `ui-serif, "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif` | same |
| `focus-ring-width` | `3px` | same |

- **Brand versus danger.** The primary action is green in both modes; danger is crimson (light) and coral (dark), used for text and outlines only, never as a filled button. Because red and green can be confused by people with red-green colour-vision deficiency, danger is never conveyed by colour alone: it is an outline variant with text and, in forms, an error message. The colour-vision result for this exact palette is UNKNOWN until E03-S04c.
- **Identity beyond colour.** Compared with Pitlane: light default with a dark variant instead of dark only, soft 10px and 16px radii instead of 3px and 6px, a system serif heading stack (`ui-serif`, no font dependency; the rendered face depends on the operating system) instead of sans, a warm diffuse shadow, and a 3px plum (light) or butter (dark) focus ring instead of a 2px white one. Blush marks the selected item and pale meadow green marks hover.
- **Focus.** The ring is offset 2px (ADR 0006). The contract guarantees it 3:1 against the four surface tokens in each mode; against the filled primary it is not guaranteed flush, which the offset resolves.
- **Disabled** controls use `straw-off` and `moss-faint` (light) or `night-off` and `parchment-faint` (dark); they are exempt from the contrast pairs, as the contract states.

## 5. Contrast results (MEASURED with the repository's own generator and pairs)
The theme definition was validated by the repository's `validate`, gamut check and the 36 pairs in `src/tokens/contrast.ts` (`scripts/lib`). **All 36 pairs pass in each mode, the contract is complete for both modes and every colour is inside the sRGB gamut.** Tightest margins (ratios truncated, never rounded up):

**Light**

| Pair (foreground on background) | Ratio | Minimum |
|---|---|---|
| text-on-action on action-primary-bg | 5.20 | 4.5 |
| text-secondary on item-selected-bg | 5.24 | 4.5 |
| text-secondary on item-hover-bg | 5.63 | 4.5 |
| border-default on surface-field | 3.99 | 3 |
| status-danger-text on surface-page | 6.08 | 4.5 |

**Dark**

| Pair (foreground on background) | Ratio | Minimum |
|---|---|---|
| border-default on surface-field | 3.93 | 3 |
| text-on-action on action-primary-bg-active | 6.20 | 4.5 |
| status-danger-text on surface-overlay | 6.55 | 4.5 |
| text-secondary on item-selected-bg | 6.88 | 4.5 |
| text-secondary on item-hover-bg | 6.90 | 4.5 |

Other useful numbers (light / dark): text-primary on page 13.96 / 15.25; danger text on the dialog surface 6.46 / 6.55; danger border on the dialog surface 6.46 / 6.55; focus ring on the dialog surface 10.33 / 11.79. These are numeric checks against WCAG 2.2 SC 1.4.3 and 1.4.11, not a conformance claim.

## 6. Semantics and differentiation
Meadowlight is the only theme with a green primary (light hue 139, dark hue 133); Pitlane's red primary is hue 29, a difference of more than 100 degrees, so the differentiation rule (hue difference of at least 40 degrees) holds for the themes that exist. The cream and moss neutrals are warm and light, where Pitlane's are cool and near-black. Future themes must be checked against both.

## 7. Unknowns and deferred checks
- UNKNOWN: colour-vision-deficiency results for this palette, in particular green primary against crimson or coral danger. Scheduled as **E03-S04c**, after E03-S03c has verified the Machado coefficients; it reports for owner review and changes no palette by itself.
- Deferred: forced-colors and increased-contrast mappings (E02-S05); name and trademark clearance (E03-S09); success, warning and info colours (teal-green success was proposed in V4 section 3.3 and needs contract tokens first); chart palettes; screen-reader and application-level validation.
- Not verified: how the serif heading stack renders on each operating system, and any browser other than the owner's Chromium preview.

## 8. Implementation notes (E03-S04b, after this brief is merged)
`src/tokens/themes/meadowlight.ts` using `defineTheme`, a `meadowlight` manifest (`modes: ['light', 'dark']`, `defaultMode: 'light'`) exported from the main entry (ADR 0005 section 2), and `chromaframe/themes/meadowlight.css` from the generator. Tests: the theme declares the whole contract in the gamut and passes every pair (both modes); the manifest matches the theme and the generated CSS (including the `prefers-color-scheme` rules for system mode); the main entry exports no palette data; theme switching, system-mode resolution, nested scopes and portal propagation; opened Dialogs, Select popovers and Tooltips, keyboard focus indicators, and selected and invalid states in both modes; no component file or contract file changes. The playground registers the theme without any redesign.
