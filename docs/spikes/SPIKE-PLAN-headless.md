# Story E01-S02 (proposed): Headless foundation feasibility spike, Base UI vs React Aria Components

Status: plan approved in principle (see `SPIKE-EXECUTION-PLAN.md`); execution in progress in a throwaway directory outside this repository. Results are not final and select no production dependency.

## Goal
Select one accessible-primitive foundation (or a justified split) with objective evidence. Not a generalized abstraction over multiple libraries; no adapter layer that supports both.

## Scope: smallest representative implementations
Five components, each implemented twice (Base UI, RAC) in a throwaway workspace (`spike/` outside `src/`, never published, deleted or archived after the ADR):

| # | Component | Minimum implementation |
|---|---|---|
| 1 | Dialog (+ Alert Dialog behavior) | Modal with title/description, focus trap + restore, Escape/outside-press, nested confirm dialog, scroll lock |
| 2 | Select | Single, grouped, disabled option, native form value, controlled/uncontrolled |
| 3 | Combobox | Async options via input callback, multiple selection, empty/loading state, groups, 5,000-item list with an external virtualizer attempt |
| 4 | Date Range Picker | RAC: native component. Base UI: none provided, so evaluate the cost of the three options: (a) react-day-picker + our own field, (b) adopt RAC for dates only, (c) defer. Report consequences honestly; do not fake equivalence |
| 5 | Tooltip | Hover/focus/keyboard, delay group, touch behavior, portal theming |

Common harness: one token CSS file with two throwaway themes (light + a dark cinematic one) scoped by `data-cin-theme` on an ancestor, so portal theming is tested for real.

## Evaluation criteria and measurement method

| Criterion | How measured | Evidence type |
|---|---|---|
| Accessibility | axe-core in Playwright; manual VoiceOver pass on each component; compare to WAI-ARIA APG pattern checklist | tests + notes |
| Keyboard behavior | scripted Playwright key sequences matching the contract (Tab, arrows, Home/End, typeahead, Escape, Enter/Space) | pass/fail counts |
| Focus management | focus trap, restore-on-close, initial focus, nested overlays; scripted | pass/fail |
| Composition | can we express our anatomy (slots, icons, custom option render) without forking DOM? count of escape hatches needed | qualitative + LOC |
| Styling flexibility | styling only via CSS classes/data-attrs/CSS vars; no inline style needed; no runtime style injection | pass/fail |
| Semantic token integration | all visuals driven by `--cin-*` semantic tokens; no component tokens needed beyond declared | pass/fail |
| Portal theming | portalled content inherits theme scope (documented container mechanism); nested themes work | pass/fail |
| TypeScript DX | generics for option values, autocompletion of props, error clarity; count of `any`/casts needed | qualitative + counts |
| Controlled/uncontrolled | both modes work and warn correctly on switching | pass/fail |
| React compatibility | runs on React 18.3 and 19.x (StrictMode on) | pass/fail |
| SSR/hydration | renderToString + hydrate with no mismatch warnings; stable ids; Next.js App Router fixture with 'use client' boundary | pass/fail |
| Bundle impact | production build of each component, min+gzip incl. shared deps, measured with the same bundler config | numbers |
| Dependency footprint | production dependency count, transitive count, total unpacked size, licenses | numbers |
| Implementation complexity | LOC and number of concepts needed to reach contract parity | numbers |
| Long-term maintenance | release cadence, maintainer org, open-issue triage, roadmap, breaking-change history over 12 months (primary sources) | evidence |
| i18n/RTL | built-in strings and RTL behavior for the five components | evidence |

## Decision matrix (weights proposed; owner may change before execution)

| Criterion | Weight |
|---|---|
| Accessibility + keyboard + focus | 25 |
| Coverage of needed components (dates, tables, trees) vs external deps required | 15 |
| Styling/token/portal-theming fit | 15 |
| SSR/RSC + React 18/19 compatibility | 10 |
| Bundle + dependency footprint | 10 |
| TypeScript DX + composition | 10 |
| Long-term maintenance and governance risk | 10 |
| Implementation complexity / time to contract parity | 5 |

Scoring 0-3 per criterion per library with the evidence cited next to each score. The weighted totals and any veto are reported; a decision is made by the owner, not by the score alone.

## Objective acceptance criteria (defined before running)
A library is **eligible** only if all hold:
1. All five spike components pass axe with zero serious/critical violations and pass the scripted keyboard sequences.
2. Portalled content picks up the theme scope without global-selector hacks.
3. No hydration warnings under SSR for all components; works with React 19 and 18.3 (if 18 stays in the support policy).
4. All visuals achievable through public styling hooks (no patching internals, no `!important`).
5. License MIT/Apache-2.0 and no unresolved critical maintenance risk.

**Veto/consequence rules:**
- If a library lacks a needed component, the cost of the external path (dependency, theming gap, a11y gap) is counted as a negative, not skipped.
- If the winner cannot supply dates, the ADR must state whether dates come from the other library (accepting two primitive dependencies, with an explicit boundary) or are deferred to Tier 3 late.

## Deliverables
- ADR `docs/adr/0002-headless-foundation.md` (Accepted only by owner).
- Spike report with the scored matrix, raw measurements, and reproduction commands.
- List of unresolved unknowns.
- Spike code is archived on a branch or deleted; it never enters `src/`.

## Size and sequencing (each <= 400 lines, separately reviewable)
1. S02a harness + token/theme fixtures + test scripts.
2. S02b Dialog + Tooltip x2 libs.
3. S02c Select + Combobox x2.
4. S02d Date Range Picker evaluation (+ react-day-picker option).
5. S02e measurements and report; ADR draft.

## Execution requirements (needs owner approval before running)
- Installing dev dependencies in a throwaway directory; network access to the npm registry through the sandbox (currently blocked for `npm install`/`npm view`; the owner may need to allow it or run installs themselves).
- Playwright browsers (large download).
