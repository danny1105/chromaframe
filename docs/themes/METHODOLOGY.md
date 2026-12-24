# Theme methodology and provenance template (E03-S01)

Each cinematic theme starts with a brief in this directory, written from this template, and is implemented only after the owner approves the palette, the name and the supported modes (E03 acceptance). Methodology follows the epic (section 6): inspiration brief, reference palette with provenance, primitive OKLCH scales, semantic tokens, component tokens only where needed, accessibility adjustments, application-level validation. A theme overrides the semantic tier only; adding a theme touches no component code (ADR 0003).

## Brief template
1. **Status and decisions requested.** What the owner is asked to approve (palette, name, modes, values), and what is explicitly not decided.
2. **Inspiration and provenance.** The film and the documented intent, with an evidence class per claim (VERIFIED, INFERRED, UNKNOWN) and a source strength. A product decision that the sources do not support (for example a mode) is labelled as a product decision, never as sourced fact.
3. **Primitives.** Every colour as hex (for review) and OKLCH (for authoring), named by role in the palette, not by semantic use.
4. **Semantic mapping.** Every token of the contract, for every supported mode, referencing a primitive. Value tokens (radius, shadow, font families, focus-ring width) listed with their values.
5. **Contrast results.** Produced by the repository's own contrast pairs and generator, not hand-computed. Include the tightest margins. These are numeric checks against WCAG 2.2 SC 1.4.3 and 1.4.11; they are not a conformance claim.
6. **Semantics and differentiation.** How brand colour is kept distinct from danger and success (never by colour alone), and how the theme differs from the other themes.
7. **Unknowns and deferred checks.** Colour-vision-deficiency review, forced-colors and increased-contrast mapping (E02-S05), name and trademark clearance (E03-S09), application-level validation.
8. **Implementation notes.** The theme module path, its manifest, and the tests that must pass.

## Rules
- No production palette is implemented before owner approval. Nothing here is a final design.
- Names are provisional and uncleared until E03-S09. Public copy never implies endorsement by, or affiliation with, any film or rights holder.
- Fonts are system stacks until a licensing and dependency decision is made.
