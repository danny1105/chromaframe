# ADR 0004: Test, CI and release architecture (E04-S01)

**Status: ACCEPTED by the owner.** Implementation stories that depend on this ADR (starting with E04-S02) begin only after the owner marks it `Accepted`. Scope is deliberately proportional: it fixes the contracts for the first CI skeleton and states what later stories must still decide. It adds no release policy, coverage threshold or bundle budget.

Evidence labels: APPROVED (owner decision recorded elsewhere, source cited), PROPOSED (a contract this ADR asks the owner to accept), DEFERRED (decided later by the named story), MEASURED, DOCUMENTED, JUDGMENT, UNKNOWN. Statements about GitHub Actions behavior below are JUDGMENT until the first workflow runs; they were not re-fetched from vendor documentation for this draft.

## 1. Context
The repository has a production package skeleton (E01-S11), dependency-free governance scripts with tests (E01-S06b) and no CI. Governance (`docs/governance/GOVERNANCE.md`) requires manual verification until enforcement stories exist. The goal now is a small, safe CI baseline, with the larger test, size, consumer and release pipeline architecture recorded so later stories do not reopen it.

## 2. Previously approved decisions (not reopened)
| Decision | Source |
|---|---|
| Build: `tsc` emit plus a small dependency-free CSS script; no bundler; revalidate after the first slice | D29, ADR 0001 amendment, E01-S12 |
| Headless foundation: React Aria Components | D30, ADR 0002 |
| Project `.nvmrc` is Node 24.24.0 for development and build only; no consumer `engines`; scripts also run on Node 22.14 | D33, E01-S11 |
| Bundle budgets are set from measurements before the first public release | D33, E04-S04 |
| No attribution trailer in commits or PR descriptions | D28 |
| The changed-line cap is 400 with a closed exclusion list; CI later computes the same count and checks the exception log | Governance 3.1-3.5, E01-S08 |
| Enforcement configuration, the exception log, the generated-file manifest and approval labels are not editable by agents to bypass restrictions | Governance 3.3 |
| The owner approves and merges every PR; the owner alone triggers a release, with manual approval, from CI, never from an agent; the package stays `private: true` until release | Governance 8, E01-S11, E04-S08 |
| Trusted publishing needs npm 11.5.1 or later and Node 22.14 or later | Epic E04-S01 note |
| Consumer lanes: React 18.2.0 (minimum), 18.3.1 and 19, with matching types and `skipLibCheck: false`, from a packed tarball in Vite and Next fixtures | E04-S05 |
| Automated accessibility tests are necessary but never proof of compliance | Governance 6 |

## 3. Decision: E04-S02 CI skeleton contract (PROPOSED)
One workflow file, `.github/workflows/ci.yml`. It runs checks only: no publication, deployment, repository secrets, labels, comments or merges.

| Topic | Contract |
|---|---|
| Triggers | `pull_request`, and `push` to `main`. No `pull_request_target`, schedule or manual trigger in this story |
| Runner | `ubuntu-24.04`, named explicitly, not `ubuntu-latest` |
| Permissions | Workflow-level `permissions: contents: read`. No job widens them. No repository secrets are required |
| Checkout | `actions/checkout` with `persist-credentials: false` and default depth. A job needing history (the size check, E01-S08) sets its own depth in its own story |
| Action pinning | Every external action is referenced by its full 40-character commit SHA with the release version in a trailing comment. Only `actions/checkout` and `actions/setup-node` are used. Another action needs owner approval like a dependency. Pins are updated by reviewed PRs. The SHA is verified to belong to the stated release before the PR is opened |
| Concurrency | `group: ${{ github.workflow }}-${{ github.ref }}` with `cancel-in-progress: true`. Consequence: a newer push to `main` cancels the run of an older one, so an intermediate commit can have no completed result |
| Timeout | `timeout-minutes: 10` on every job |
| Dependency cache | None in this story: `package-manager-cache: false` is set explicitly on every `setup-node` step, because that action v7 auto-caches npm when `package.json` declares npm as the package manager. Add a cache only when measured install time justifies it (DEFERRED) |

**Job `check`** (primary):
1. Set up Node from `.nvmrc` (`node-version-file`), with no separate npm upgrade. The first run (51410498151) accepted a bare version in `.nvmrc`, so no explicit `node-version` is needed.
2. `npm ci --ignore-scripts`. The lockfile is authoritative; `npm ci` fails if it and `package.json` disagree. CI never runs `npm install`, and a dependency with an install script needs review before it is allowed to run.
3. `npm run typecheck`.
4. `npm run build`.
5. `npm run test:scripts`.

