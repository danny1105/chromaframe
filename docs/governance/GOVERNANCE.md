# Governance v3 (approved)

**Status.** Governance v3 was approved by the owner at checkpoint 4. Sections marked **[APPROVED]** are in force. **[PROPOSED]** items still await approval. Governance *enforcement* (CI jobs, hooks, labels, manifests) is implemented only through its own approved stories (E04 and E01-S06); until then these rules are followed manually. This file becomes `CONTRIBUTING.md` content through a separate approved change.

## 1. Identity and Git safety
- [APPROVED] Personal GitHub identity `danny1105`; never any other account. Commit identity `danny1105 <danny1105@users.noreply.github.com>` (confirmed). Project-local git config only; agents never change global git or SSH configuration. SSH authentication through the personal host alias.
- [APPROVED in principle] **SSH identity check, fail closed.** Before any push, the greeting from `ssh -T <remote host>` must name `danny1105`. The check fails (blocks the push) on any other greeting, on a greeting it cannot parse, on timeout, on a missing key, and when the remote host is the plain `github.com` host unless that host's greeting names `danny1105`. It never falls back to "assume OK". Observed 2026-12-23: plain `git@github.com` greets the corporate account, so the personal alias is mandatory on this machine. Commit-author identity and SSH identity are independent and both are checked. Implementation: its own approved story (proposed E01-S06b: pre-push hook; hooks directory tracked in the repo, `core.hooksPath` set locally by the owner).
- Missing identity facts are asked, never guessed.
- Agents never stage, commit, push, merge, publish, comment or review without an explicit instruction for that exact action; they draft to a file and give the command. Agents never merge their own work.

## 2. Workflow [APPROVED]
Planning-first; stable epic/story IDs; architecture-design story first for architecture-dependent epics; architecture approval before dependent implementation; small independently reviewable changes; owner approves and merges; **squash-merge**; dependency approval; explicit release approval; tests and documentation are part of the Definition of Done. Proposed details: protected `main`, branches `<story-id>-<slug>`, one story = one PR, Conventional Commit squash titles. Per decisions D28 and D62 (approved), **nothing carries automated AI attribution**: no attribution trailer, promotional footer, agent signature or AI-agent co-author trailer in commit messages (including squash messages), PR titles, descriptions or comments, source code, documentation, README files, issues, changelogs, release notes or generated artifacts. Allowed: the genuine human commit identity, genuine human co-authors, copyright notices and legally required third-party credits. Enforcement: the tracked `commit-msg` hook and `npm run check-attribution` (`-- --staged` for the content about to be committed, `-- --rev <rev>` for committed content, `-- --range <rev-range>` for commit messages, `-- --body-file <path>` for a PR title or description); signatures are matched in context, so human co-authors, copyright notices, third-party credits and ordinary mentions of AI tools pass, and any git or read error fails the check. The `attribution` workflow (ADR 0004 section 3b) checks PR titles, descriptions, commits and committed content on every PR update and every push to `main`. **Required check (owner, once, after the workflow has run):** GitHub repository Settings, Rules (or Branches), the rule for `main`: enable *Require status checks to pass*, search for and add `attribution`, save. It cannot block until then. The workflow cannot protect itself: changes to `.github/workflows/`, the checker and governance files need explicit owner review. It cannot see the final text of a GitHub squash message (edit it in the merge dialog and run `--body-file` on it first), comments or issues. Run `--staged` before every commit. Existing history and historical PRs are not rewritten without owner approval. If an agent's environment injects an attribution line it cannot disable (for example an organization-managed setting), the agent reports the conflict and stops before producing or publishing the prohibited content; it neither silently bypasses the managed setting nor rewrites history.

## 3. Changed-line cap [APPROVED]

### 3.1 Measurement
- Hard cap **400** changed lines per implementation PR. 400 passes, 401 fails.
- Measured on the **squashed diff against the merge base**: `git diff --numstat -M $(git merge-base origin/main HEAD) HEAD`, sum of added + deleted. **Rename detection on; copy detection off.**
- Everything counts, including tests, documentation, whitespace-only changes, snapshots, fixtures, and deletions. There is no separate allowance for docs or tests.
- Binary files are not allowed unless the story pre-approves the specific asset; they are listed in the PR.

### 3.2 Closed exclusion list
1. `package-lock.json`.
2. Pure renames at **100% similarity** (a rename with edits counts only the edited lines).
3. **Reproducibly generated files**, only when ALL hold: (a) the file is explicitly listed in an **owner-approved generated-file manifest**; (b) its source inputs are tracked in the repository; (c) a deterministic regeneration command exists and is documented; (d) CI verifies that regeneration yields exactly the committed output; (e) the file contains **no manually maintained implementation**. Until the manifest and CI check exist (their own approved story), generated files count in full. **Agents must not classify files as generated** to reduce a count; only the owner-approved manifest decides.

