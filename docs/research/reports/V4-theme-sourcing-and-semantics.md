# V4 - Theme sourcing pass (Rush, Midsommar, Grand Budapest) and semantic/chart accessibility solutions

Date: 2026-12-23. Research and design PROPOSAL only; nothing implemented, nothing approved. Not legal advice.
Labels: VERIFIED = page fetched this session (URL given; WebFetch summarises pages with a small model, so wording is paraphrase unless in quotes - re-read before quoting externally). INFERRED = search snippet, memory, or reasoning. PROPOSED = my recommendation or hand-curated hypothesis. UNKNOWN = no evidence found.
All palettes are PROPOSED hand-curated hypotheses. No film frame was seen or sampled; nothing is "extracted from film frames".
Companion: `proposals/theme-visual-proposal.html` (self-contained, built from the same script data). Builds on `reports/V3-six-film-themes.md` and `proposals/THEME-PROPOSAL.md`.
Owner-approved starting modes: Rush dark; Midsommar light; Oppenheimer dark; Blade Runner 2049 dark; Grand Budapest light; Dune light + dark.

## 0. Blockers (recorded once)
- HTTP 403 on first attempt, not retried directly: britishcinematographer.co.uk (Rush `?p=1533`; Midsommar "Daylight Dread" `?p=22468`), filmmakermagazine.com `?p=93700` (Yeoman NAB interview), nxtbook.com AC Oct 2013 (`startid=42`), dwell.com (Stockhausen piece).
- web.archive.org: each of the three archive attempts (BC Rush, BC Midsommar, Filmmaker) was refused by the fetch tool itself ("unable to fetch from web.archive.org"). Treated as a tool/sandbox block; no workaround attempted. Those three articles therefore remain unread.
- 404: theasc.com/articles/ac-october-13-online-articles; chiefmarketer.com copy of the StudioDaily Bogdanowicz piece (StudioDaily redirected there). 429: kcrw.com Stockhausen page (not retried). mande.net redirect for btlnews not followed.
- Design-system guidance pages: Carbon colour-palettes and dashboards, Spectrum dataviz, Primer accessibility index, ColorBrewer learnmore pages returned no CVD/contrast guidance or hex values (Section 5). Only Primer's UI-patterns data-visualization page yielded usable guidance.
- No frame access, no colorist/DP LUT files, no Oscar/BAFTA/ICG/Kodak/ARRI pages located for these three films in this pass (searched via general queries, not exhaustively).

## 1. Provenance table - what is documented about colour intent

Strength key: A = DP/designer/colorist/vendor statement on the record in a fetched page; B = journalist paraphrase of such a statement in a fetched page; C = search snippet only or user-edited database; D = third-party analysis (not used as evidence).

### 1a. Rush (DP Anthony Dod Mantle)
| # | Claim | Class | Source | Str. |
|---|---|---|---|---|
| R1 | Wanted to avoid the "predictable, downgraded, saturated" look of 70s films; focus on "colour, sex, danger and panache" of F1; archive footage subconsciously shaped the palette; new footage must not "bump" against archive | VERIFIED | https://www.screendaily.com/interviews/anthony-dod-mantle-rush/5059633.article | A |
| R2 | Digital shoot (Alexa Plus/Studio, C300, IndieCam GS2K) with 1960s lenses | VERIFIED | same | A |
| R3 | Grade at Company 3 London by senior colorist Adam Glasman in DaVinci Resolve; brief "a 70's period feel with a modern slant"; one look to bind digital with original 1976 race footage on 8/16/35mm | VERIFIED | https://if.com.au/?p=5117 (Blackmagic/Company 3 press release reprint; quote is from Company 3's Patrick Malone, not the DP) | A- (vendor) |
| R4 | The period look is "usually desaturated" but Dod Mantle wanted colour pushed into the cars to make them bolder; each Grand Prix to have its own feel; Nurburgring opening had saturation added carefully | VERIFIED | https://if.com.au/?p=5117 | A- |
| R5 | Palette drew on archived 8mm/16mm/35mm footage of the 1976 season | VERIFIED (press-release wording) | https://if.com.au/?p=5117 | A- |
| R6 | DP says he "finds an aesthetic palette that works", usually by instinct (no hues stated) | VERIFIED | https://www.screendaily.com/comment/bafta-masterclass-anthony-dod-mantle/5068008.article | B |
| R7 | Yellows/cyans of period reversal stock informed colour; British Cinematographer and AC Oct 2013 detail | INFERRED (unfetched, 403) | https://www.nxtbook.com/nxtbooks/ac/ac1013/index.php?startid=40 | C |
| R8 | "Red, cyan, saturated, hard light" palette summary | INFERRED, D (colorculture.org; not used) | https://colorculture.org/rush-cinematography-analysis/ | D |

