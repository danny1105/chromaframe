# Public / private documentation boundary

ChromaFrame is an independent public open-source project. This repository must be self-contained: it never depends on access to any private project, and it never publishes information about one.

## Stays private (never committed)
- Notes, audits or findings about the maintainer's other applications or repositories (names, architecture, implementation details, file contents, dependency lists).
- Local machine details: absolute or home-relative paths, directory layout, SSH host aliases, tool configuration.
- Any employer, organization or client reference, account name other than the public project identity, tokens or credentials.
- Raw research that has not been generalized.

## May be published
- Generalized component requirements and architectural conclusions, labelled by evidence (VERIFIED / INFERRED / PROPOSED / UNKNOWN), with no way to identify the source application.
- Public third-party facts with their source URLs (registries, specifications, vendor documentation).
- Decisions, governance, plans and measured results of experiments run on public dependencies.

## Rules
1. Private research lives outside this repository; only a generalized summary is carried in. Reports are not copied in and then redacted.
2. Reviewing an application for product research is not authorization to publish anything about it. Publication needs a separate, explicit owner decision.
3. Before every commit that adds or changes documentation, scan the diff for private project names, local paths, internal hostnames, account names and emails other than the project identity. A hit blocks the commit until resolved.
4. Placeholders (`<repo-root>`, `<spike-workspace>`) replace local paths in public docs.
5. When in doubt, keep it private and ask the owner.