Nothing else is excluded.

### 3.3 Anti-loophole rules
- The manifest, size-check configuration, exception log and these rules change only in a dedicated PR with owner approval; those changes count in full.
- A change may not be split such that `main` is left broken. Split into additive, behavior-preserving steps instead. A story that cannot be split validly is re-scoped with the owner, not silently exempted.
- The squash commit message states the counted number.
- **Agents cannot modify governance enforcement, the exception log, the generated-file manifest, or approval labels** to bypass restrictions.

### 3.4 Exceptions [APPROVED]
- Granted only by the owner, **in writing, before merge**; recorded in `docs/governance/exceptions.md` (PR, counted size, category, evidence, approver, date). Absence of a record means no exception.
- **Feature size is never a valid reason.**
- Categories eligible for *consideration* (never automatic): (a) initial imports of pre-existing approved material; (b) tool-produced mechanical changes, with the exact reproducible command and nothing else in the PR; (c) **atomic API renames**, only with evidence (a demonstrated attempt or analysis) that splitting would create an invalid intermediate state, plus codemod and migration note.
- More than 2 exceptions in a milestone triggers a governance review.

### 3.5 Enforcement
Until the enforcement story is approved: the PR author pastes the `--numstat` output and total in the PR description; the owner verifies. Afterwards CI computes the same number, applies only the closed exclusions, and checks the exception log.

## 4. Architecture approval [APPROVED]
Architecture-dependent epics start with an ADR story (`docs/adr/NNNN-*.md`: context, options, decision matrix, consequences, status). Dependent implementation stories start only after the ADR is `Accepted` by the owner. Changes to an Accepted ADR need a superseding ADR. Evaluation weights are fixed before an evaluation runs and are not changed afterward without documented, justified owner-visible reasons.

## 5. Dependency approval [APPROVED; details PROPOSED]
New runtime/peer dependencies need owner approval with: purpose, SPDX license, measured size impact, maintenance signals, alternatives, exit plan. Default-acceptable licenses MIT/Apache-2.0/BSD/ISC; others need approval. MIT for this project does not override third-party obligations (notices, Apache-2.0 NOTICE, MPL-2.0 file-level terms). No new install scripts without review. One headless primitive dependency, no runtime-swappable abstraction (pending E01-S02).

## 6. Tests, accessibility, documentation (Definition of Done inputs) [APPROVED in direction]
- Component PRs: behavior tests, keyboard tests per contract, automated axe, controlled/uncontrolled tests, SSR test where relevant. Snapshots alone never satisfy a test requirement.
- Theme/token PRs: contrast-contract results for every theme and declared mode (WCAG 2.2 AA ratios: SC 1.4.3 requires 4.5:1 for text; SC 1.4.11 requires 3:1 for user interface components and focus indicators against adjacent colors. SC 2.4.7 Focus Visible and SC 2.4.11 Focus Not Obscured (Minimum) are focus criteria without contrast ratios; SC 2.4.13 Focus Appearance is AAA, a design target only. Numeric ratios alone do not establish conformance).
- Automated tests are necessary but not sufficient; no compliance claim without evaluated implementation and stated manual testing.
- Component docs: contract, API, a11y notes, keyboard table, tokens used, limitations.

## 7. Public API compatibility [PROPOSED]
SemVer; 0.x minors may break with changeset + migration note; after 1.0 a deprecation of one minor and 90 days before removal in a major, with codemods for mechanical breaks.

## 8. Review and release [APPROVED]
Owner approves and merges every PR; agent review is advisory. Only the owner triggers a release; manual approval on the release workflow; npm trusted publishing needs npm >= 11.5.1 and Node >= 22.14 (VERIFIED), run from CI, never by an agent.

## 9. Security [PROPOSED]
`SECURITY.md` once the owner picks a reporting channel; no secrets in the repo; 2FA; reviewed dependency updates; releases only from CI.

## 10. Agent working rules [APPROVED]
Read-only research agents; one writer per file; report cost before large multi-agent runs; evidence labels (VERIFIED/INFERRED/PROPOSED/UNKNOWN) mandatory; model knowledge is never VERIFIED.

## Possible future improvements (NOT rules; not adopted)
- A line-based cap can be gamed with very long lines (observed: the HTML visual proposal is 171 lines but about 149 KB). A byte or line-width guard could be considered later. The owner chose not to expand governance scope now (checkpoint 4).

## Remaining governance decisions
1. Approve the generated-file manifest format and the proposed pre-push hook story (E01-S06b), and their order.
2. Approve `CONTRIBUTING.md` text derived from this file.
3. Approve section 7 (API compatibility) and section 9 (security channel).
