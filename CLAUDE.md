# Agent instructions

Governance lives in `docs/governance/GOVERNANCE.md` and `epic.md`; read them before changing anything. In short:

- **No automated AI attribution anywhere** (decisions D28, D62): no attribution trailer, footer, signature or AI-agent co-author trailer in commit messages, squash messages, PR titles, descriptions or comments, source, docs, README, issues, changelogs, release notes or generated artifacts. Genuine human identity, human co-authors, copyright notices and legally required third-party credits stay. Check with `npm run check-attribution` before every commit and PR (see GOVERNANCE.md); never rewrite history without owner approval.
- The owner commits, pushes, opens PRs, reviews and squash-merges. Agents implement, validate, and draft PR text to a file; they never commit, push, merge or post.
- 400 counted changed lines per PR; no new dependency or ADR without owner approval; no unrelated refactoring.
- Keep private project names, paths and employer details out of the repository.