Finding: documented intent for Rush is NOT "dark" or a hue list. What is documented: saturated-but-not-washed-out 70s feel, bold car colours against a generally desaturated period, per-race variation, archival matching. Owner-approved dark mode is therefore a product decision (INFERRED link to night/tunnel/garage scenes), not a sourced fact.

### 1b. Midsommar (DP Pawel Pogorzelski; designer Henrik Svensson; costumes Andrea Flesch)
| # | Claim | Class | Source | Str. |
|---|---|---|---|---|
| M1 | Colour reference "inspired by (not emulate) three-strip Technicolor"; rich, saturated but not garish; Powell/Pressburger (The Red Shoes, A Matter of Life and Death, Black Narcissus) | VERIFIED (paraphrase + one quote) | https://definitionmagazine.com/features/dream-state/ | A/B |
| M2 | LUT designed by Joe Gawler at Harbor (NY); camera colour science (Panavision LiColor2 in that piece) acts like a film stock; DI corrects shifts as sun changes; filters + slight halation make whites glow | VERIFIED | same | A/B |
| M3 | Large bounce panels with muslin diffusion; high summer sun, so horror happens in daylight; Panavision Artiste (detuned Primo 70) lenses lift blacks | VERIFIED | same | A/B |
| M4 | RED Monstro, large-format lenses, 2:1; 1-2 LUTs max, treated like a film stock | VERIFIED (V3) | https://www.reddigitalcinema.com/news/behind-the-look-with-pawel-pogorzelski | A |
| M5 | Svensson built an early "colour synopsis" (Goethe, Plutchik); yellow and blue made signs of death, tied to the Swedish flag, as nationalism critique; "dial it down to save it for where it really hurts"; yellow flowers/house are in the script; flora is central ("this film really stood and fell with greenery"); Hälsingland-style murals made creepier | VERIFIED | https://www.slashfilm.com/567497/midsommar-production-designer-interview/ | A/B |
| M6 | Costumes: Harga in white base (Aster's wish, near Swedish folk dress); gold returns for victims/death; blue+gold for the Attestupa group, green for the May Queen ceremony, red for the animal sacrifice; colours multiply and intensify toward the finale; May Queen dress ~10,000 flowers | VERIFIED (journalist account of designer) | https://www.bustle.com/p/the-meaning-of-the-midsommar-costumes-explained-by-designer-andrea-flesch-18166888 | B |
| M7 | Hungarian summer shoot ~35C; further BC details | INFERRED (search snippet; BC 403) | https://britishcinematographer.co.uk/?p=22468 | C |

Finding: Midsommar is the best-documented of the three for colour LOGIC (white base; yellow/blue = death; gold = sacrifice; green/red ceremony colours; escalation to full spectrum; strong green flora). Important design consequence: the film itself assigns SEMANTIC meaning (yellow/blue/gold = death/ritual, green = life/ceremony) that is NOT UI status semantics; it supports light mode (overexposed daylight, halation, bright whites) as faithful.

### 1c. The Grand Budapest Hotel (DP Robert Yeoman; designer Adam Stockhausen; DI colorist Jill Bogdanowicz)
| # | Claim | Class | Source | Str. |
|---|---|---|---|---|
| G1 | "Extensive colour test" on film before painting the hotel; all Anderson films on film; final scene shot colour, converted to B&W in post timing | VERIFIED | https://www.motionpictures.org/2014/12/2014-in-review-dp-robert-yeoman-on-the-grand-budapest-hotel/ | A |
| G2 | Shot on Kodak film (exact negative stock not stated); three ratios (1.37, 1.85, anamorphic 2.40) mark time periods; Torn Curtain front-projection influence; no colour/grade discussion | VERIFIED | https://www.tvbeurope.com/?p=18014 | B |
| G3 | The pink in the car/pastry-box scene came from pastry boxes and skin tones; Yeoman used bounce cards and white light so skin did not turn overly red against the pink | VERIFIED | https://www.slate.com/blogs/browbeat/2015/01/08/wes_anderson_s_cinematographer_robert_yeoman_on_how_he_shot_nine_great_scenes.html | A/B |
| G4 | Colorist Bogdanowicz: Anderson wanted the 1930s desaturated; she judged that "did not work" (people then did not see their world as faded) so she "celebrated the colour", boosting pinks, purple suits, red rug; opening drew on early-1900s hand-tinted photochrom travel photos; "opposite colours" for depth; "Color tells the story" | VERIFIED (paraphrased by fetch model) | https://www.sherwin-williams.com/architects-specifiers-designers/inspiration/stir/sw-art-stir-wes-anderson | A (paint-company interview) |
| G5 | Stockhausen: Photochrom postcards of European railway hotels, Lubitsch/Hitchcock, "pattern and eye-catching design"; no colours named | VERIFIED (V3) | https://www.screendaily.com/awards/adam-stockhausen-the-grand-budapest-hotel/5081917.article | A |
| G6 | Stockhausen: hotel was pink from the first conversation, growing to a pink/purple/yellow/gold mix; credits Anderson for colour sense | INFERRED (search snippets of KCRW/Uproxx; KCRW 429) | https://kcrw.com/culture/shows/design-and-architecture/adam-stockhausen-on-creating-the-vibrant-world-of-the-grand-budapest-hotel | C |
| G7 | Colorist employed at Modern Videofilm, Resolve, work from June 2013; negative Kodak Vision3 200T 5213 | INFERRED (snippets; IMDb is user-edited) | search results (StudioDaily/IMDb) | C |
| G8 | AC piece for NAB talk exists; page has no colour content | VERIFIED (absence) | https://theasc.com/?p=38089 | - |

Finding: Budapest is well documented for process (colour tests, colourist decision to keep colours vivid, era-specific ratios) but no source fetched gives a palette list, Pantone, or paint swatches. "Pastel pink hotel" is documented as intent (G3, G4, G6); Mendl's/Courtesan-au-Chocolat colours, and a "dark aubergine mode", are UNKNOWN. Light mode is well supported; the sourced film is uniformly bright.

### 1d. What remains UNKNOWN (do not assert)
- Rush: any hue-level palette statement from the DP or colourist; whether Hunt/Lauda or specific circuits have documented colours; the AC/BC article contents.
- Midsommar: grade specifics beyond LUT/Technicolor reference; exact pigment/hex of whites, flowers, murals; BC article contents.
- Budapest: exact negative stock (only snippet), per-set paint colours, grade hue shifts beyond Bogdanowicz's summary, AC 2014 article.
- Oppenheimer, Blade Runner 2049, Dune: unchanged from V3 (not re-researched here).

## 2. Computation method (VERIFIED computation; palettes PROPOSED)
Script: `$TMPDIR/v4/{lib,pal,a1,chart,ref,gen}.py` (session-local, pure Python, no installs).
- WCAG 2 contrast ratio on sRGB relative luminance. Thresholds: text 4.5:1 (SC 1.4.3), UI components/graphics 3:1 (SC 1.4.11, VERIFIED in V3; WCAG Understanding page re-fetched: chart lines/graphical objects needed for understanding need 3:1 vs adjacent colours; text inside graphics still needs 4.5:1; overlaps between rarely-touching lines need no mutual contrast) https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html
- CVD simulation: Machado et al. 2009 matrices, severity 1.0 (dichromat worst case: protanopia, deuteranopia, tritanopia) applied in LINEAR RGB, clipped. Matrix coefficients typed from memory (INFERRED; they reproduce expected behaviour, e.g. Okabe-Ito scores below).
- Distance metric: CIEDE2000 (dE00) in CIELAB D65, computed after CVD transform, minimum over all colour pairs in a set. (V3 used CIE76; numbers are NOT comparable with V3.)
- Thresholds chosen (PROPOSED heuristics, no standard exists): dE00 about 2.3 is one just-noticeable difference (INFERRED, colour-science convention). For adjacent marks in small charts I require >=20 for normal vision and >=10 for each simulated CVD view, and >=3:1 vs both background and surface for every series colour. Rationale: ~4x JND survives anti-aliasing, small markers and screen variation; Okabe-Ito (designed for CVD) scores 10.9-12.2 under CVD on the same metric, so 10 is reachable and not arbitrary. Simulated dE is an approximation: anomalous trichromats see less loss than dichromats; real devices vary.
- Optimiser: for each theme-mode, candidate pool of OKLCH grid colours (L .28-.91, C .04-.19, hue every 10 degrees) filtered to >=3:1 vs background and surface; series 1 fixed to the theme primary (identity); remaining chosen by random-restart hill-climb maximising min(normal/2, deut, prot, trit); 6-set = best 6-subset of the 8-set that keeps series 1.

IMPORTANT: automated contrast and CVD numbers are necessary but NOT sufficient for WCAG 2.2 AA conformance. Not covered: real focus order/visibility in context (2.4.7/2.4.11), target size (2.5.8), text spacing/reflow, non-text content alternatives, state/role semantics, motion, screen-reader behaviour, forced-colors and prefers-contrast rendering, anti-aliased/thin-line contrast, hover/pressed state colours, and manual review on real devices. Treat the numbers as gates for design hypotheses.

## 3. Part 2 solutions

### 3.1 Revised PROPOSED palettes (approved modes only) and computed contrast
Roles: bg, surface, text, muted, border, primary, onPrimary, secondary, destructive, success, warning, info, focus. Full hex and per-pair numbers are in the HTML. Summary of WCAG ratios (targets: text 4.5, UI 3.0):

| theme-mode | text/bg | muted/bg | border/bg | primary/bg | onPrimary/primary | destructive/bg | success/bg | warning/bg | info/bg | focus/bg |
|---|---|---|---|---|---|---|---|---|---|---|
| Pitlane dark (bg #141416) | 15.90 | 7.49 | 3.43 | 3.85 | 4.77 | 7.41 | 8.92 | 9.74 | 8.62 | 18.40 |
| Meadowlight light (#FBF7EA) | 13.97 | 6.32 | 3.80 | 4.85 | 5.20 | 6.10 | 5.28 | 5.53 | 6.01 | 16.24 |
| Emberplate dark (#121212) | 15.84 | 7.41 | 3.52 | 9.06 | 8.96 | 6.45 | 8.42 | 12.93 | 7.92 | 18.73 |
| Sodium Haze dark (#0D1219) | 15.79 | 7.02 | 3.47 | 9.36 | 9.21 | 6.85 | 10.63 | 13.01 | 9.33 | 18.79 |
| Patisserie light (#FBEFF1) | 15.11 | 6.77 | 4.08 | 7.08 | 7.94 | 6.15 | 5.47 | 6.32 | 5.37 | 15.51 |
| Hazeline light (#EFE5D2) | 12.65 | 6.26 | 3.58 | 4.98 | 6.23 | 5.98 | 5.25 | 5.40 | 5.33 | 13.93 |
| Hazeline dark (#1E1812) | 14.19 | 7.52 | 3.45 | 10.57 | 10.57 | 7.03 | 8.07 | 9.02 | 8.46 | 17.58 |

All pass their thresholds, including each role against `surface` (lowest: Meadowlight/Pitlane border vs surface 3.41/3.10; Patisserie success vs surface 4.76). Two repairs were needed from my first draft (Meadowlight border 2.99 vs surface; Hazeline-light success 3.70 and Patisserie warning 4.49 vs surface); the first-draft values are not used. Primary buttons: Pitlane's red fill is 3.85:1 vs bg (passes 3:1 as a UI shape; its label is 4.77:1).
Focus ring: with a 2px offset the ring's adjacent colours are bg (>=15.5:1 everywhere). Against primary fills it is only 1.7-4.8:1, so the ring must be offset or double-stroked (PROPOSED); Focus Appearance 2.4.13 is AAA, not AA (V3).

### 3.2 (i) Pitlane: brand red vs error/destructive
Problem: brand red (hue 29) and a typical error red are the same hue. Candidates tested (dE00 normal/deut/prot/trit, brand #D93025 vs destructive):
| Option | Destructive | dE00 n/d/p/t | Notes |
|---|---|---|---|
| Old V3 | #FF5A47 (h30) | 12.0 / 11.0 / 12.7 / 8.5 | same hue family, only lightness differs |
| B | #FF6B6B (h23) | 16.5 / 14.3 / 19.3 / 12.8 | marginal |
| A (chosen) | #FF7A93 (h10, L.74 vs brand L.58) | 23.9 / 20.7 / 29.7 / 17.5 | lighter, pinker; still red-family |
| C | brand moved to cyan | 67.7 / 31.6 / 18.6 / 64.5 | removes defining red from controls; rejected as default |
Evaluation of levers (PROPOSED): lightness/chroma separation (A) gives a measurable gap and survives CVD because the gap is mostly lightness; distinct interaction variants (destructive = dashed outline button, never a filled red fill, so the filled red always means "brand/primary"); iconography (trash on destructive actions, octagon-x on errors); text labels ("Delete", "Error:"); non-colour status (left border bar + icon). Brand red stays on identity surfaces (primary fill, selected-row bar, livery stripe). Recommend A + dashed-outline treatment + icon + text; keep C as a fallback if usability testing shows confusion. Residual: red-family adjacency cannot be fully removed by colour; the non-colour cues are the actual guarantee (SC 1.4.1).

### 3.3 (ii) Meadowlight: green brand vs success
| Option | Success | dE00 n/d/p/t vs brand #3F7A2F | Notes |
|---|---|---|---|
| B | #1E7A4F (h158) | 9.0 / 9.1 / 8.2 / 4.5 | too close |
| A (chosen) | #0B7467 (h181 teal-green) | 18.4 / 22.5 / 18.8 / 4.8 | clear for red-green CVD |
| C | #0F766E (h186) | 20.3 / 25.2 / 20.9 / 5.1 | slightly bluer; also viable |
| D | pink primary (#A63A70) vs teal success | 46.4 / 2.6 / 18.5 / 55.7 | pink/teal collapses under deuteranopia |
Recommend A: keep grass green as the defining brand/primary and move success to teal-green with a check icon and the word "Success". Tritan dE (4.8) is weak, so success must never rely on hue alone. Rejected: making primary pink (D) as default because it only helps normal vision. Also note Midsommar's film semantics (green = ceremony) are not UI semantics; document that the mapping is by design.

### 3.4 (iii) Sodium Haze vs Emberplate (and other dark themes)
V3 accents: hue 46 vs 44 (OKLCH), both dark, near-identical. Current accent geometry (OKLCH hue / chroma) for all four dark modes:
| Dark theme | Interactive primary | OKLCH L / C / h |
|---|---|---|
| Pitlane | #D93025 | .58 / .21 / 29 |
| Emberplate | #F5A32B | .78 / .16 / 70 |
| Sodium Haze | #2FC8E0 (orange #FF8A3D kept as signature token, h51) | .77 / .12 / 211 |
| Hazeline dark | #D9C7A0 | .83 / .06 / 86 |
Pair differences (hue / chroma ratio): Pitlane-Emberplate 41 / 1.32; Pitlane-Sodium 178; Emberplate-Sodium 141; Emberplate-Hazeline 16 / 2.80; Sodium-Hazeline 125. All satisfy the PROPOSED rule from THEME-PROPOSAL (hue >=40, or chroma ratio >=1.5 AND different bg tint and secondary): Emberplate-Hazeline passes on chroma ratio 2.8 + bg (pure neutral vs warm brown) + secondary (silver vs rust). Solution, not removal: Sodium Haze keeps its defining orange haze as a decorative/highlight token but moves the INTERACTIVE primary to cyan and neon pink secondary (background blue-tinted, chroma .016 h257); Emberplate keeps a single ember orange shifted to amber-orange h70 on pure-neutral graphite; Hazeline dark primary becomes pale sand (not orange) with rust as secondary. Residual (UNRESOLVED): Sodium Haze signature orange (#FF8A3D) vs Emberplate primary (dE00 12.7 normal, 3.0 deut): differ only by bg tint and role; if both appear side by side in a gallery they will read as cousins. Also Sodium Haze warning (yellow #FFD23F, h91) vs signature orange: dE00 27.2/10.5/16.1/18.3 - acceptable, with triangle icon. Owner decision needed: accept orange as non-interactive signature in Sodium Haze, and accept Hazeline's mode-divergent primary (rust light / sand dark).

### 3.5 (iv) Chart palettes
Reference categorical sets scored with the same script (hex values typed from memory = INFERRED; Okabe-Ito design principles VERIFIED at https://jfly.uni-koeln.de/color/ - it publishes the palette only as an image):
| Set | min dE00 norm/deut/prot/trit | colours >=3:1 on white / on #141416 |
|---|---|---|
| Okabe-Ito 7 chromatic | 21.7 / 11.6 / 12.2 / 10.9 | 4 of 7 / 7 of 7 |
| Okabe-Ito 8 with black | same | 5/8 on white; black fails on dark (1.14) |
| Tableau10 first 6 | 22.1 / 0.7 / 6.2 / 9.7 | 3 / 6 |
| Tableau10 first 8 | 18.1 / 0.7 / 4.1 / 8.0 | 4 / 8 |
| ColorBrewer Dark2 6 | 19.3 / 3.3 / 6.0 / 5.8 | 4 / 6 |
| ColorBrewer Dark2 8 | 17.4 / 3.3 / 2.1 / 5.8 | 6 / 8 |
| Viridis 6 stops | 18.5 / 11.4 / 9.3 / 11.7 | 3 / 4 |
| Viridis 8 stops | 12.4 / 8.4 / 5.3 / 8.0 | 5 / 5 |
Reading: only Okabe-Ito and (6-stop) Viridis meet roughly dE00 >=10 under CVD; neither passes 3:1 against light surfaces for most members, and neither is theme-flavoured. Tableau/ColorBrewer qualitative sets are not CVD-safe at 6-8 (deut 0.7-3.3). Viridis is a sequential map; using it as categorical colours is a misuse unless ordered.
Design-system guidance VERIFIED from https://primer.style/product/ui-patterns/data-visualization/: cap line charts at 5 lines, stacked areas 3-5, pies 5, bars ~10; "No color set works across the full color-blindness spectrum while also keeping a 3:1 contrast ratio between all colors" so "any chart needs to use more than only color"; all marks need 3:1 vs background; muted colours need an outline; lines need distinct stroke styles and marker shapes starting with a circle; a legend is required unless directly labelled. Carbon (https://carbondesignsystem.com/data-visualization/color-palettes/): 14-colour sequential-order palette; no CVD or contrast guidance on the fetched page (UNKNOWN beyond that). Adobe Spectrum, ColorBrewer: nothing usable fetched (UNKNOWN).

Optimiser result per approved mode (series 1 = theme primary; all >=3:1 vs bg and surface; lowest series contrast shown):
| theme-mode | 6-series min dE00 n/d/p/t | 8-series min dE00 n/d/p/t | min contrast |
|---|---|---|---|
| Pitlane dark | 28.2 / 14.6 / 14.3 / 15.5 | 26.8 / 13.6 / 14.1 / 13.7 | 3.32 |
| Meadowlight light | 25.4 / 11.7 / 11.9 / 17.2 | 22.7 / 11.6 / 11.9 / 11.0 | 3.11 |
| Emberplate dark | 25.7 / 15.8 / 17.6 / 18.1 | 25.3 / 14.4 / 13.0 / 16.2 | 3.01 |
| Sodium Haze dark | 26.9 / 15.2 / 16.1 / 14.9 | 25.4 / 15.2 / 13.4 / 13.5 | 3.02 |
| Patisserie light | 25.4 / 13.6 / 12.5 / 15.3 | 23.2 / 11.6 / 12.5 / 11.6 | 3.02 |
| Hazeline light | 24.0 / 13.2 / 12.1 / 11.9 | 22.0 / 11.3 / 12.1 / 11.9 | 3.25 |
| Hazeline dark | 24.7 / 14.0 / 11.7 / 15.3 | 23.4 / 13.6 / 11.7 / 12.5 | 3.02 |
Hex sets are in the HTML (6-series) and reproducible with the script. So the V3 failure (deut dE76 0.6-7.4, light marks 1.9-2.6:1) is solvable numerically under the chosen thresholds. Caveats (honest): (1) the optimiser exploits extreme lightness (near-black marks in light mode, near-white in dark), which can look un-themed; the sets are a feasibility envelope, to be curated by a designer and re-scored. (2) Series 1 only is tied to the theme; the rest have no cinematic fidelity. (3) Everything is 3.0-3.3:1 at the low end, i.e. no margin for anti-aliased thin lines; use 2px lines + marker outlines. (4) 8 series is past Primer's 5-line guidance; default to 6 and prefer direct labels/facets above that.
Non-colour channels (PROPOSED, SC 1.4.1): distinct marker shape per series (circle, square, triangle, diamond, cross, star), dash styles for lines, pattern fills for bars/areas (solid, diagonal, dots, horizontal, cross-hatch, vertical), direct end-of-line labels plus value labels (the WCAG Understanding page treats text-labelled values as carrying the information), 1px surface-colour separators between adjacent areas. The HTML demonstrates these.

### 3.6 Semantic status set under CVD (all theme-modes)
Minimum dE00 among primary/destructive/success/warning/info (normal / deut / prot / trit): Pitlane 23.9/1.3/13.3/8.9; Meadowlight 18.4/1.6/7.3/4.8; Emberplate 17.6/5.9/10.5/10.0; Sodium Haze 20.5/5.6/8.4/5.1; Patisserie 21.1/3.3/8.3/7.6; Hazeline light 17.3/1.5/3.2/6.8; Hazeline dark 13.8/2.2/7.2/7.2. Under deuteranopia some status/brand pairs are near-identical (as expected for red/green/olive families). This is why every status needs a distinct icon SHAPE (check circle, triangle, octagon, info circle) plus a text label; hue is supplementary only. Pitlane dark and Hazeline light are the weakest; they should get explicit review.

### 3.7 Cross-cutting PROPOSED rules
1. Brand colour never doubles as the sole status colour; semantic roles keep their own tokens with icon + text.
2. Destructive actions use a structurally different variant (dashed outline + icon + verb), not a hue swap.
3. Focus ring is offset (>=2px gap) or double-stroked with >=3:1 vs both adjacent surfaces.
4. Chart tokens (`chart.1..8`) are defined per mode; default 6; all marks >=3:1 vs surface; CI checks dE00 floors (CVD >=10; normal >=20) plus 3:1; every chart ships markers/patterns/labels.
5. Per-theme `prefers-contrast: more` and `forced-colors` mappings remain required (V3).
6. Mode policy: ship only approved modes; single-mode themes do not invert (Sodium Haze, Emberplate, Pitlane dark; Midsommar, Budapest light; Dune both).

## 4. Fidelity re-assessment after sourcing (PROPOSED judgments)
| Theme | Documented fidelity basis (this pass) | Effect on proposal |
|---|---|---|
| Pitlane (Rush) | Saturated but not washed-out, bold car colours (R4), archive-matched, 70s feel with modern slant (R3); no hue list | Bold racing red with cyan counter-accent is a defensible hypothesis; fidelity "medium-low"; dark mode is a product choice not a sourced fact |
| Meadowlight (Midsommar) | Technicolor-inspired richness, white costume base, halation, daylight, flora, yellow/blue/gold symbolism (M1-M6) | Light mode strongly supported; green brand plausible (flora, May Queen green); yellow/blue are death/ritual signals in film - use as secondary/info with care, not as success/warning |
| Patisserie (Budapest) | Pink hotel intent, pastels, boosted pinks/purple/red rug (G3-G4, G6); colour tests on film | Plum/pink with lobby red and powder blue consistent; palette hexes still hypotheses; "aubergine dark" dropped (not approved, not sourced) |

## 5. Decisions and open items for owner (nothing is decided)
1. Approve the semantic strategy: keep defining colours, separate by lightness/hue/structure + mandatory icons/labels (Sections 3.2-3.4).
2. Accept or reject Sodium Haze orange as non-interactive signature token with cyan primary; accept Hazeline mode-divergent primary.
3. Approve chart direction (CIEDE2000 floors, 6 default series, markers/patterns/labels) and commission a designer curation pass of the optimiser output.
4. Obtain unread sources manually: BC Rush `?p=1533`, BC Midsommar `?p=22468`, Filmmaker `?p=93700`, AC Oct 2013 (Rush), AC Budapest 2014, KCRW Stockhausen; Kodak/ARRI/ICG/Oscar materials for these films not located.
5. Verify Machado matrix coefficients and Okabe-Ito/Tableau/ColorBrewer hex values against official sources before CI adoption (typed from memory).
6. Trademark clearance for all provisional names still outstanding (V3); no film assets, titles or marks used in the HTML.
7. Manual WCAG 2.2 AA audit remains required (see Section 2).

## 6. Files
- Written: `docs/research/reports/V4-theme-sourcing-and-semantics.md`, `docs/research/proposals/theme-visual-proposal.html`.
- Session-local scripts and JSON (not part of repo): `$TMPDIR/v4/`.