**Job `scripts-node22`** (secondary): Node 22.14.0, no install, `npm run test:scripts` only. These scripts are dependency-free, so this verifies that they still run on the minimum Node the owner uses. It does **not** make Node 22 a supported production build environment: the project build is defined only on the `.nvmrc` Node.

Job names `check` and `scripts-node22` are stable identifiers, so that required status checks do not break (section 7).

**Known risks (resolved).** The identity-guard tests were written on macOS with a hermetic `PATH` and fake transports. The first CI run (51410498151, commit `8737853`) passed both jobs on Linux, so no portability fix was needed.

**Explicitly not in E04-S02:** lint (section 5), the PR size check (E01-S08), the component harness (E04-S03), bundle budgets (E04-S04), consumer fixtures (E04-S05), browser tests, visual regression, release workflow.

## 3a. Amendment: Pages deployment workflow (owner-approved 2026-12-29, E06-S05)
`ci.yml` is unchanged and still only checks. A second workflow, `.github/workflows/pages.yml`, deploys the playground (`demo/dist` only) to GitHub Pages. These are the only exceptions to section 3:

| Topic | Contract |
|---|---|
| Trigger | `workflow_run` of `CI`, completed, successful `push` run on `main` of this repository only. No manual, schedule or pull-request trigger, so CI cannot be bypassed. The exact `head_sha` CI verified is checked out |
| Ordering | Run order is not commit order. A commit is deployed only while it is still the tip of `main`, checked before building and again just before publishing, so an older run cannot replace a newer deployment. The workflow is serialised in concurrency group `pages` with `queue: max` (documented at workflow level): pending runs are kept first in first out and never replaced, because the default `queue: single` lets a late older run cancel a newer pending one and then skip itself. Running deployments are not cancelled |
| Permissions | Workflow level `{}`. `gate`, `build` and `verify` have `contents: read`. Only `deploy` has `pages: write` and `id-token: write`; it checks out nothing and runs no repository code |
| Actions | Beyond checkout and setup-node: `actions/upload-pages-artifact` and `actions/deploy-pages`, by full SHA with the verified release in a comment. `actions/configure-pages` is not used: it needs `pages: write` in the build job, and the base path comes from `GITHUB_REPOSITORY` |
| Content | Only `demo/dist` is uploaded. `scripts/check-pages.mjs build` rejects any file other than `index.html`, `build.json` and `assets/*.js|css`, source maps, private patterns and asset URLs outside the base path |
| Live check | After publishing, `check-pages.mjs live` retries a bounded number of times until `build.json` carries the deployed SHA and the canonical root, `index.html` and every asset match the build. A different SHA that GitHub reports as ahead is a newer deployment and counts as success; any other mismatch is retried, then fails |

## 3b. Amendment: attribution workflow (owner-approved 2026-12-29, D63)
`ci.yml` and `pages.yml` are unchanged. A third workflow, `.github/workflows/attribution.yml`, runs `scripts/check-attribution.mjs` (D28, D62). Read-only: no secrets, labels, comments or merges. It adds no dependency and uses only the checkout and setup-node actions already pinned in `ci.yml`.

| Topic | Contract |
|---|---|
| Triggers | `pull_request` (opened, edited, synchronize, reopened, ready_for_review) and `push` to `main`. No `pull_request_target`. Editing a description or title revalidates |
| Permissions | `contents: read` only |
| Isolation | The base commit is checked out into `trusted/` and the PR head into `pr/`, as siblings. The trusted checker runs with `pr/` as its working directory. Nothing from `pr/` is executed, installed or built, so a PR that rewrites its own checker cannot weaken the check (tested). The job runs the checker of the base commit, so a change to the checker is judged by the previous version and by the script tests in `ci.yml` |
| Untrusted text | The title and description reach the shell only through `env:`, are written with `printf '%s'` to files and read by the checker. No `${{ }}` expression appears in any `run:` block (tested) |
| Checks | PR title, PR description, every commit in `base.sha..head.sha`, and the committed tree at `head.sha` |
| Push to `main` | Every commit in `before..after` (squash commits included) and the tree at `after`. Exact event SHAs are used, never branch names. A missing, malformed or unreachable `before` fails with a diagnostic and never falls back to a partial check. An initial push checks `FLOOR..after`, where the floor is the D62 merge commit `7d99715`; older history predates the rule and is never checked |
| Concurrency | Superseded runs for the same PR are cancelled. Each push to `main` has its own group and is never cancelled |
| Required check | The job is named `attribution`. Enable it in the repository settings (see GOVERNANCE.md); until then it reports but does not block |
| Not enforceable | The workflow file itself: it is not protected by the trusted checker, so workflow and governance changes need explicit owner review. The final text of a GitHub squash commit, which can be edited in the merge dialog (the push check detects it only after the merge). Comments, reviews, issues, release notes and other text outside the PR record, which would need write permissions. `--no-verify` and edits on GitHub bypass the local hook, which only this workflow catches |

