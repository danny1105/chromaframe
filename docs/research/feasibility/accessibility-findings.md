# Accessibility findings (E01-S10b evidence summary)

Supports `docs/adr/0002-headless-foundation.md`. **These are automated-test and keyboard-script results. They are not proof of accessibility compliance and support no conformance claim.** Labels: MEASURED, DOCUMENTED, SOURCE-READ, JUDGMENT, UNKNOWN. Nothing was suppressed in tests and no library internals were modified.

## 1. Base UI focus guard in WebKit: UNRESOLVED, not a confirmed user-facing defect
- MEASURED: `axe-core` 4.14.1 reports rule `aria-command-name` on `<span data-type="inside" tabindex="0" data-base-ui-focus-guard role="button">` in the open Base UI Dialog in Playwright WebKit 27.2 only (Chromium and Firefox: no violations). The React Aria Components dialog had no violations in all three browsers.
- SOURCE-READ (`@base-ui/react` 1.10.0, focus-guard utility): the guard is visually hidden, `tabIndex=0`, and receives `role="button"` and loses `aria-hidden` when the platform flag for VoiceOver and the WebKit engine are both set. The in-source comment says VoiceOver's virtual cursor reaches focus handling only through focusable elements with a button role. The flag means any Apple platform; actual screen-reader activation is not detectable.
- Classification (JUDGMENT): reproducible, deliberately coded library behaviour, applied whether or not a screen reader runs; not an integration error (the fixture does not touch the guards). The axe report is accurate about the DOM. Whether it harms a VoiceOver user is UNKNOWN.
- DOCUMENTED: no matching upstream issue found on the first search-results page (not exhaustive). A related issue about `aria-hidden-focus` from focus guards was closed upstream as expected behaviour.
- Status: open, library-attributed finding; stays unresolved until manual testing.

## 2. Tooltip semantics differ
- MEASURED (all browsers): Base UI popup has no `role` and the trigger has no `aria-describedby`; React Aria Components popup has `role="tooltip"` and the trigger has `aria-describedby` while open.
- DOCUMENTED: the ARIA Authoring Practices tooltip pattern uses `role="tooltip"` referenced by `aria-describedby` (the page is marked work in progress). Base UI documents tooltips as visual-only hints that do not replace labelling the trigger and that are disabled on touch.
- Classification (JUDGMENT): a design difference, not a bug. A ChromaFrame Tooltip contract would need to require a labelled trigger either way. Assistive-technology impact: UNKNOWN until tested.

## 3. Select keyboard behaviour differs
Documented in `headless-evaluation.md`. The ARIA Authoring Practices select-only combobox keeps DOM focus on the combobox with `aria-activedescendant` (Tab selects the focused option, closes and moves on); in both libraries measured focus moved to an option element in the popup after opening. Neither library matches the pattern exactly; screen-reader behaviour is UNKNOWN.

## 4. Forced colors and high contrast
Playwright emulation: Chromium and Firefox apply the forced palette equally for both libraries; WebKit matches the media query but applies no forced palette, so the check is not meaningful there (UNKNOWN). Real Windows High Contrast: not tested (UNKNOWN).

## 5. Manual tests still required (results UNKNOWN until a person performs them)
Assigned to E10-S04 (and E02-S05, E10-S05 for forced colors); results must be recorded or the limitation disclosed before any public accessibility claim.
- macOS Safari with VoiceOver: open a React Aria Components dialog and, for comparison, a Base UI dialog; move with the virtual cursor from start to end and back, note any unnamed "button" announcement; Tab through, note unexpected stops; confirm focus returns to the trigger on close.
- Tooltip on an icon-only button with NVDA (Firefox or Chrome) and VoiceOver (Safari): is the description announced on focus, and is the control named without the tooltip?
- Select: open, navigate, Tab and Escape with NVDA and VoiceOver; note value and focus announcements.
- Windows High Contrast and Safari forced-colors rendering of focus rings, borders and selected states.
