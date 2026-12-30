# Browser testing handover (E04-S11b)

What the owner-run Chromium checks of the packed consumer smoke test demonstrate, how to reproduce them, and what they do not cover. Evidence labels: **MEASURED** (owner-run output), **SOURCE-READ** (read from the repository), **UNVERIFIED** (no evidence). Where this page and `../epic.md` differ, `../epic.md` wins.

Baseline: `main` at `1492bd5` (PR #35, E04-S11b-2b, squash of `34fbc1c`; one parent `7439ae9`; tree identical to the PR tip). The harness arrived in #33 and #34 (`da64d82`, `7439ae9`) and the scenarios in #35.

## 1. Environment

| Item | Value | Source |
|---|---|---|
| Chromium | 161.0.8219.4 (the checker prints it as `info chromium …`) | MEASURED |
| Playwright | 1.66.1, from a `node_modules` directory outside this repository (the owner's local spike setup); never installed into this repository or the consumer | SOURCE-READ (that directory's `package.json`) |
| Node | 24.24.0 (`.nvmrc`); npm 11.21.3 | MEASURED |
| Library stack under test | react / react-dom 19.3.1, react-aria 3.54.0, react-aria-components 1.23.0, vite 8.4.5, TypeScript 7.1.2, jsdom 31.3.0 | SOURCE-READ (`package.json`) |
| Viewport and display | 1000x800, device pixel ratio 1, `reducedMotion: reduce`, emulated `colorScheme` per scenario | SOURCE-READ (`scripts/consumer/scenarios.cjs`) |

**What is tested.** The built **package tarball**, not the source workspace: the harness builds the library, runs `npm pack`, installs the real tarball into a temporary consumer outside the repository (73 files: the built `dist` JS, declarations and CSS, plus LICENSE, README and `package.json`), builds ten fixture pages with the consumer's own Vite and tests the production build.

**Prerequisites.** Node 24.24.0 (`nvm use`; a Node outside jsdom's supported range is refused with a message naming `nvm use`); Playwright with its Chromium available in a directory you pass as `CIN_BROWSER_NODE_PATH`.

**Commands.** There is no separate fixture start step: the harness builds the pages and serves only the build directory on an ephemeral `127.0.0.1` port, then stops the server and removes the temporary directory.

```
nvm use 24.24.0
npm run test:consumer                      # build, tarball, strict TypeScript, Vite build, jsdom render matrix (no browser)
CIN_BROWSER_NODE_PATH=<dir containing node_modules/playwright> npm run test:consumer -- --browser
CIN_BROWSER_NODE_PATH=<dir> npm run test:consumer -- --browser --drop-token --cin-space-4   # negative test
```

## 2. Coverage and evidence

Evidence for every row below is the final owner-run Chromium run of the tree that became #35 (30 Dec 2026; the later commit `34fbc1c` only moved the Node preflight, which does not affect the browser scenarios). Its output (259 `ok` lines, no `FAIL`, no `warn`) is held by the owner as a local log (339 lines, sha256 `80b6430a9d3944b0c8acec56f6c7fc56362c36273d729df9c8c293455aeae8ba`); this repository does not contain it. The log contains no private path, credential or machine-specific data; it is not committed because its 339 lines would not fit the 400-line cap and most of its `info` lines are layout-dependent noise. A byte-identical copy can be attached to the pull request. The 259 are reconciled below the table. Code: scenarios in `scripts/consumer/scenarios.cjs` (section numbers below), fixture in `scripts/consumer/interactions.mjs`. Expected colours come from the theme palette data (`primitives` and `semantic`), never from the built CSS or the components.

| # | Scenario | Expected | Observed | `ok` lines |
|---|---|---|---|---|
| 1 | Pitlane (dark only) and Meadowlight light, dark, system, each under an emulated OS light or dark preference: Button, Input, heading, text, provider surface and provider token, plus the portaled Dialog | Each computed colour equals the palette colour (tolerance 2 in RGB) | All matched in the six cases | 72 |
| 2 | Meadowlight `system` with the OS preference changed to dark, light and dark again while mounted | Colours follow the OS; same DOM elements, no remount | Matched; "same elements, no remount" held each time | 30 |
| 3 | Programmatic theme and mode switching (Meadowlight dark, Pitlane, Meadowlight system, Meadowlight light) with tagged elements, typed values, a chosen Select option, focus, an open Dialog and an open Select list | Same DOM nodes, values, selection and focus unchanged; open overlays keep identity; computed styles update | Held at every step | 52 |
| 4 | Nested Pitlane provider inside an outer provider switched light then dark | The outer scope shows its own palette in both modes; the inner scope keeps the Pitlane colours | Held | 22 (18 outer, 4 inner) |
| 5 | Keyboard: Tab order, focus ring on every stop, ArrowUp or ArrowDown and Enter in the Select | Order as in the fixture; a solid ring in the owning palette's focus colour (3px Meadowlight, 2px for the nested Pitlane button); the arrow key moves the highlighted option | Held on all nine stops | 12 |
| 6 | Native form validation | With focus outside the form, a mouse click or Enter on the focused Go button submits nothing, fires `invalid` and moves focus to the first invalid field; a valid form submits exactly once with the entered data | Held | 3 |
| 7 | Select inside a Dialog | First Escape closes only the list and restores focus to the trigger; the second closes the Dialog and restores focus to its opener | Held | 2 |
| 8 | Dialog, Select and Tooltip opened from a transformed, `overflow: hidden` ancestor with part of each overlay outside it | Fixture valid (part outside the clip); Dialog centred in the viewport; Select left-aligned and directly below its trigger; Tooltip centred above its trigger; the outside part receives the pointer (intentional `pointer-events` respected); 4 of 4 interior samples painted in the overlay surface colour (tolerance 3); the overlay is exposed in Playwright's accessibility tree | Held | 18 |

Also in the same run: no page errors or console errors on the interaction page, no page errors or failed requests on the nine coexistence pages (their criteria are recorded in `epic.md` D61 to D67), and the negative control that a removed token is reported although a probe still computes a value.

**Reconciliation of the 259 `ok` lines** (counted from the owner's log): scenario checks 211 (72 + 30 + 52 + 22 + 12 + 3 + 2 + 18, the table above) and 48 others from the coexistence harness and summary: 9 page loads without errors or failed requests, 24 per-element computed-value summaries (each line stands for several criteria), 6 outside-provider comparisons with the baseline, 6 "no theme token outside a provider" checks, 1 negative control, 1 for the interaction page without page or console errors, and the final summary line. The eight build, install and jsdom steps before the browser run and the final harness line print with a different prefix and are not counted.

Positioning, hit-testing, painted appearance and accessibility-tree exposure are separate criteria on purpose: one can pass while another fails.

**Not re-run.** The `--drop-token` negative test was observed detecting a removed token in Chromium for #34. The stricter diagnostic (exact token name and exit code 1) added in #35 is documented as script-test coverage only; no Chromium test for it is planned.

## 3. Known limitation: validation message and mouse interaction

**Observed (MEASURED, diagnostic run, nine controlled cases).** With the required Name field focused, pressing the submit button blurs the field. The field's validation message (`span.cin-field__error`, "Please fill out this field.") is then inserted in normal document flow, which moves the button down 25px (top 244 to 269) between pointer down and pointer up. The pointer is released on another element, the browser dispatches `click` on the form instead of the button, and nothing is submitted: no `submit`, no `invalid`. The final run records this as an `info` line (`{"down":244,"up":269,"clickOnGo":false}`), not a failure.

**Comparisons.** A plain native `<button type="submit">` in the same position behaved identically, so the component is not the cause. With focus outside the form (heading clicked first), with keyboard activation of the focused button, and with `form.requestSubmit()`, validation ran and focus moved to the first invalid field. Reserving 72px by padding the field's wrapper did not remove the movement (the message grows the field inside it), so that case was inconclusive and is not evidence for or against a reservation.

**Classification.** Consumer layout issue in the fixture. It was **not established as a ChromaFrame component defect.** Whether the library should reserve message space or defer the message until after a submit attempt is an owner decision and is not part of this story.

**Consumer mitigation.** Reserve space for the validation message (for example a `min-height` on the field's message area that matches one message line), or otherwise keep the submit target from moving during the pointer interaction, for example by showing messages only after a submit attempt. Verify with a real pointer sequence, not only with keyboard submission.

## 4. Explicitly unverified

Nothing below has evidence; do not infer it from the checks above.

- Firefox and WebKit (Chromium only).
- Screen readers and any manual assistive-technology testing. The accessibility-tree checks read **Playwright's tree**; they are not a screen-reader audit and not WCAG conformance evidence.
- Forced-colours mode, `prefers-contrast`, touch and other pointer types, mobile or tablet viewports (one 1000x800 viewport, device pixel ratio 1).
- React 18.2 (the peer range is `^18.2 || ^19`; the tests ran on 19.3.1).
- Colour-vision-deficiency validation (E03-S03c and E03-S04c remain deferred in `epic.md`).
- Pages deployment of `7439ae9` (D67); CI status of `1492bd5` was not read for this page.
- Any behaviour of the private application the pilot will integrate with.

## 5. Reproduction and troubleshooting

Run the commands in section 1. Output lines: `ok` (a criterion held), `FAIL <criterion> {detail}` (counted; exit 1), `warn` (a console warning), `info` (a measurement or legitimate difference). Exit 2 means tooling (Playwright or Chromium) could not be loaded or launched.

**Telling a fixture or harness problem from a library defect.**
1. Read the `FAIL` detail first. It names the computed value, the expected value and the element.
2. If the same criterion holds in the jsdom render matrix (`npm run test:consumer` without `--browser`) but fails in Chromium, suspect layout, timing or focus handling in the page, not the component logic.
3. Compare with a native control in the same position. If it behaves the same, the cause is the page layout or the browser, not the component.
4. Reproduce with a different input route (keyboard, `form.requestSubmit()`) from a state where focus starts elsewhere. Do not use forced clicks, synthetic click dispatch or automatic retries: they hide the failure being investigated.
5. Classify before changing anything: library defect, consumer integration conflict, test harness defect, known limitation or unverified behaviour. Do not change a production component without reporting the finding first.

**Capturing evidence.** Keep the whole output (`… 2>&1 | tee /tmp/cin-browser.log`), not only filtered lines. For an interaction problem, record in the page the event order (`pointerdown`, `focusin`, `pointerup`, `click`, `invalid`, `submit`) with targets and element rectangles at each step, plus `layout-shift` entries; that is how the limitation above was found. Keep such instrumentation out of the repository.

**Common causes of a failed run.** A Node outside the supported range (use `nvm use`); `CIN_BROWSER_NODE_PATH` missing or pointing at a directory without `playwright`; and a missing `@layer` order statement, which a minifier can drop from an imported CSS file (the fixtures declare it inline).