## 4. Later test and verification layers (direction only; each story confirms its own details)
| Layer | Direction | Decided in |
|---|---|---|
| Component unit and integration tests | Vitest with React Testing Library and an automated axe integration, as already named in the plan. Whether tests run in jsdom, a real browser or both is undecided | E04-S03 |
| Browser and accessibility | The feasibility spike measured keyboard, focus and automated axe behavior in Chromium, Firefox and WebKit, and React 18 and 19. Which of these run on every PR, on a schedule or only before release is undecided. Manual screen-reader and forced-colors testing stays outside CI | E04-S03, E10-S04, E10-S05 |
| SSR and hydration | Server-render and hydration tests are part of the contract for components where relevant | E04-S06 |
| Packed-package consumers | E04-S11a and S11b-1 run this locally as `npm run test:consumer` (one Vite fixture and a jsdom render matrix against the same installed tarball, current lane only, not in CI; `-- --browser` adds an owner-run Chromium coexistence check from S11b-2a, using external Playwright named by `CIN_BROWSER_NODE_PATH`, never a dependency). Build, `npm pack`, install the tarball into Vite and Next fixtures, in the three React lanes above. Resolution of the exports map (including the deferred `./themes/*.css` wildcard) and declaration compatibility are checked there. The package-lint tool choice is a dependency proposal | E04-S05, E10-S06 |
| PR size and manifest | A CI job computes the governance count with only the closed exclusions, verifies any generated-file manifest regeneration and checks the exception log. It needs its own history depth. Its configuration changes only in an owner-approved PR that counts in full | E01-S08 |
| Bundle budgets and regressions | Numeric budgets come from measurements before the first public release. No number is adopted now. The tool is a dependency proposal | E04-S04 |
| Visual regression | Scope is the theme gallery; platform and baseline storage are undecided | E04-S07 |
| Coverage | No coverage threshold is adopted. Behavior and contract tests, not a percentage, are the requirement (Governance 6) | not set |

## 5. Linting (DEFERRED)
No lint tool is installed, so E04-S02 runs none. A separate story (E04-S09) proposes tooling and exact dependencies, TypeScript 7 compatibility, rule rationale, the split between formatting and linting (`.editorconfig` exists today), CI integration and maintenance cost. No lint stack is selected here.

## 6. Release verification and publication boundary
Nothing in this ADR adds a release policy. The approved boundaries stand: the owner triggers releases; publication runs only from CI with manual approval and never from an agent; the package stays private until release. The contents of the release workflow, provenance settings, versioning and changeset flow, and the checks that gate a release are decided in E04-S08. A release gate may only reuse checks that already exist as merge checks or are defined by their own approved stories.

## 7. Required status checks and owner-controlled merges
- Branch protection and required status checks are repository settings. Agents and workflow files do not change them. After E04-S02 has run successfully on `main`, the owner decides which of `check` and `scripts-node22` become required (DEFERRED to the owner).
- Workflows never approve, merge, label for approval, comment or push. Automated review stays advisory (Governance 8).
- Whether workflows from first-time contributors need owner approval before they run is a repository setting the owner controls. It is not changed here.

## 8. Consequences
- CI is small and reviewable. It gives typecheck, build and script-test results on every PR and push to `main`, without secrets or write permissions.
- Lint is absent until E04-S09, so style issues are caught only in review in the meantime.
- Canceling superseded runs saves minutes but can leave an intermediate `main` commit without a full result.
- Actions pins need manual updates. That is a deliberate cost.
- The first run can expose Linux portability problems in the identity-guard tests.

## 9. Open points for the owner
1. Accept the section 3 contract as the E04-S02 specification.
2. Confirm that E04-S09 (linting) is a separate, non-blocking story.
3. Confirm the dependency-cache deferral and the stable job names.
4. Later: choose required status checks after the first successful run.

## 10. Acceptance
This ADR is `Accepted` only when the owner says so. A later change to an accepted section needs a superseding ADR (Governance 4).
