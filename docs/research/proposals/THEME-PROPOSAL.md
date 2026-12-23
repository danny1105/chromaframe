# Updated cinematic theme proposal (PROPOSED; supersedes report E's 7-theme list)

Owner decision (user-stated, binding for research): initial theme research candidates are exactly six: Rush, Midsommar, Oppenheimer, Blade Runner 2049, The Grand Budapest Hotel, Dune. No film is excluded for palette overlap; overlaps are resolved by differentiation rules. Final palettes, public names and modes remain subject to owner review. Nothing is implemented.

Detailed evidence, sources and computed contrast numbers: `reports/V3-six-film-themes.md`. All palettes are hand-curated hypotheses (no frame extraction performed). Names are provisional and UNCHECKED for trademarks; film titles appear only as credited inspiration.

| Film | Provisional public name | Proposed modes | Documented intent strength | Principal risk | Proposed mitigation |
|---|---|---|---|---|---|
| Rush | Pitlane | light primary + dark | Medium-low (Dod Mantle interview; grade facts missing) | red accent collides with error | separate brand red from error (shift hue/chroma, pair with icon + label); cyan counter-accent |
| Midsommar | Meadowlight | light primary, dark optional | Low (palette not documented in primary sources) | green accent collides with success | floral/pink or yellow accent; keep green for success only |
| Oppenheimer | Emberplate | dark primary, light "silver" optional | Medium (stocks/structure documented, palette not) | accent too close to Sodium Haze | neutral graphite + ember, shift accent toward red-orange |
| Blade Runner 2049 | Sodium Haze | dark only | High (gels and looks documented) | orange near warning amber; near Emberplate | keep warning yellower; accent from cyan/magenta axis; blue-tinted neutrals |
| Grand Budapest | Patisserie | light primary, dark aubergine optional | Low-medium | chart colours confusable (protan) | lightness-ramped chart set + patterns |
| Dune | Hazeline | both | High (Fraser quotes on restraint) | low chroma = weak hue separation | rely on lightness steps, shape and labels; sand/slate neutrals |

Differentiation rule (PROPOSED, CI-checkable): any two themes' primary accents differ in OKLCH hue by >= 40 degrees OR chroma ratio >= 1.5 AND differ in background tint hue and secondary hue. Nearest collision to fix first: Sodium Haze vs Emberplate (hue 46 vs 44).

Evaluation scorecard per owner criteria (to be filled by the theme-research stories E03, scores 0-3): distinctiveness, cinematic fidelity (with evidence strength), colour coherence, application usability, accessibility, semantic token coverage, visual differentiation.

Accessibility findings affecting all themes (VERIFIED computation on PROPOSED hexes): text/UI pairs pass AA; chart palettes need redesign (CVD ΔE and 3:1 on bg); status must never rely on hue alone (icon + label); every theme needs `prefers-contrast: more` and `forced-colors` mappings.

Mode policy (PROPOSED): each theme declares supported modes; single-mode themes stay in their mode under system preference unless the consumer opts into a derived inversion; no theme ships a mode that contradicts its documented intent (Sodium Haze dark-only).

IP policy (PROPOSED, not legal advice): original public names; film titles only in docs as factual credits with a no-affiliation disclaimer; none in package names, theme IDs, keywords, domains; no stills/posters/logos/fonts; trademark search per final name; counsel review before publication.

Open decisions: extra sourcing pass for Rush/Midsommar/Budapest; resolve orange adjacency; approve CVD-driven chart redesign; modes per theme; name clearance.

---
## Addendum (checkpoint 2): owner mode directions and V4 results
Owner-approved starting directions replace the modes in the table above: Rush dark; Midsommar light; Oppenheimer dark; Blade Runner 2049 dark; Grand Budapest light; Dune light + dark (not final palette approvals). Sourcing pass, semantic-colour strategies and chart analysis are in `../reports/V4-theme-sourcing-and-semantics.md`; the visual proposal is `theme-visual-proposal.html` (PROPOSAL, hypotheses, not frame extractions). Where this file and V4 differ on palettes or semantic colours, V4 is the later proposal; neither is approved.

---
## Addendum (checkpoint 3): owner-approved semantic directions and remaining decisions
**Approved directions (not final token values or names, which stay subject to visual review):**
- Pitlane retains its signature racing red. Meadowlight retains its signature green; Meadowlight success may use a differentiated teal-green. Sodium Haze uses cyan as the interactive primary, keeping orange as a decorative/atmospheric signature. Emberplate retains its historical amber-orange. A theme may use similar hues for brand and semantic colors if their meanings stay clearly distinguishable. Defining cinematic colours are not removed unnecessarily.
- Status information must never depend on colour alone (icon shape plus text label at minimum).
- **Dashed outlines are NOT the default destructive treatment** (this reverses a V4 suggestion). To investigate: solid borders, differentiated lightness, explicit labels ("Delete"), icons, and interaction hierarchy (e.g. destructive appears only after confirmation, secondary prominence). Results need a visual review.
- **Chart palettes remain unapproved.** Before any finalization: verify the colour-vision-deficiency simulation coefficients against credible sources (V4's Machado matrices were typed from memory = INFERRED); document the simulation methodology; test categorical series differentiation; evaluate marker shapes, line styles, patterns and direct labels; do a visual review; avoid relying solely on extreme lightness differences (V4's optimizer did).
- No WCAG 2.2 AA compliance claim until the relevant implementation has been evaluated; automated contrast and colour-separation tests are necessary but insufficient.

**Remaining theme decisions (OPEN):** destructive-action treatment per theme after investigation; Sodium Haze orange vs Emberplate amber-orange closeness side by side (V4: dE00 12.7 normal, 3.0 deuteranopia); Hazeline's primaries (rust light / sand dark) acceptance; palettes for Oppenheimer, Grand Budapest, Dune and Rush not yet visually reviewed; chart palette strategy and thresholds; final public names; manual reading of blocked sources for Rush, Midsommar, Grand Budapest; designer pass on the visual proposal.

**Architecture consideration (future, deferred):** keep the canonical cinematic palette separable from application semantic tokens and from platform-specific mappings (see epic E11).
