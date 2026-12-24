# epic.md: ChromaFrame (provisional name), execution plan v3

**Status: v3 (initial foundation import).** Only items in the Decision Log (section 0) are approved; everything else is `PROPOSED` or `OPEN`. Stories marked `Done` in section 15a have linked evidence. A story is Done only when its acceptance criteria are met with linked evidence AND the owner has approved it; a report existing is not completion. Evidence labels: VERIFIED / INFERRED / PROPOSED / UNKNOWN (see `docs/research/VERIFICATION-RESULTS.md`). This file is the single authoritative plan; research documents under `docs/research/` are historical evidence.

## 0. Decision log (owner-approved; dates are checkpoint dates)
| # | Decision | Status |
|---|---|---|
| D1 | Name ChromaFrame is provisional and proceeds for now; **trademark clearance outstanding** (npm/GitHub availability is not clearance) | Approved |
| D2 | Project directory `chromaframe` | Approved; created |
| D3 | Personal project identity `danny1105` only; SSH auth with the personal host alias; owner creates the remote; no push without approval | Approved. Commit identity `danny1105 <danny1105@users.noreply.github.com>` confirmed. Authentication through the personal SSH host alias verified by the owner (`ssh -T` greeted `danny1105`); the plain `github.com` host may authenticate as a different account and must not be used |
| D4 | Superseded by D14 | See D14 |
| D5 | Governance directions: planning-first, stable IDs, architecture-design stories, architecture approval before dependent work, 400-changed-line hard cap, small PRs, owner approval and merge, squash-merge, identity enforcement, dependency approval, explicit release approval, tests + docs in DoD | Superseded by D15/D22 (governance v3 approved) |
| D6 | React 18+19 is the preferred initial target, to be validated in architecture work; Baseline Widely Available is the proposed browser policy (matrix to be defined) | Approved as preference |
| D7 | Principles: React, strict TypeScript, plain CSS + custom properties, zero runtime style injection goal, theme-independent components, semantic tokens, single package, independently consumable tokens, accessible primitives where appropriate, composition-oriented APIs | Approved |
| D8 | Build tool, headless dependency, docs tooling, package exports: not decided; tsdown not pre-selected | Superseded in part by D29, D30 (build tool, headless); docs tooling and token format remain open |
| D9 | E01-S02 (Base UI vs React Aria spike) approved in principle, subject to E01-S01 and prerequisites; weights fixed before running | Approved in principle |
| D10 | Six theme inspirations retained; mode directions: Rush dark, Midsommar light, Oppenheimer dark, Blade Runner 2049 dark, Grand Budapest light, Dune light+dark; not final palettes | Approved as starting directions |
| D11 | Read-only research on the owner's existing applications approved for internal product research only; detailed notes stay private, only generalized conclusions are public (section 16, `docs/PUBLIC-PRIVATE-BOUNDARY.md`) | Approved; executed |
| D12 | Out of scope without further discussion: copy-in CLI, MCP server, custom charting engine, rich text editor, code editor, full enterprise data grid, custom virtualization, general DnD framework | Approved |
| D13 | Technical repo/directory naming is lowercase `chromaframe`; product brand is ChromaFrame. Remote `danny1105/chromaframe` (public), reached through the personal SSH host alias; the owner renames/creates the remote, agents never do | Approved; verified (E01-S09) |
| D14 | MIT license approved (holder and year as stated in `LICENSE`) | Approved |
| D15 | Governance rules approved: 400-line cap on the squashed diff vs merge base, rename detection on, copy detection off, tests/docs/whitespace/snapshots/fixtures/deletions count, exclusions limited to 100%-similarity renames, `package-lock.json` and manifest-listed reproducibly generated files; owner-only written exceptions (feature size never valid); agents cannot alter enforcement, exception records or approval labels | Approved (`docs/governance/GOVERNANCE.md` v3) |
| D16 | Pre-push SSH identity check approved in principle; must fail closed; implemented only through its approved story (E01-S06b) | Approved in principle |
| D17 | ADR 0001 directions: single package; React 18+19 target (a real React 18.3.1 consumer exists, VERIFIED); strict TS; plain CSS + custom properties; zero runtime style injection goal; semantic tokens; independent theme tokens; Baseline Widely Available backed by an explicit browser matrix; evidence-based build-tool evaluation. Build tool, headless library, token source format, docs tooling, package exports remain undecided | Approved directions; ADR 0001 Accepted for directions only (D24) |
| D18 | Scope adjustments A1-A5 (segmented presentation with separate Tabs/ToggleGroup/RadioGroup semantics; NativeSelect; whitespace-preserving Typography; filter-bar documentation pattern; multi-segment Progress and Gauge with accessibility requirements). No charting engine. Tier 3 components stay candidates. No other inventory expansion without approval | Approved (`COMPONENT-MATRIX.md` addendum) |
| D19 | Theme semantic directions: Pitlane keeps racing red; Meadowlight keeps green (teal-green success allowed); Sodium Haze cyan interactive primary + orange decorative signature; Emberplate keeps amber-orange; status never by colour alone; dashed outlines are not the default destructive treatment; chart palettes unapproved pending CVD verification and visual review; no WCAG 2.2 AA claim before evaluation | Approved directions; values/names under visual review |
| D20 | Future cross-platform theme distribution recorded as deferred epic E11; keep palette consumable independently of React; no adapters now | Approved as deferred |
| D21 | The private research staging directory (outside this repository) is retained until the owner approves its removal | Approved |
| D22 | Governance v3 approved. No byte-size or line-width restriction is adopted now; the observation (a line-based cap can be gamed by very long lines, e.g. the 171-line, ~149 KB visual proposal) is recorded as a possible future improvement only | Approved |
| D23 | One-time exception to the 400-line cap for the initial import of the existing scaffolding, research, governance and planning files (the 30 files in the approved inventory, 2,771 added lines). It authorizes no production component implementation; all later PRs comply with the cap | Approved; recorded in `docs/governance/exceptions.md`; nothing staged or committed |
| D24 | ADR 0001 **Accepted for its architectural directions only**. Build tool, headless library, token source format, documentation tooling and package export structure remain undecided | Accepted (directions) |
| D25 | Node 24 via nvm approved for the isolated feasibility environment only: no change to the global default Node, no global npm upgrade, no unrelated tools. Development, build and consumer runtimes are distinct; Node 24 is not a consumer requirement | Approved. Node v24.24.0 (npm 11.21.3) installed by the owner on 2026-12-23. Side effect: the nvm `default` alias is the floating name `node`, so it moved from 22.14.0 to 24.24.0; restoring it with `nvm alias default 22.14.0` is pending the owner's run. Future instructions must pin the default before installing a Node version |
| D26 | Build-tool evaluation plan and headless spike execution plan approved, subject to dependency verification, installation permissions and the prerequisites listed in them. Weights unchanged | Approved with prerequisites |
| D27 | Stories E01-S04, E01-S07, E07-S02 approved for closure when their acceptance criteria are satisfied | Closed with evidence (section 15a) |
| D28 | No attribution trailer in commit messages or PR descriptions (owner decision) | Approved |
| D29 | Build tool: **B3** (TypeScript compiler + small deterministic CSS script; no bundler; script must not grow into a bundler). Measured results, rejected alternatives and limits recorded in the ADR 0001 amendment; revalidate after representative components exist (E01-S12) | Approved (checkpoint 6); documentation awaiting acceptance |
| D30 | Headless foundation: **React Aria Components**; Base UI is the evaluated alternative only; no runtime-swappable abstraction; ChromaFrame owns its public APIs (ADR 0002). Accessibility advantage rests on automated tests, not a compliance claim; the Base UI WebKit axe finding stays unresolved and is not a confirmed defect | Approved (checkpoint 6); documentation awaiting acceptance |
| D31 | `UNSAFE_PortalProvider` stays behind one internal module, is never public API, and carries no stability claim. Introduce React Aria dependencies in the first implementation story that needs them (possibly E02-S04); require dependency-tree inspection, compatible exact pins, duplicate-instance detection and behavioural context/layer regression tests | Approved (checkpoint 6) |
| D32 | Root-level themed overlay layers approved as the overlay architecture; contracts (scope identity, layer ownership, registration and cleanup, nested inheritance, override precedence, stacking, SSR, StrictMode, multiple roots, unmount while open, supported properties) are defined in ADR 0003 or a separate ADR; token architecture stays ADR 0003's primary responsibility; arbitrary inherited CSS is not assumed to reach layers | Approved (checkpoint 6); amended by D43 (nested layers are body-level siblings ordered after their parent's layer) |
| D33 | Bundle budgets are set from measurements before the first public release (E04-S04); project `.nvmrc` pinned to Node 24.24.0 (development and build only; created in E01-S11); first vertical slice: Button, Typography, Input, Dialog, Select, Tooltip with Pitlane and Meadowlight (names and values subject to visual approval) | Approved (checkpoint 6) |
| D34 | E01-S11 approved: exact dev pins `typescript` 7.1.2, `react` 19.3.1, `react-dom` 19.3.1, `@types/react` 19.3.4, `@types/react-dom` 19.3.0; peers `react` and `react-dom` `^18.2 \|\| ^19`; no runtime dependencies; `@types/node` dropped; `private: true` until release; no consumer `engines`; project `.nvmrc` 24.24.0. React Aria and consumer-testing dependencies stay deferred. E04-S05 must also test React 18.2.0 | Approved (checkpoint 8) |
| D35 | E04-S02 narrow CI skeleton approved in principle subject to ADR 0004 acceptance (E04-S01 first); lint execution removed from E04-S02 and scheduled as E04-S09; no lint dependencies selected | Approved in principle |
| D36 | ADR 0004 accepted. Action pins approved: `actions/checkout` v7.0.1 and `actions/setup-node` v7.2.0 by full commit SHA; `package-manager-cache: false` explicit; `.nvmrc` stays the primary Node source; the Node 22.14.0 download is acceptable | Approved |
| D37 | E01-S08 split: E01-S08a (size count, root lockfile and pure-rename handling, binary rejection, exception-record validation from the PR head by exact PR number, pull_request-only `size-check` job) now; E01-S08b (generated-file manifest, regeneration check) deferred and non-blocking. Exception-record validation is not owner-approval verification | Approved |
| D38 | ADR 0003 outline approved: TypeScript token modules plus a small dependency-free generator; `--cin-` prefix; OKLCH authoring and output, sRGB-only gamut, no emitted hex fallbacks; mode, contrast and motion axes (density reserved); separate overlay-contract ADR drafted when it blocks E02-S04; themes may support different mode sets, persistence is optional and consumer-owned, forced colors are distinct from increased contrast, accessibility outranks cinematic fidelity | Approved |
| D39 | ADR 0003 accepted. With neither `mode` nor `preferredMode` supplied, the theme's declared `defaultMode` applies; following the system preference is an explicit opt-in. CSS-resolved system mode removes JavaScript-dependent initialization but does not by itself guarantee the absence of FOUC; stylesheet loading and SSR integration still need verification | Approved |
| D40 | E02-S02 approved: 31-token first-slice semantic inventory and names; primitives emitted as `--cin-palette-*` inside each theme scope; out-of-gamut colors fail the build (no auto-clamping); increments 0+a, b, c, each within the 400-line cap and without a cap exception; fixtures stay separate from production theme discovery and package output; E02-S02 is Done only after increment c is verified | Approved |
| D41 | E02-S03 approved: contrast on full-precision sRGB (no 8-bit quantization), translucent foregrounds composited over an opaque background in gamma-encoded sRGB, translucent backgrounds rejected, unrounded comparison; enforced in `build-tokens` with aggregated errors; WCAG citation in governance section 6 corrected (SC 1.4.3, 1.4.11, 2.4.7, 2.4.11, 2.4.13) with no change to the conformance target. Starting with E02-S03, each story or implementation increment is developed on a dedicated branch started from the latest `main` and merged by the owner through a pull request. Agents may stage, commit, push and create pull requests only with explicit owner approval, and must not independently approve or merge pull requests. The branch-name convention remains proposed | Approved |
| D42 | E02-S03 closed (PR #2); its merge commit `d2592ca` is accepted as a one-time deviation, history is not rewritten, and future PRs are squash-merged manually by the owner. E02-S04 approved with ADR 0005 corrections: `CinemaProvider`, `useCinema()`, manifest-based `theme` prop and typed semantic `tokens` overrides; `preferredMode` is a reactive input; requested versus effective mode defined; `useCinema` throws outside a provider; runtime overrides are outside build-time gamut and contrast validation and are the consumer's responsibility; provider-owned layers accepted provisionally with intended stacking rules, no registry or manager unless evidence requires one, StrictMode and multi-root safety treated as intended properties until browser verification; React Aria pins and `UNSAFE_PortalProvider` isolation retained; six development dependencies approved in principle, verified against the registry before the install command is given; two temporary neutral `demo/` themes approved; increments 0 to 6 approved | Approved |
| D43 | D32 and ADR 0005 section 5 amended by the owner after browser verification (increment 5): a nested scope's overlay layer is a later sibling of its parent's layer in `document.body`, not a child of it, so nested overlays stack above ancestor overlays regardless of open order. Theme isolation, token overrides, lifecycle cleanup and deterministic provider-layer ordering are preserved. Provider-layer ordering is distinct from modal and popover stacking inside a scope, validated with React Aria in increment 6. Acceptance for increment 5 was: rule 3 regression tests pass, and the lab check shows rule 3 and theme and mode switching while overlays are open. Both are satisfied in Chromium (owner run, 2026-12-24); Firefox and WebKit are UNKNOWN | Approved |
| D44 | Merge-method record (verified 2026-12-24 from the commit graph; history is not rewritten). PRs #3 to #8 were merged as merge commits (two parents), not squash merges, although the rule since D42 is squash-only. The owner accepts #6, #7 and #8 as merge-method deviations. #3, #4 and #5 are verified as merge commits too; no owner decision is recorded for them yet. Content and CI are unaffected: every PR passed `check`, `scripts-node22` and `size-check` before merge. Squash-only remains the rule; the repository merge-method setting and the commit email shown for web merges are owner-managed and out of scope for the project governance. No author email is recorded in this repository | Approved (#6 to #8); recorded (#3 to #5) |

## 1. Vision
A React + TypeScript UI library and design system where curated cinematic themes are first-class: `<CinemaProvider theme="...">` re-identifies a whole application without changing component code. Distributed eventually as open source on npm.

## 2. Objectives
1. Production-usable components within a deliberately controlled scope (capability contracts, not component counts).
2. Distinctive, accessible themes (WCAG 2.2 AA verified in CI) derived by a repeatable, documented methodology.
3. Zero runtime style injection; tokens as CSS custom properties; SSR/RSC-safe.
4. Developers can build realistic apps (dev tools, SaaS/admin, analytics, productivity) with documented interop for what we do not build.
5. Small reviewable changes (<= 400 changed lines, pending approval), strong tests, honest documentation of limitations.

## 3. Non-goals (initial scope; owner-stated exclusions)
Copy-in CLI; MCP server; rich text editor; code editor; spreadsheet engine; enterprise data grid; custom charting engine; custom virtualization engine; drag-and-drop framework. Interop docs/adapters/tokens may be provided. Also: no auth/billing/persistence logic; no film stills/posters/logos; no competing on component count.

## 4. Target users
Application developers using React (Vite, Next.js) building internal tools, SaaS/admin panels, dashboards, productivity apps, who want strong visual identity without hand-configuring dozens of colours. Secondary: designers customising themes; OSS contributors.

## 5. Component inventory and capability contracts
Authoritative detail: `COMPONENT-MATRIX.md` (PROPOSED). Tiers: T1 essentials (M2), T2 application completeness (M3), T3 selected advanced (M4), T4 deferred/excluded. Contract per component = purpose, essential/advanced capabilities, states, a11y, keyboard, composition, complexity, maintenance, deps, limitations, milestone. A component is "shipped" only when its Essential list is implemented, documented, tested.
Application coverage evidence: `APP-COVERAGE-MATRIX.md` (INFERRED; partly validated by private read-only research, story E07-S02).

## 6. Theme strategy
`THEME-PROPOSAL.md`: six owner-selected film inspirations (Rush, Midsommar, Oppenheimer, Blade Runner 2049, Grand Budapest, Dune); provisional original names (Pitlane, Meadowlight, Emberplate, Sodium Haze, Patisserie, Hazeline), all unchecked. Methodology: inspiration brief -> reference palette (with provenance) -> primitive OKLCH scales -> semantic tokens -> component tokens only where needed -> accessibility adjustments -> app-level validation. Themes override semantic tier only; adding a theme touches no component code.

## 7. Architecture status
Provisionally accepted by owner (not a complete architecture): React + TypeScript; CSS custom properties; semantic tokens; zero runtime style injection as a goal; theme-independent components; single package initially; reuse of proven accessible primitives where justified; a11y + contrast validation; strong capability contracts.
Decided at checkpoint 6: build tool B3 (D29), React Aria Components (D30), root-level overlay layers (D32). Open: token source format and token ADR (ADR 0003, E02-S01), documentation tooling (E06-S01), final package exports (E01-S11), browser policy details (ADR 0001), dependency set beyond the foundation.

## 8. Milestones (revised from owner's starting structure; not approved)
| Milestone | Theme | Exit criteria |
|---|---|---|
| M0 Research & repository foundation | Names, identity, verification, scope, governance, licence | Owner-approved: name, licence, identity, scope, governance; repo initialised (E01) |
| M1 Architecture & design foundations | ADRs: headless foundation, tokens/themes, build/package, test/CI/release, component conventions | All M1 ADRs Accepted; token + theme pipeline demonstrated with 1 theme; CI green (E01-E04) |
| M2 Essential components | Tier 1 + 3 themes | Tier 1 contracts met; 3 themes pass contrast CI; Storybook theme gallery (E05, E03 partial) |
| M3 Application completeness | Tier 2 + remaining themes + example apps | Tier 2 contracts met; 6 themes; 3 reference app compositions (E07, E03) |
| M4 Selected advanced | Combobox, Data Table, Dates, Palette, Upload, chart adapter, interop | Each Tier 3 contract met after its own ADR (E08, E09) |
| M5 Public release readiness | Docs site, playground, a11y verification, packaging, consumer tests, release | Release criteria in section 12 met; owner approves publish (E10) |

## 9. Epics and stories (stable IDs; all Proposed)
Rule: any epic needing new architecture starts with an architecture-design story (ADR); implementation stories cannot start until its ADR is Accepted by the owner. Each story <= 400 changed lines (pending approval) and independently reviewable.

### E01 Project foundation and identity (M0)
- E01-S01 Architecture-design: repository layout, package/export strategy, build tooling options (ADR 0001). AC: options compared on the F-report criteria with VERIFIED versions; decision matrix; owner accepts.
- E01-S02 Architecture/feasibility spike: Base UI vs React Aria Components (see `SPIKE-PLAN-headless.md`; ADR 0002). Depends: owner approval of plan, permission for dev installs, network. AC: criteria and decision matrix defined before execution; eligibility rules met; report + ADR.
- E01-S03 Project name decision and clearance record. Depends: owner's manual trademark/WHOIS checks. AC: name approved; recorded caveat "availability != clearance".
- E01-S04 Licence decision (MIT vs Apache-2.0 discussion). AC: owner decision recorded; LICENSE added only after approval.
- E01-S05 Repository initialisation (directory name/location approved; local `danny1105` identity; `.gitignore`, `.editorconfig`, README, CONTRIBUTING, CHANGELOG, SECURITY, `docs/`, this epic). AC: identity verified project-local; no commit/push without owner instruction.
- E01-S06 Governance adoption: derive `CONTRIBUTING.md` from the approved governance rules (owner approves wording). AC: CONTRIBUTING reflects `docs/governance/GOVERNANCE.md` v3 without adding rules; owner approves.
- E01-S06b Identity enforcement (new): tracked pre-push hook that fails closed unless `ssh -T <remote host>` greets `danny1105` (fails on unparsable output, timeout, missing key or any other account); also checks local commit identity. AC: tests for each failure mode; owner sets `core.hooksPath`; implemented only after owner approves this story; <= 400 lines.
- E01-S08 Size-check and manifest enforcement (new, deferred until approved): CI job computing the governance count, generated-file manifest and regeneration check, exception-log check. Agents cannot edit its configuration to bypass.
- E01-S13 Identity guard hardening (non-blocking): for new refs inspect the full reachable history, without excluding commits via local remote-tracking refs. AC: no reliance on remote-tracking refs for new-ref verification; regression tests for manually modified tracking refs and mismatched fetch/push destinations; existing identity behavior preserved; no new dependencies or network requests; documents the performance cost and the conservative rejection of historical commits with different identities. Not started.
- E01-S09 Remote naming (new): verify `danny1105/chromaframe` exists and is owned by `danny1105` (owner), then owner runs `git remote set-url`; agents do not rename or create remotes.
- E01-S07 Preserve research artifacts in `docs/research/` with evidence labels and open unknowns.
- E01-S10 (docs only): record the feasibility decisions: ADR 0001 amendment (build tool B3) and ADR 0002 (headless foundation); decision-log, story-status and risk-assignment updates in this file. AC: ADRs contain the matrices, measured results, rejected alternatives, limitations and assigned unknowns; public-private scan clean; <= 400 changed lines. Status: drafted, awaiting owner review.
- E01-S10b (docs only): sanitized feasibility evidence summaries under `docs/research/` (no spike directories, `node_modules`, build outputs, raw logs or local paths). Starts after E01-S10 is accepted.
- E01-S11 Production package skeleton: `package.json` (exports map, `sideEffects` limited to CSS, peers `react`/`react-dom`), `tsconfig.json`, the CSS script, `.nvmrc` (24.24.0), placeholder entry. Dependencies need explicit owner approval; packed-package consumer tests for React 18 and 19 (runtime and declarations) follow in E04-S05. Acceptance tests that need real components (directive preservation, per-module output) use a temporary out-of-repo fixture and are re-run in the first component story.
- E01-S12 Production-scale build revalidation after the first vertical slice (CSS processing needs, declarations, tree-shaking, build time); introduce extra CSS tooling only for demonstrated requirements.

### E02 Token and theme architecture (M1)
- E02-S01 Architecture-design: token tiers, naming prefix, source format (TS vs DTCG/Style Dictionary), OKLCH authoring + gamut/fallback, theme scoping/nesting, portal scope inheritance, SSR/FOUC strategy, density/motion/contrast axes (ADR 0003).
- E02-S02 Token schema + generator producing `tokens.css` (with one dummy theme). AC: generated output deterministic; golden snapshot.
- E02-S03 Contrast contract test (WCAG 2.2 AA pair matrix over all themes/modes; sRGB-resolved incl. alpha/color-mix). AC: fails CI on any pair < threshold.
- E02-S04 CinemaProvider/theme runtime (attribute-based; optional consumer-owned persistence, CSS-resolved system mode, nested scopes, no shipped blocking script, per ADR 0003; SSR test). Depends: S01-S02.
- E02-S05 Forced-colors, prefers-contrast, reduced-motion mappings. 
- E02-S06 Density mode tokens (compact/comfortable).
- E02-S07 Chart palette tokens (CVD-safe, 3:1 on surface, pattern/label guidance). Depends: V3 chart findings.
- E02-S08 Custom theme API (validated overrides). Depends: S01.

### E03 Cinematic theme collection (M2-M3)
- E03-S01 Theme methodology and provenance template documented (docs only).
- E03-S02 Extra sourcing pass for Rush, Midsommar, Grand Budapest (owner-approved cost).
- E03-S03..S08 One story per theme (Pitlane, Meadowlight, Emberplate, Sodium Haze, Patisserie, Hazeline): palette brief with provenance, primitives, semantic mapping, supported modes, contrast + CVD results, differentiation check vs others. AC: owner approves palette, name, modes; passes E02-S03; differentiation rule satisfied.
- E03-S09 Public theme name clearance and credits page (owner manual checks; counsel review).

### E04 Quality and release infrastructure (M1)
- E04-S01 Architecture-design: test pyramid, CI, size budgets, API-surface checks, consumer fixtures, release flow (ADR 0004). Includes npm >= 11.5.1/Node >= 22.14 for trusted publishing (VERIFIED).
- E04-S02 CI skeleton (typecheck, build, dependency-free script tests; lint moved to E04-S09; contract in ADR 0004). E04-S03 component test harness (Vitest + RTL + vitest-axe/axe; browser-mode decision). E04-S04 size-limit and exports snapshot. E04-S05 Vite and Next consumer fixtures from packed tarball; lanes React 18.2.0 (minimum supported), 18.3.1 and 19, each testing runtime behaviour and declaration compatibility with matching `@types/react` and `skipLibCheck: false`. The React 18.2.0 lane must also verify the `CinemaProvider` layer ordering that relies on `useInsertionEffect` (E02-S04): content portaled into an existing layer, in a commit that also changes theme, mode or token overrides, sees the new layer values in its own layout effect; `useInsertionEffect` exists since React 18.0, but only React 19.3.1 is installed, so 18.x behaviour is UNKNOWN until this lane runs. E04-S06 SSR hydration tests. E04-S07 visual regression for theme gallery. E04-S08 release workflow with manual approval (never auto-publish). E04-S09 Linting and formatting policy (new, non-blocking): propose tooling and exact dependencies, TypeScript 7 compatibility, rule rationale, formatting versus linting, CI integration and maintenance cost; no lint stack is selected yet.

### E05 Tier 1 components (M2)
- E05-S01 Architecture-design: component conventions (compound components, asChild, slots, data-attributes, controllable-state hook, forwardRef/React-version policy, form integration, naming) (ADR 0005). 
- E05-S02 Layout primitives. S03 Typography/Icon. S04 Button family. S05 Field plumbing + text inputs. S06 Checkbox/Radio/Switch. S07 Badge/Avatar/Card/Alert/Status/Kbd. S08 Progress/Spinner/Skeleton/Empty/Error states. S09 Tooltip. S10 Tabs. S11 Dialog + Alert Dialog. (Each: contract, implementation, tests, docs; split if > 400 lines.)

### E06 Documentation and playground foundation (M1-M2; site in M5)
- E06-S01 Architecture-design: docs tooling (Storybook 11 vs alternatives; docs site later) (ADR 0006). S02 Storybook theme toolbar + gallery. S03 component page template (contract, a11y, keyboard, limitations). S04 token docs generated from source.

### E07 Application completeness, Tier 2 (M3)
- E07-S01 Architecture-design: application-level overlay stacking, app shell, navigation, toast region (ADR). Narrowed by D32: per-theme root-level layers and their contracts are defined under E02 (ADR 0003 or a separate ADR), not here.
- E07-S02 Validate the coverage matrix against real applications (read-only, internal research; only generalized findings are published).
- E07-S03 App shell/sidebar/nav. S04 Menu/Context menu. S05 Popover/Drawer. S06 Select (pulled forward into the first vertical slice by D33; ID unchanged). S07 Toast. S08 Table primitives. S09 Pagination/Stepper/Breadcrumbs. S10 Accordion/Collapsible/Slider. S11 Key-value, copy button, inline edit, tag input. S12 Split-pane adapter decision + implementation. S13 KPI/Timeline/Code block display. S14 Reference compositions: developer workspace, admin panel, settings.

### E07b Approved scope-adjustment stories (decision D18; each starts after its contract is approved)
- E07-S15 Segmented presentation tokens/variant for Tabs, ToggleGroup and RadioGroup (semantics stay separate; contracts first). E07-S16 NativeSelect (native semantics preserved; tests assert no added ARIA). E07-S17 Whitespace-preserving Typography variant (reflow test at 320 CSS px). E07-S18 Filter-bar composition recipe (documentation only, no export). E07-S19 Progress contract: single, multi-segment (text alternative), Meter/Gauge with centre label (value announcement rules per `COMPONENT-MATRIX.md` A5).

### E08 Tier 3 advanced (M4; each sub-epic begins with its own architecture story)
- E08.1 Combobox/Multi-select (S01 arch, S02+ implement, async/virtualizer slot). E08.2 Data Table (S01 arch incl. TanStack Table 9 evaluation; sorting; filtering; selection; pagination; server mode; column visibility; sticky; density). E08.3 Date/Date Range/Time (S01 arch depends on E01-S02 outcome; native RAC vs external calendar). E08.4 Command palette. E08.5 File upload UI. E08.6 Chart theme adapter (one chart library chosen by ADR). E08.7 Tree view (if not in T2).

### E09 Interoperability (M4-M5)
- E09-S01 Architecture-design: integration surface (tokens as CSS vars, scoped CSS, layers, className/style, form libs). S02 RHF/TanStack Form/Zod examples. S03 Chart libs theming recipes. S04 AG Grid theme bridge. S05 Editor theming recipes (Tiptap/Lexical/Monaco/CodeMirror). S06 DnD, virtualization recipes.

### E10 Release readiness (M5)
- E10-S01 Architecture-design: docs site + playground. S02 docs site. S03 theme playground. S04 a11y verification report (manual SR). S05 browser/React matrix. S06 package validation (publint, arethetypeswrong, exports). S07 performance/size validation. S08 consumer integration apps. S09 release preparation, changelog, provenance, owner publish approval.

### E11 Cinematic theme distribution across external platforms (DEFERRED; must not delay the core React library; no adapters now)
Opportunity: ship the curated cinematic palettes to Slack, VS Code, Cursor, iTerm2, Ghostty, Windows Terminal, standalone CSS and other UI-library adapters. Architectural requirement now: keep (1) the canonical cinematic palette, (2) application semantic tokens, (3) platform-specific token mappings, and (4) platform accessibility/compatibility constraints separable; no React imports in layers 1-2. Not every platform can represent the full design system (terminals have ANSI-16 plus a few UI colors; Slack allows a handful of hex values), so mappings are lossy and need their own accessibility checks. No generalized adapter framework until a second target proves the need.
- E11-S01 Architecture-design (deferred): platform survey, lossy-mapping rules, constraints, whether layers 1-2 ship as a separate entry or package. Starts only when the owner activates the epic. Later stories (E11-S02+) are intentionally not defined.

## 10. Dependencies (key)
E01-S02 -> E08.3, E05 primitives choice; E01-S01 -> E02-S02, E04; E02-S01 -> E02-S02..S08, E03; E05-S01 -> E05-S02..; E04-S02/S03 -> all component stories; E03 themes need E02-S02/S03; E07-S02 informs E07/E08 scope.

## 11. Definition of Done (per story)
1. Acceptance criteria met with linked evidence. 2. Size <= approved cap (or approved exception). 3. Tests per contract incl. keyboard, axe, controlled/uncontrolled, SSR where relevant. 4. Contrast contract passes across all themes/modes. 5. Docs (contract, API, a11y, limitations) updated. 6. Changeset entry for user-visible change. 7. No new dependency without approval. 8. Public API snapshot reviewed. 9. Owner review/merge (agents never merge/push/publish). 10. Architecture stories: ADR status Accepted by owner.

## 12. Release criteria (PROPOSED; numbers need owner agreement)
- **Experimental (0.0.x, internal/private):** M1 done; token pipeline + 1 theme; CI green.
- **Alpha (0.x public, owner-approved):** Tier 1 contracts done; >= 3 themes pass contrast CI in all declared modes; axe zero serious/critical across Tier 1 stories; SSR fixtures (Vite + Next) pass; size budgets set; README + install guide; API unstable declared.
- **Beta:** Tier 2 done; all 6 themes; manual VoiceOver + one Windows reader pass for dialog/menu/select/tabs; docs site live with limitations; consumer fixtures in CI; changesets + deprecation policy active; no open P1 a11y bugs for 30 days.
- **1.0 stable:** Tier 3 contracts done or explicitly deferred in docs; API frozen with codemod/deprecation policy; documented browser/React support policy honoured in CI; provenance publishing; 2 independent external-app adoptions without blocking issues; owner approval.

## 13. Risks
Headless choice lock-in; Base UI date gap; tsdown immaturity; React 18 vs 19 policy cost; chart a11y limits; theme palette fidelity vs accessibility; trademark/IP unknowns; solo-maintainer bandwidth; scope creep into charts/editors; dependency majors moving (TS 7, Vite 8, TanStack Table 9, react-day-picker 10); sandbox/network limits blocking verification.

## 14. Open decisions (owner)
Final project name and trademark clearance; precise changed-line counting rules (governance section 3); React 18+19 validation outcome (build and headless choices decided: D29, D30); supported-browser matrix; docs tool; token source format; package export structure; component tier placements and scope changes from the audit; theme palettes, final public names and mode confirmation; release stage numbers.

## 15a. Story status and closure (checkpoint 4)
A story is Done only when its acceptance criteria and evidence are satisfied and the owner has approved closure.
| Story | Status | Evidence |
|---|---|---|
| E01-S04 License | **Done** | AC: owner decision recorded; LICENSE added only after approval. Evidence: decisions D14 (MIT; holder and year recorded in `LICENSE`; confirmed by the owner), `LICENSE` file content, README license line. The file is committed with the initial commit once the owner approves it. |
| E01-S07 Preserve research | **Done** | AC: research preserved in `docs/research/` with evidence labels and open unknowns. Evidence: the 10 original reports plus proposals were checked byte-identical against staging with `cmp` (owner accepted the verification); later reports (V4, V5) were written directly in `docs/research/reports/`; labels in each report; unknowns in `docs/research/VERIFICATION-RESULTS.md`; source URLs in the reports; the private staging copy is intentionally retained (D21). |
| E07-S02 Application research | **Done** | AC: validate the coverage matrix against real applications, read-only. Evidence: private research notes (not published); generalized findings in section 16; matrix addendum; scope adjustments approved (D18). Limitation recorded: only one examined application provides UI evidence. |
| E01-S01 Architecture ADR | Open | ADR 0001 accepted for directions (D24); build-tool and exports amendment drafted in E01-S10, awaiting owner acceptance. Becomes Done when the owner accepts the merged amendment. |
| E01-S02 Spike | Open | Executed (React 19 and 18; Chromium, Firefox, WebKit; SSR; bundle; isolation). Decision D30 approved; ADR 0002 drafted in E01-S10, awaiting owner acceptance. Becomes Done when the owner accepts the merged ADR. Original spike workspaces retained until the owner approves deletion. |
| E01-S05 Repository init | **Done** | Evidence: local identity verified; remote verified (E01-S09); initial commit `a6294b1` (30 files, 2,771 added, 0 deleted, one-time exception D23). Pushed by the owner to `danny1105/chromaframe` (public, default branch `main`, 2026-12-23); commits `a6294b1`, `64257dc`. |
| E01-S09 Remote naming | **Done** | Evidence (owner-run): `git ls-remote` over the personal SSH alias succeeded with empty output (repo exists, no refs); `gh auth status` active account `danny1105`; `gh repo view` → `danny1105/chromaframe`, PUBLIC; `origin` set to the lowercase URL via the personal host alias. Nothing pushed. Note: repo is public, so commit contents are publicly visible once pushed. |
| E01-S06 | **Done** | Accepted by the owner. `CONTRIBUTING.md` derived from governance v3 without new rules; commit `33e9df7` pushed to `danny1105/chromaframe`; the pre-push identity hook passed on the live push. |
| E01-S08a | **Done** | Accepted by the owner. Commit `f66dc8d` (push run 51415719508 passed). Verified on a throwaway PR: run 51415972258 passed with `total counted: 3`; run 51416193409 failed `size-check` with `total counted: 401` and the missing-exception message for PR #1; PR closed unmerged. Exception-pass path is covered by local tests only. |
| E02-S01 | **Done** | ADR 0003 accepted by the owner (D38, D39). Next: E02-S02 (generator) and the token implementation. The overlay-contract ADR is drafted when it blocks E02-S04. |
| E02-S02 | **Done** | Accepted by the owner. Increments: 0+a `971272c` (CI run 51517745592), b `c1ea6a8` (CI run 51518342906), c `574e6f2` (CI run 51518904646); all runs succeeded. Generator, typed 31-token contract, `build-tokens` and OKLCH gamut validation; no production themes yet. |
| E02-S03 | **Done** | Accepted by the owner. PR #2 (`e02-s03-contrast-contract`), feature commit `97ba65d`, merge commit `d2592ca` (merged 2026-12-24); PR checks `check`, `scripts-node22` and `size-check` all succeeded; CI on `main` after the merge: run 51521093220 succeeded. Counted size 265 (251 added, 14 deleted). The PR was merged with a merge commit, not a squash (see Governance); the `size-check` counted value was not recorded. Contrast pair matrix, `scripts/lib/contrast.mjs`, build-time enforcement. |
| E02-S04 | In progress | ADR 0005 **Accepted** by the owner. Increments 0 to 5 merged (merge method: D44): PR #3 (`dc9818e`, 105 lines; `main` run 51522781925), #4 (`5383de4`, 81; run 51535702834), #5 (`9cf3097`, 106; run 51537026939), #6 (`d071189`, 395 after review follow-up; run 51591989846), #7 (`b7f5c6e`, 159; run 51594364419; browser demo verified by the owner in Chromium), #8 (`79f475c`, 376 counted lines; PR checks `check`, `scripts-node22`, `size-check` succeeded; `main` run 51598298118 succeeded). **Increment 5 complete** (overlay layers, `tokens` prop, internal `LayerPortal`, layer lab, initialisation-ordering fix P1-1). Its first Chromium run (owner) exposed a stacking failure against ADR 0005 rule 3, resolved by D43 (body-level layers) with regression tests; the rerun confirmed rule 3, sibling and open-order stacking, geometry, propagation, theme and mode switching while overlays are open, unmount, StrictMode and two roots. Increment 6 (React Aria, dedupe check, portal isolation) built; browser result (owner, Chromium): RAC overlays land in their scope layer and nested layers paint above ancestor layers in either open order; RAC sets inline `z-index: 100000` on popovers and none on the modal overlay, so the Dialog component story must give the themed modal overlay its own z-index (a popover opened before a modal otherwise paints above it). Estimates are not measurements. |
| E01-S08b | Deferred (non-blocking) | Generated-file manifest and regeneration check; generated files count in full until then. |
| E01-S13 | Scheduled (non-blocking) | Governance hardening follow-up to E01-S06b; not started. |
| E04-S01 | **Done** | ADR 0004 accepted by the owner (D36); pushed in `0ba3bc4`. |
| E04-S02 | **Done** | Accepted by the owner. `.github/workflows/ci.yml` per ADR 0004, commit `8737853`; first GitHub-hosted run 51410498151 succeeded (both jobs). |
| E04-S09 | Scheduled (non-blocking) | Linting proposal; no tooling selected or installed. |
| E01-S10 | Committed and pushed (`6a2b3b5`) | Awaiting owner acceptance of the ADRs. Originally proposed as the build-tool evaluation story; its ADR content is the ADR 0001 amendment. |
| E01-S10b | Committed locally (`e037142`) | Sanitized evidence in `docs/research/feasibility/`; awaiting owner acceptance. |
| E01-S06b | **Done** | Accepted by the owner. Implementation commit `6a5a5b2` (guard in `3900341`); live push to `danny1105/chromaframe` succeeded; SSH destination and account verified; outgoing author and committer verified; 16 automated tests pass. Limits: accidental-misuse prevention only, not a security boundary; new-ref range trusts tracking refs (see E01-S13). |
| E01-S11 | Committed and pushed (`c56c81f`) | Awaiting owner acceptance. |
| E01-S12 | Proposed (approved to add) | After the first vertical slice. |
| E01-S03 Name decision | Open | Trademark clearance outstanding. |
| E03 theme stories | Open | Directions approved; visual review pending. |
| All others | Proposed | |

## 15a-2. Open risks and validation assignments (checkpoint 6)
| Risk | Assigned story |
|---|---|
| `UNSAFE_PortalProvider` stability; duplicate React Aria instances | E02-S04 (boundary, context and layer regression tests); re-run on each React Aria upgrade |
| Manual screen-reader testing | E10-S04; disclose before any accessibility claim |
| Real Windows High Contrast; WebKit forced-colors limits | E02-S05 (mappings), E10-S04, E10-S05 |
| Hydration layout shift | E04-S06 |
| Production-scale CSS processing | E01-S12, E10-S06 |
| Select keyboard interaction differences | Select story (E07-S06, first slice), E10-S04 |
| Bundle budgets | E04-S04 |
| Trademark clearance | E01-S03, E03-S09 (gate before public release) |

## 15b. Story-size feasibility review against the 400-line cap (INFERRED)
Likely to need splitting into several PRs: Data Table (engine adapter, sorting, filtering, selection, pagination, server mode each separate); Combobox (core, multi, async, groups); Date Range Picker; Dialog+AlertDialog (component, a11y tests, docs separately); Select; Menu; App shell; the token generator (schema, generator, golden output, contrast test separately); each theme (primitive scale, semantic mapping, tests and docs separately); Storybook setup. Rule of thumb: tests and docs count, so a component story is usually 2-3 PRs (implementation skeleton, behaviors, docs/tests). Story IDs stay stable; sub-PRs use suffixes (E05-S11.a, .b). Anything requiring one atomic larger change must be redesigned as additive steps, not exempted (governance 3.3).

## 15. Deferred capabilities
Copy-in CLI; MCP server/llms.txt (llms.txt can be revisited, not committed); rich text; code editor; spreadsheet/grid; custom charts; virtualization engine; DnD; creatable combobox; non-Gregorian calendars; column resize/pin/reorder and grid keyboard nav for Data Table; Menubar.

## 16. Application-research findings (generalized; read-only research, E07-S02)
The detailed per-application notes are private product research and are not part of this repository. Public conclusions only:

- **Consumer evidence is thin.** Of the reference applications examined, exactly one had real UI code; the others were a command-line tool, a planning-stage project and an empty folder. Evidence for Tier 3 demand therefore rests on inference, not on these applications.
- **React 18 is a real consumer constraint.** The one UI application runs React 18.3.1, so React 18 support stays in the target alongside 19.
- **Styling fit is positive.** That application uses hand-written global CSS with custom properties and a `[data-theme]`-style hook with system/light/dark modes; there is no CSS-in-JS, so plain CSS custom properties are compatible.
- **Components observed (VERIFIED in that app):** buttons with pressed state, a segmented control, tabs, a dialog with a searchable listbox, native selects, a sortable/filterable table with expandable rows (no pagination, selection or virtualization), cards, badges, KPI tiles, progress meters/ring gauge, banner and inline alerts, copy button, collapsible. Not present: toast, menu, popover, drawer, date picker, command palette, upload, tree, split panes, slider, checkbox/radio/switch, pagination, stepper.
- **Integration requirements derived:** token-name mapping layer for consumers with existing variables; no-flash system/light/dark support; third-party embedded canvases may accept only light/dark (shell/panels must tolerate that); existing global `button {}` rules conflict with a library in a mixed state, so the library must not rely on or leak global element selectors.
- **Corrections to the coverage matrix:** predicted split panes, toast and a code/markdown editor were not observed, so inferred demand for those was overstated. Hand-built tabs lacked arrow-key handling and the dialog lacked a focus trap (both are things the library should do correctly).

**Scope adjustments derived (APPROVED as D18; evidence = one application):**
1. Segmented-control look as a ToggleGroup variant (5 sites, moderate).
2. Native-styled Select variant (7 uses, moderate) — decide whether native `<select>` styling is in Select scope.
3. Whitespace-preserving prose variant in Typography (about 20 uses, moderate).
4. Filter-bar pattern as documentation, not a component (2 places, weak-moderate).
5. Multi-segment progress bar and gauge with centre label: clarify Progress spec (weak).
6. Everything else stays as already planned; no new components proposed. Domain-specific indicators are excluded.
Counter-evidence to scope growth: none of the applications examined needs Data Table pagination/selection, date pickers or command palette today, so Tier 3 demand rests on inference, not these applications.
