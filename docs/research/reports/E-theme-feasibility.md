# E. Cinematic theme feasibility (research report)

Not legal advice. Source note: web tools were not used. Facts about films come from my recollection of widely published interviews and credits (American Cinematographer, ASC, Variety/IndieWire interviews, Oscar coverage). Verify each citation before putting it in public docs. All palettes below are **inspired-by, hand-curated hypotheses**. No colors were extracted or computed from actual frames.

## 1. Film scoring and collection

Scores are 1-5. D = visual distinctiveness, C = palette coherence, U = suitability for app UI, A = accessibility potential, X = differentiation from the others. The documented intent is a short summary and should be verified.

| Film (DP, designer) | Documented color intent | D | C | U | A | X | Total | Natural fit |
|---|---|---|---|---|---|---|---|---|
| Rush (Anthony Dod Mantle) | 70s film-stock grit. Ferrari red and Hunt yellow/orange against wet grey. | 3 | 3 | 3 | 3 | 3 | 15 | dark and light |
| Midsommar (Pawel Pogorzelski, Ari Aster) | Daylight horror. Bleached whites, flower pastels, saturated greens. Deliberately bright. | 5 | 4 | 4 | 4 | 5 | 22 | light only |
| Oppenheimer (Hoyte van Hoytema) | 65mm IMAX. Color for the subjective view, black and white for Strauss. Fire orange against steel blue. | 4 | 3 | 3 | 3 | 3 | 16 | dark |
| Grand Budapest Hotel (Robert Yeoman, Adam Stockhausen) | Pastel pink (Mendl's box), lobby purple, a red/maroon hotel interior. Symmetric, flat. | 5 | 5 | 4 | 3 | 4 | 21 | light |
| Blade Runner 2049 (Roger Deakins) | Orange dust haze in Vegas, cyan/teal fog, Wallace's golden water-light. Oscar winner. | 5 | 5 | 5 | 4 | 3 | 22 | dark |
| Dune (Greig Fraser) | Desaturated sand, Caladan grey-blue, Harkonnen monochrome/infrared in Part Two. | 4 | 5 | 4 | 4 | 3 | 20 | both |
| The Matrix (Bill Pope) | Green tint for the Matrix, cooler blue for the real world. | 3 | 5 | 3 | 3 | 2 | 16 | dark |
| Her (Hoyte van Hoytema, KK Barrett) | Warm, soft reds and peach. Blue and green deliberately avoided. | 5 | 5 | 5 | 4 | 5 | 24 | light |
| The Batman (Greig Fraser) | Near-black, sodium amber and blood red. | 4 | 4 | 3 | 3 | 2 | 16 | dark |
| Interstellar (Hoyte van Hoytema) | Dusty earth tones, cold space and ice. | 3 | 3 | 3 | 3 | 2 | 14 | dark |
| The Fall (Colin Watkinson, Tarsem) | Hyper-saturated global locations. Incoherent as a palette. | 4 | 2 | 2 | 2 | 3 | 13 | n/a |
| In the Mood for Love (Mark Lee Ping Bin, Christopher Doyle, Wong Kar-wai) | Qipao jewel tones, smoky reds, bottle green, sodium warmth. | 5 | 4 | 4 | 3 | 4 | 20 | dark |
| Darjeeling Limited (Robert Yeoman) | Saturated ochre, turmeric, marigold, India blue. | 4 | 4 | 3 | 3 | 2 | 16 | light |
| The Revenant (Emmanuel Lubezki) | Natural light only. Cold blue-grey, snow, fire amber. | 3 | 4 | 3 | 3 | 2 | 15 | both, low chroma |
| Mad Max: Fury Road (John Seale) | Orange desert against teal sky and night. | 5 | 4 | 3 | 3 | 1 | 16 | both |

Scoring notes:
- Differentiation is relative. BR2049, Fury Road, Matrix, Batman and Oppenheimer all cluster in orange/teal or green/black. Pick one or two from that cluster.
- The Fall is cut. It is intentionally incoherent and has no stable identity.
- Darjeeling and Grand Budapest are both Yeoman/Anderson. Keep one.

### Recommended initial collection (7)

1. **Her** (light, warm). The most distinct and most UI-friendly. Soft red/peach surfaces with dark warm text give easy AA.
2. **Grand Budapest** (light). Pastel surfaces, plum/maroon text and accents. Pastel-on-pastel is the risk, so text must be near-black plum.
3. **Midsommar** (light only). Bleached off-white, floral accents, forest-green text. This is the uncomfortable-brightness identity, and a dark mode would contradict it.
4. **Blade Runner 2049** (dark default, optional light). Teal-black surfaces, amber/orange accent. It is the flagship for app dashboards.
5. **Dune** (both). Sand light mode and a basalt/ash dark mode. Strong for neutral-heavy enterprise UI.
6. **In the Mood for Love** (dark only). Deep red/green jewel tones, which differ from the blue-teal dark themes.
7. **Mad Max: Fury Road** (dark, optional light). The high-chroma orange/teal. Adds energy, but overlaps BR2049 in hue, so differentiate it with higher chroma and flatter, hotter surfaces.

Optional eighth: **Oppenheimer** (dark, steel blue plus ember orange). It is a good chart/data theme but close to BR2049 and Revenant.

Cuts and why:
- Rush, Batman, Matrix, Interstellar, Revenant: overlapping dark/cool/neutral territory. A "Matrix" green-on-black terminal theme is the cliché and is also trade-dress adjacent.
- The Fall: no coherent palette.
- Darjeeling: overlaps Budapest. Hold it as a follow-up for a marigold/ochre light theme.
- Other candidates (not cinematography-researched here): Moonlight (Barry Jenkins/James Laxton, saturated blues and purples), Amelie (green/red), Drive (neon pink/blue), Spirited Away or other animation (reconsider before using, given rights).

### Light/dark policy per theme

A single policy: each theme declares `modes: ['light'] | ['dark'] | ['light','dark']` and a `defaultMode`. A single-mode theme under `mode="system"` stays in its one mode and does not flip. Do not auto-derive an inverted mode for a theme that contradicts its source (Midsommar dark would be wrong). If the consumer forces an unsupported mode, provide an opt-in "derived" variant, flagged as non-canonical, that must pass the same contrast tests.

| Theme | Light | Dark |
|---|---|---|
| Her | yes | no (optional derived "evening" later) |
| Budapest | yes | no |
| Midsommar | yes | no |
| BR2049 | optional | yes (primary) |
| Dune | yes | yes |
| Mood for Love | no | yes |
| Fury Road | optional | yes |

## 2. Naming, credit and legal risk (not legal advice)

### Provisional distributable names (original, no film titles)
- Her → **Soft Signal** (or "Peach Static")
- Budapest → **Pink Pavilion** ("Pavilion" avoids hotel-brand use)
- Midsommar → **Midday Meadow** (avoid "midsummer"/"maypole" if too close; check)
- BR2049 → **Neon Haze** / **Amber Rain**
- Dune → **Dune Sand** is risky because the word is also the title. Use **Dust & Basalt** or **Sandstone**.
- Mood for Love → **Lantern Jade**
- Fury Road → **Salt Flat**
- Oppenheimer → **Ember & Steel**

Internal codenames (repo, tickets) can use film names. The published package, CSS identifiers, docs headings and marketing should not.

### Crediting policy
- Package, exported theme ids and docs titles use original names only. No film title in `theme="..."` values.
- Provide a "Design influences" page (not a marketing surface) in plain text with a disclaimer: "Not affiliated with or endorsed by the filmmakers or studios. Film titles are trademarks of their respective owners. Color palettes are original hand-curated interpretations."
- No stills, posters, screenshots, logos, fonts or quoted dialogue anywhere (docs, Storybook, tests, README, social images).
- No studio marks. Avoid "official", "from the movie X", "X edition" and "X theme" in package names, npm keywords, or marketing copy.
- Keep the influence mention to one line per theme in provenance docs, and do not use film names as npm keywords or in SEO titles.

### Risk analysis
| Item | Risk | Reason |
|---|---|---|
| Film titles | Low in nominative/descriptive reference; moderate as product names or keywords | Titles alone are generally not copyrightable, but they can be registered trademarks (series/merch) and "X theme" suggests endorsement. |
| Stills/posters/screenshots | High | Copyrighted. Fair use in a commercial library is not something to rely on. |
| Studio branding/logos | High | Trademark and copyright. |
| Color values/palettes | Low | Individual colors and abstract palettes are not copyrightable. Copying a specific graphic composition or distinctive trade dress is the edge case, mainly relevant to logos and posters. |
| "Inspired by" references | Low to moderate | Fine when factual, non-prominent, with a disclaimer. Becomes risky if it suggests sponsorship, or is used as a keyword. |
| Distinctive names (e.g. "Pink Pavilion") | Low | Check that the name is not a registered mark in software/class 9/42. Do a trademark search before release. |

Guidance docs to consult: US Copyright Office Circular 33 (works not protected, including names, titles, short phrases) and the Lanham Act concept of nominative fair use (e.g. *New Kids on the Block v. News America*). Have counsel review before shipping.

## 3. Repeatable theme-creation methodology

1. **Inspiration brief.** Pick a film, the DP and designer, and 3-5 documented statements about the look. Write a one-sentence "mood" and 3-5 adjectives. Record sources.
2. **Reference palette (hypothesis).** Hand-pick 5-9 anchor colors from memory/written description (do not sample frames). Note role: ground, ink, signature accent, secondary accent, danger-ish. Tag each as hex and OKLCH.
3. **Primitive scales.** Generate 12-step scales (Radix-style, see section 4) for neutral, primary accent, secondary accent, and the status hues (success/warning/danger/info), in both modes if supported. Neutrals are tinted toward the theme's hue at low chroma (C about 0.01-0.03).
4. **Semantic tokens.** Map primitives to a fixed contract shared by all themes: `bg.canvas`, `bg.surface`, `bg.raised`, `bg.overlay`, `fg.default`, `fg.muted`, `fg.onAccent`, `border.default`, `border.focus`, `accent.*`, `status.*.{bg,fg,border}`, `chart.categorical[1..8]`, `chart.sequential`, `chart.diverging`, `focus.ring`, `shadow.*`. Themes may not add semantic tokens, only fill them.
5. **Component tokens only where needed.** Add `--btn-bg` and similar only for cases semantic tokens cannot express (for example a gradient hero, a themed illustration). Default is no component tokens. Each needs a written justification in the theme file.
6. **Accessibility adjustments.** Run the contract tests (section 4). Adjust lightness, not hue, to hit ratios. If a signature color cannot reach AA as text, demote it to decoration or fill with `fg.onAccent` and document that.
7. **App-level validation.** Render a fixed fixture app (form, table, chart, dialog, toast, code block, disabled/hover/focus states, empty states) in each theme and mode. Visual regression snapshots, axe, forced-colors check, CVD simulation of charts, and a human review at 200% zoom and in bright/dim environments.
8. **Release.** Provenance file reviewed, trademark check on name, changelog entry. Tokens are versioned. Changes to a published theme are semver-minor visually, and AA regressions are bugs.

### Provenance template (`themes/<id>/PROVENANCE.md`)
```
Theme id / display name:
Internal codename (never published):
Modes supported and defaultMode:
Inspiration (title omitted from published docs? y/n):
Documented sources reviewed (URL, author, date accessed):
Mood sentence + adjectives:
Anchor colors: role | hex | OKLCH | rationale   (hand-curated hypothesis; NOT extracted from frames)
Generated scales: tool + version + parameters
Overrides: token | original | adjusted | reason (usually contrast)
Contrast report: link to CI run
CVD chart check: simulated types + result
Reviewer(s) / date:
Legal checks: name search done y/n; no stills/posters/logos y/n; disclaimer present y/n
```

## 4. Color generation and contrast

### Spaces and generators
- **OKLab/OKLCH** (Bjorn Ottosson, 2020; CSS Color Module Level 4/5): perceptually more uniform than HSL, good hue constancy, easy chroma/lightness control. Weakness: no built-in contrast guarantee, and lightness does not equal WCAG relative luminance, so verify.
- **HCT** (Material Color Utilities): hue and chroma from CAM16, tone from CIE L*. Tone is directly tied to luminance, so a tone difference gives predictable contrast (roughly tone 40 vs 100 gives about 4.5:1 or more). Good for guaranteed contrast, but the output gamut mapping can mute chroma and the library adds a dependency.
- **Radix Colors-style 12-step scales**: step roles are defined (1-2 backgrounds, 3-5 component bg, 6-8 borders, 9-10 solid, 11-12 text), and steps 11/12 are built for AA/AAA text on steps 1-2. This role mapping is the proven pattern to copy, even if the generator is custom.

### Recommendation
Author in OKLCH. Define each scale by lightness targets per step (fixed per role, per mode) plus per-theme hue/chroma curves, then clip to sRGB by reducing chroma at fixed L and H (not by naive clamping). Treat HCT as an optional cross-check, not a dependency. Commit the generated values as static tokens (CSS custom properties) so runtime has no generation cost and output is reviewable in diffs. The generator is a dev tool, and the checked-in tokens are the source of truth.

### WCAG 2.2 vs APCA
- **Requirement:** WCAG 2.2 AA. Normal text 4.5:1 (1.4.3), large text 3:1, non-text UI components and meaningful graphics 3:1 (1.4.11), focus appearance guidance (2.4.11 focus not obscured, 2.4.13 is AAA), target size minimum 24px (2.5.8).
- **APCA** (the proposed WCAG 3 contrast method) is more perceptually realistic, particularly for dark mode and thin fonts, but WCAG 3 is a draft. Use it as an advisory signal only: log APCA Lc values in the report and flag disagreements for human review. Never let APCA override a failing WCAG 2.2 ratio, and do not claim conformance from APCA.
- Known gotcha: WCAG 2.x ratio overrates dark-on-mid and underrates some light-on-dark pairs. That is the reason to add an advisory.

### Gamut and fallbacks
- `oklch()` and `color-mix(in oklch, ...)` are supported in all current evergreen browsers (Chrome/Edge 111+, Safari 15.4+/16.2+, Firefox 113+; check caniuse). High-chroma P3 colors need `@media (color-gamut: p3)`.
- Ship a hex/sRGB fallback value per token, emitted at build time, with `@supports (color: oklch(0 0 0))` wrapping the oklch values. All contrast testing is done on the **sRGB-gamut-mapped** values, because that is what most displays show.
- `color-mix()` is good for runtime derived states (hover, pressed, translucent overlays), but contrast tests must cover the computed result. Prefer pre-computed tokens for any text pairing, and use `color-mix` only for non-text or already-tested derivations. `color-mix` in a non-sRGB space can give different results from what the test computed unless the test uses the same math.
- Relative color syntax (`oklch(from var(--x) l c h)`) is newer, with less support. Avoid it in shipped tokens for now.

### Contract-test strategy
1. **Pair matrix, declared in the semantic contract:** a list of every (fg token, bg token, threshold, kind) that is allowed to appear, e.g. `fg.default/bg.canvas ≥ 7`, `fg.muted/bg.surface ≥ 4.5`, `border.default/bg.surface ≥ 3`, `focus.ring/bg.* ≥ 3`, `accent.fg/accent.bg ≥ 4.5`, status pairs, and chart series against `bg.surface` ≥ 3.
2. **One test, every theme × mode:** CI loads the compiled tokens, resolves them to sRGB (including `color-mix` results), and computes WCAG ratios plus APCA Lc (advisory). Failures block merge. A theme cannot register its own pairs, only the shared matrix.
3. **Alpha handling:** composite translucent tokens over the real backdrop, for each backdrop in the matrix.
4. **State coverage:** hover/active/disabled/selected. Disabled text is exempt from WCAG, but still checked against a lower advisory floor, to keep it readable.
5. **Snapshot + browser check:** Playwright with axe-core `color-contrast` over the fixture app in each theme, and forced-colors mode. Axe cannot see gradients and images, so the token matrix stays primary.
6. **Property tests:** random user-supplied accent colors in the custom-theme API are passed through the same validator, and the provider reports (dev warning, optional auto-adjust of lightness) when failing.
7. **Golden token snapshot:** generated tokens are committed, and diffs in review show exact color changes.

## 5. Theme behavior

### Mode model
- `CinemaProvider theme="soft-signal" mode="light|dark|system"`. Mode resolves to `resolvedMode` using `prefers-color-scheme` when `system`, restricted to the theme's declared `modes`. Expose `useCinema()` returning `{theme, mode, resolvedMode, setTheme, setMode}`.
- Apply by `data-cinema-theme` and `data-cinema-mode` attributes on the scope element (and `color-scheme` CSS property, so native controls, scrollbars and form fields match). Tokens are CSS custom properties keyed on those attributes, so switching is a single attribute change with no React re-render of consumers.
- **Runtime switching:** change attributes, not class lists. Disable transitions for one frame during switch to avoid color flashes (add a temporary `data-cinema-switching` that sets `transition: none`). Respect `prefers-reduced-motion` for any animated theme transition (default to instant).
- **Persistence:** `localStorage` for client-only apps, plus a cookie (`cinema-theme`, `cinema-mode`, SameSite=Lax, 1 year) so the server can render the right attributes. Persist the preference (`system` stays `system`), not the resolved value. Sync across tabs with the `storage` event and across subscriptions with `matchMedia` change events.
- **Nested scopes:** a `<CinemaProvider>` nested inside another sets attributes on its own wrapper element (`display: contents` is acceptable but hurts a11y in some older engines, so use a plain div where needed). Tokens cascade, so a nested scope only needs to override. Portals (dialogs, popovers, toasts) must be re-parented into the scope or copy the scope attributes. This is the most common bug source and needs a test. Charts and iframes (no inheritance) need explicit token injection.
- **User overrides and custom themes:** an overrides layer (`<CinemaProvider overrides={{ accent: ... }}>`) that sets a limited set of seeds (accent, neutral tint, radius, density) and regenerates the affected scale through the validated generator (dev/build-time utility or small runtime function), failing safe to the base theme if contrast fails. Custom theme = a typed object conforming to the semantic contract, validated at registration. Dev warnings for any missing token or failing pair.

### SSR, hydration, FOUC
- Preferred: server reads the cookie and renders `data-cinema-theme/mode` on `<html>` or the scope element. For `mode=system` with no cookie, the server cannot know the preference, so use a tiny **blocking inline script** in `<head>` (before first paint) that reads the cookie/localStorage and `matchMedia`, then sets the attributes and `color-scheme`. Put CSP nonce support on the script.
- Pair with CSS that is correct without JS by default: `:root` base tokens for the theme's default mode, and `@media (prefers-color-scheme: dark)` for `system` mode via `[data-cinema-mode="system"]`.
- Avoid hydration mismatch: the server markup is identical regardless of resolved mode (only attributes differ, set before hydration by the script), and `useCinema()` returns the server-known value during first render, then updates in an effect. Add `suppressHydrationWarning` on the attributed element.
- Provide an `<CinemaScript />` component (Next/Remix/Vite-friendly) and document the cookie option for fully static first paint. Set `<meta name="color-scheme">` and `<meta name="theme-color">` per mode.
- Edge case: caching/CDN. If HTML is cached without cookie awareness, rely on the blocking script, and do not vary rendered HTML by cookie without `Vary: Cookie`.

### Accessibility behaviors
- **prefers-reduced-motion:** provider exposes `motion: 'full' | 'reduced'` and sets a `data-cinema-motion` attribute. Cinematic touches (film grain, animated gradients, parallax, letterbox transitions) are off by default under reduce, and never required to convey meaning.
- **forced-colors / high contrast:** `@media (forced-colors: active)` drops brand colors, using system colors (`Canvas`, `CanvasText`, `LinkText`, `ButtonText`, `Highlight`, `GrayText`). Ensure borders (`border: 1px solid`) exist on controls, since backgrounds are removed, and use `forced-color-adjust: none` only for charts/swatches that need it (and then use system-color-safe encodings). Test in Windows High Contrast and Chromium emulation.
- **prefers-contrast: more:** optionally ship a per-theme high-contrast token layer (raising fg/border steps) that also passes the matrix at AAA.
- **Chart palettes:** build each theme's categorical set (up to 6-8) from OKLCH with spaced hue and varied lightness, then verify against CVD simulation (protan, deutan, tritan, using Machado/Viénot models) for a minimum perceptual difference (for instance ΔE OK ≥ 0.08-ish threshold chosen by the team), and require 3:1 against the surface (1.4.11). Never rely on color alone: add direct labels, distinct marker shapes, line dash patterns, hatching/pattern fills, and data tables or accessible text alternatives. Provide `chart.sequential` (monotonic lightness) and `chart.diverging` (neutral midpoint, hues that survive CVD, avoid red/green pairs) scales. Theme-signature colors that are CVD-hostile (e.g. Matrix green/red) must not be forced into chart slots.

## Open items for the lead
- Verify all cinematographer/designer credits and quotes against primary sources (AC magazine, ASC, Oscar/Variety interviews) before citing publicly.
- Confirm browser support for oklch/color-mix on caniuse for the project's browserslist.
- Trademark search for the provisional names, then counsel review.
- Decide the CVD difference threshold, and whether the custom-theme API auto-adjusts or only warns.

## Source list to verify (not fetched)
- WCAG 2.2 (w3.org/TR/WCAG22), SC 1.4.3, 1.4.11, 2.5.8.
- CSS Color Module Level 4 and 5 (w3.org/TR/css-color-4, css-color-5): `oklch()`, `color-mix()`, relative color.
- Ottosson, "A perceptual color space for image processing" (OKLab, 2020).
- Material Color Utilities / HCT (material.io, m3.material.io color system).
- Radix Colors "Understanding the scale" (radix-ui.com/colors/docs).
- APCA (git.apcacontrast.com, SAPC-APCA) and the WCAG 3 draft.
- US Copyright Office Circular 33; nominative fair use case law (New Kids on the Block v. News America Publishing, 9th Cir. 1992).
- American Cinematographer / ASC coverage of Blade Runner 2049 (Deakins), Dune (Fraser), Oppenheimer (van Hoytema), The Revenant (Lubezki), Fury Road (Seale), Midsommar (Pogorzelski), Grand Budapest (Yeoman), Her (van Hoytema).
