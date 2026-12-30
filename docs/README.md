# Documentation index and status

Single source of truth for the plan is `../epic.md`. Everything else is evidence or a proposal. Where a document conflicts with `epic.md`, `epic.md` wins.

| Path | Kind | Authority |
|---|---|---|
| `../epic.md` | Execution plan + decision log | **Current plan.** Items not in its decision log are not approved. |
| `PUBLIC-PRIVATE-BOUNDARY.md` | Public/private documentation boundary | **Current rule** (pending owner approval of this commit). |
| `browser-handover.md` | Browser testing handover (E04-S11b-2c) | **Evidence.** What the owner-run Chromium checks of the packed consumer smoke test show, how to reproduce them, known limitation and unverified areas. |
| `governance/GOVERNANCE.md` | Governance v3 | **Approved.** In force manually; enforcement only via approved stories. |
| `governance/exceptions.md` | Exception log | Only the owner's written approvals; contains the one-time initial-import exception. |
| `spikes/SPIKE-PLAN-headless.md` | Spike plan (E01-S02): criteria and fixed weights | Approved in principle; partially executed (see epic.md). |
| `spikes/SPIKE-EXECUTION-PLAN.md`, `spikes/BUILD-TOOL-EVALUATION-PLAN.md` | Exact run plans | Approved subject to prerequisites (installs, Node 24); execution in progress. |
| `research/proposals/*` | Component matrix, application coverage matrix, theme proposal, visual proposal | Proposals. Not approved scope. |
| `research/VERIFICATION-RESULTS.md` | Verification summary | Evidence (labels VERIFIED/INFERRED/PROPOSED/UNKNOWN). |
| `research/reports/*` | Original and verification reports (A-F, V1-V5) | **Historical.** Superseded where VERIFICATION-RESULTS or epic.md says so. Do not edit; add a new report instead. |
| `adr/0001-*.md` | ADR 0001 | **Accepted for directions only**; build tool, headless library, token format, docs tooling and exports undecided. |
