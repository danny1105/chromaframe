# Contributing to ChromaFrame

ChromaFrame is in early production setup under owner-controlled governance. This guide summarizes the rules; it adds none. If this file and an authoritative document disagree, the authoritative document wins:

- [`docs/governance/GOVERNANCE.md`](docs/governance/GOVERNANCE.md): approved workflow, size cap, approvals, definition of done.
- [`epic.md`](epic.md): the plan, decision log and story status. Work that is not a story there is not approved.
- [`docs/PUBLIC-PRIVATE-BOUNDARY.md`](docs/PUBLIC-PRIVATE-BOUNDARY.md): what may be published.
- [`docs/adr/`](docs/adr/): architecture decisions.

## 1. Development setup

- Use the Node version in [`.nvmrc`](.nvmrc) for development and builds. The package itself declares no Node requirement for consumers.
- Repository scripts are dependency-free and also run on Node 22.14 or later.
- Install with `npm ci`. Dependencies are pinned exactly and the lockfile is committed.
- Useful scripts: `npm run typecheck`, `npm run build`, `npm run test:scripts`.
- CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) runs typecheck, build and the script tests on pull requests and pushes to `main`. A `size-check` job applies the changed-line count to pull requests (E01-S08a); generated files count in full until the manifest check (E01-S08b). Lint (E04-S09) is not checked yet.

## 2. Story-driven workflow

- Every change belongs to a story in [`epic.md`](epic.md) with a stable ID (for example `E01-S06`) and acceptance criteria. Propose a missing story before implementing it.
- Make small, independently reviewable changes, one story per change, that leave `main` working.
- A story is Done only when its acceptance criteria are met with evidence and the owner has accepted it.
- Tests and documentation are part of the definition of done (section 6), not follow-up work.
- Evidence in plans, ADRs and research is labelled (MEASURED, DOCUMENTED, SOURCE-READ, JUDGMENT, UNKNOWN; older text uses VERIFIED, INFERRED, PROPOSED). Do not present model knowledge as measured, and do not present automated accessibility tests as proof of compliance.
- Approved requirements: stable story IDs, small independently reviewable changes, owner approval and squash-merge, and the 400-line cap. Nothing carries automated AI attribution (decisions D28 and D62): no trailer, footer, signature or agent co-author in commits, PR text, code or docs. The `commit-msg` hook enforces it for commits; the `attribution` CI workflow checks PR titles, descriptions, commits and content; before publishing, check text with `npm run check-attribution -- --body-file <path>` (see docs/governance/GOVERNANCE.md).
- Approved, awaiting automated enforcement: the changed-line cap and exception log are checked manually until CI exists (E01-S08).
- Proposed, awaiting owner approval (not rules): a protected `main`, branch names `<story-id>-<slug>`, one story per PR, and Conventional Commit squash titles.

## 3. Architecture review

- Architecture-dependent work starts with an ADR in [`docs/adr/`](docs/adr/) (context, options, decision matrix, consequences, status).
- Implementation that depends on an architecture decision starts only after the owner marks the ADR `Accepted`.
- A change to an Accepted ADR needs a superseding ADR. Evaluation weights are fixed before an evaluation runs.
- Do not reopen settled decisions in the decision log without a new ADR or owner-approved story.

## 4. Dependencies

- A new runtime or peer dependency needs the owner's approval first, with purpose, SPDX license, measured size impact, maintenance signals, alternatives and an exit plan.
- MIT, Apache-2.0, BSD and ISC are acceptable by default; other licenses need approval. Third-party license obligations still apply.
- Dependencies are pinned exactly in this repository. New install scripts need review.

## 5. Change size: 400 changed lines

The hard limit is 400 added plus deleted lines per pull request, measured on the squashed diff against the merge base:

```
git diff --numstat -M $(git merge-base origin/main HEAD) HEAD
```

- Rename detection is on and copy detection is off. 400 passes; 401 fails.
- Tests, documentation, whitespace-only changes, snapshots, fixtures and deletions all count.
- The closed exclusion list is: `package-lock.json`; pure renames at 100% similarity; and reproducibly generated files, only if listed in an owner-approved generated-file manifest with a documented regeneration command that CI verifies. Until that manifest exists, generated files count in full.
- Nothing else is excluded, and feature size is never a reason for an exception.
- Exceptions need the owner's written approval before merge and are recorded in [`docs/governance/exceptions.md`](docs/governance/exceptions.md). No record means no exception.
- The `size-check` job prints the counted lines and total in its job summary. It validates only that an exception record for the exact PR number exists; it does not verify that the owner approved it, so the owner's review remains responsible for that. Paste the `--numstat` output and total in the PR description, and state the counted number in the squash commit message. If a story does not fit, split it or ask the owner to re-scope it.
- Do not change size-check configuration, the manifest, the exception log or approval labels to pass a check. Those change only in a dedicated, owner-approved PR that counts in full.

## 6. Tests and documentation

- Component changes: behavior tests, keyboard tests per contract, automated axe checks, controlled and uncontrolled tests, and SSR tests where relevant. Snapshots alone never satisfy a test requirement.
- Theme and token changes: contrast-contract results for every theme and declared mode.
- Automated tests are necessary but not sufficient. Do not claim accessibility compliance without an evaluated implementation and stated manual testing.
- Component documentation covers the contract, API, accessibility notes, keyboard table, tokens used and limitations.
- See the full definition of done in section 11 of [`epic.md`](epic.md).

## 7. Git identity

**All contributors.** Commit under your own identity, not someone else's. Do not change global Git or SSH configuration as part of a change to this repository.

**Owner-specific.** The repository owner publishes as `danny1105` and authenticates over SSH with a personal host alias. A tracked pre-push hook ([`.githooks/pre-push`](.githooks/pre-push), logic in [`scripts/check-identity.mjs`](scripts/check-identity.mjs)) checks that the push destination is `danny1105/chromaframe`, that the authenticated GitHub account is `danny1105`, and that every outgoing commit has that author and committer. The owner enables it locally with `git config --local core.hooksPath .githooks`. It is not enabled by cloning, and other contributors should not enable it because it is fixed to the owner's identity.

**Limits of the guard.** It prevents accidental misuse only. It is not a security boundary: `--no-verify`, an edited hook or forged metadata bypass it. For a new branch it trusts the local remote-tracking refs, so a manually altered ref can hide commits (a hardening story is scheduled in [`epic.md`](epic.md)). Its tests run with `npm run test:scripts`, and `npm run check-identity` runs a manual approximation.

## 8. Review and merging

- The owner reviews and merges every pull request. Automated or agent review is advisory only.
- Merging, pushing to `main`, releases and publishing are owner actions. Automated tools and agents do not stage, commit, push, merge, publish, comment or approve on anyone's behalf without an explicit instruction for that exact action.
- Releases are triggered only by the owner, from CI, with manual approval.

## 9. Public and private boundary

This repository must be self-contained and public. Do not commit notes or findings about private projects, local paths, SSH host aliases, employer or client references, credentials, or unpublished raw research. Scan every diff for these before committing. When in doubt, keep it out and ask the owner. Details: [`docs/PUBLIC-PRIVATE-BOUNDARY.md`](docs/PUBLIC-PRIVATE-BOUNDARY.md).
