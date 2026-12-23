# V1: Registry, dependency, naming and process verification

Date of fetches: 2026-12-23. Method: WebFetch of registry.npmjs.org `/<pkg>/latest` and `/-/package/<pkg>/dist-tags`; summaries are from the fetch tool's small-model extraction of the primary JSON (VERIFIED as to source, not independently byte-checked). Nothing installed, nothing modified.

Classification: V = VERIFIED, I = INFERRED, P = PROPOSED, U = UNKNOWN.

## A) Registry metadata (all VERIFIED from https://registry.npmjs.org/<pkg>/latest)

| Package | latest | license | peerDeps | deps | unpackedSize (B) | repo |
|---|---|---|---|---|---|---|
| @base-ui/react | 1.10.0 | MIT | react, react-dom ^17\|\|^18\|\|^19; optional date-fns ^4, @date-fns/tz ^1.2, @types/react | 5: @babel/runtime, @base-ui/utils, @floating-ui/utils, @floating-ui/react-dom, use-sync-external-store | 11,113,036 | mui/base-ui |
| @base-ui-components/react | 1.0.0-rc.0 | MIT | react, react-dom | 7 (reselect, tabbable, ...) | 4,332,950 | mui/base-ui; DEPRECATED "Package was renamed to @base-ui/react" |
| react-aria-components | 1.23.0 | Apache-2.0 | react, react-dom ^16.8..^19 | 8: react-aria, client-only, @swc/helpers, react-stately, @react-types/shared, @internationalized/date, use-sync-external-store, @internationalized/string | 7,415,629 | adobe/react-spectrum |
| react-aria | 3.54.0 | Apache-2.0 | react, react-dom | 9 (clsx, aria-hidden, @swc/helpers, react-stately, @react-types/shared, @internationalized/date/number/string, use-sync-external-store) | 15,848,449 | adobe/react-spectrum |
| @internationalized/date | 3.12.4 | Apache-2.0 | none | 1 (@swc/helpers) | 1,224,987 | adobe/react-spectrum |
| radix-ui | 1.9.1 | MIT | react, react-dom, optional @types | 55 (@radix-ui/*) | 117,986 | radix-ui/primitives |
| @radix-ui/react-dialog | 1.3.6 | MIT | react, react-dom | 14 (incl. react-remove-scroll) | 157,320 | radix-ui/primitives |
| @headlessui/react | 2.2.10 | MIT | react ^18\|\|^19 | 5: @react-aria/focus, @floating-ui/react, @tanstack/react-virtual, use-sync-external-store, @react-aria/interactions | 1,017,854 | tailwindlabs/headlessui |
| @tanstack/react-table | 9.3.7 | MIT | react >=18 | 2 (@tanstack/table-core, @tanstack/react-store) | 121,026 | TanStack/table |
| @tanstack/react-virtual | 3.15.4 | MIT | react, react-dom | 1 (@tanstack/virtual-core) | 67,275 | TanStack/virtual |
| react-day-picker | 10.0.3 | MIT | react >=16.8 | 2 (date-fns ^4.1, @date-fns/tz) | 995,108 | gpbl/react-day-picker |
| cmdk | 1.1.1 | MIT | react, react-dom ^18\|\|^19 | 4 (@radix-ui/react-id, -dialog, -primitive, -compose-refs) | 81,852 | pacocoursey/cmdk |
| sonner | 2.0.8 | MIT | react, react-dom ^18\|\|^19 | 0 | 174,012 | emilkowalski/sonner |
| @floating-ui/react | 0.27.20 | MIT | react, react-dom >=17 | 3 (tabbable, @floating-ui/utils, @floating-ui/react-dom) | 934,317 | floating-ui/floating-ui |
| react-hook-form | 7.94.0 | MIT | react ^16.8..^19 | 0 | 1,855,054 | react-hook-form/react-hook-form |
| tsdown | 0.23.11 | MIT | all optional: tsx, unrun, publint ^0.3.8, typescript ^5\|\|^6\|\|^7, @tsdown/css, @tsdown/exe, unplugin-unused, @vitejs/devtools, @arethetypeswrong/core ^0.18.1 | 14 (rolldown, rolldown-plugin-dts, ...) | 195,006 | rolldown/tsdown |
| vite | 8.4.5 | MIT | optional tooling peers; engines node ^20.19\|\|>=22.12 | 5: postcss, rolldown, picomatch, tinyglobby, lightningcss | 2,632,356 | vitejs/vite |
| rollup | 5.2.1 | MIT | none; engines node >=22.22.0, npm >=10.9.3 | 0 (26 optionalDeps) | 3,567,548 | rollup/rollup |
| storybook | 11.1.0 | MIT | optional prettier, @types/react | 5 (esbuild, oxc-parser, oxc-resolver, @storybook/icons, @storybook/global) | 16,340,361 | storybookjs/storybook |
| vitest | 5.1.2 | MIT | vite ^6.4\|\|^7\|\|^8 (required), others optional; engines node ^22.12\|\|^24\|\|>=26 | 13 | 2,903,430 | vitest-dev/vitest |
| @vitest/browser | 5.1.2 | MIT | vitest 5.1.2 | 9 | 720,025 | vitest-dev/vitest |
| @playwright/test | 1.66.1 | Apache-2.0 | none; node >=20 | 1 (playwright) | 28,546 | microsoft/playwright |
| @changesets/cli | 3.2.0 | MIT | none | 21 | 91,112 | changesets/changesets |
| publint | 0.3.25 | MIT | none; node >=18 | 4 | 117,447 | publint/publint |
| @arethetypeswrong/cli | 0.18.6 | MIT | none; node >=20 | 7 | 66,483 | arethetypeswrong/... |
| size-limit | 14.3.0 | MIT | none; node ^22.19\|\|^24.5\|\|>=26 | 2 | 51,273 | ai/size-limit |
| style-dictionary | 5.8.1 | Apache-2.0 | none; node >=22 | 13 | 4,413,537 | style-dictionary/style-dictionary |
| vitest-axe | 0.1.0 | MIT | vitest >=0.16 | 6 (incl. axe-core) | 73,302 | chaance/vitest-axe |
| axe-core | 4.14.1 | MPL-2.0 | none | 0 | 3,437,349 | dequelabs/axe-core |
| react | 19.3.1 | MIT | n/a | 0 | not shown | react/react |
| typescript | 7.1.2 | Apache-2.0 | node >=16.20 | n/a | 4,297,102 | microsoft/TypeScript |

Dist-tags (VERIFIED, https://registry.npmjs.org/-/package/<pkg>/dist-tags):
- @base-ui/react: latest 1.10.0 only
- react-aria-components: latest 1.23.0, nightly 3.0.0-nightly-...
- storybook: latest 11.1.0, next 11.2.0-alpha.1, v10 10.6.11, v9 9.1.22
- vitest: latest 5.1.2, beta 5.2.0-beta.3, rc 5.0.0-rc.4, V4 4.1.12, V3 3.2.7
- vite: latest 8.4.5, beta 8.4.0-beta.2, previous 6.4.6
- typescript: latest 7.1.2, beta 7.1.0-beta, rc 7.1.1-rc, next 7.2.0-dev.20261217.1
- react: latest 19.3.1, next 19.3.0-canary-..., backport 19.1.10
- @tanstack/react-table: latest 9.3.7, beta 9.0.0-beta.80
- react-day-picker: latest 10.0.3, next 10.0.0-next.6, legacy-v8 8.10.2
- radix-ui: latest 1.9.1, next 1.9.2-rc.*
- tsdown: latest 0.23.11, beta 0.23.0-beta.3, rc 0.23.0-rc.1

Publish dates (`time`): VERIFIED only for @base-ui/react (full packument tail): created 2025-12-11, 1.6.0 2026-06-18, 1.7.0 2026-08-04, 1.8.0 2026-09-04, 1.9.0 2026-10-09, 1.10.0 2026-12-18 (roughly monthly minors). For all other packages: UNKNOWN. Blocker (recorded once): full packuments are 100k+ characters; WebFetch reads 100k per call and `time` sits at the end, so per-package dates were not practical within the cap. dist-tags endpoint was fetched only for the packages listed above; the rest are UNKNOWN beyond `latest`.

Size sites: bundlephobia returned HTTP 403 (blocked), packagephobia returned HTTP 429 (rate limited). Recorded once, not retried.

## B) Naming

Registry (HTTP 404 at 2026-12-23, meaning not found at that moment, not reserved): chromaframe, @chromaframe/ui, @chromaframe/react, chroma-frame, chromaframe-ui, anamorph-ui, cinematica, cinematica-ui.
FOUND: kino-ui (v1.2.0, ISC, maintainer d5v4d, "Minimal React component library (Atomic Design)", modified 2025-12-10). A same-category React library, so kino-ui is effectively taken.
Caveat: @chromaframe scope availability was inferred only from 404 on two packages; scope ownership/org name not checked on npm website (UNKNOWN).

GitHub: github.com/chromaframe 404; github.com/ChromaFrame 404 (no such user/org at that moment). Repo search returned 7 repos named chromaframe-like (VERIFIED, https://github.com/search?q=chromaframe&type=repositories): DHY0627/chromaframe (Go, "turn HTML into video"), joosik79kim-cyber/chromaframe, ajmalrizni/chromaframes, kimthuynh/chromaframe-visualizer, YangXuran/ChromaFrame (photo color calibrator), Daryubel/chromaFrame, UriFuentes/ChromaFrame-VideoToHSVPlot. None is a React UI library; low-star hobby projects (stars not checked). A video-related "chromaframe" Go tool exists, which is an adjacent-domain collision.

Web search (2 queries): no product named ChromaFrame found. INFERRED weak evidence only; the search engine is not a trademark search.

Trademark DBs (blockers, recorded once): USPTO tmsearch page returned only a heading (JS app, unusable); EUIPO eSearch ECONNRESET; WIPO Global Brand DB returned empty content (JS app). No trademark clearance was obtained. UNKNOWN.

Manual searches the user must run (classes 9, 42, 41, 35; also check phonetic variants "Chroma Frame", "Chromaframe", "ChromaFrames", and the stems CHROMA and FRAME):
- USPTO: https://tmsearch.uspto.gov/search/search-information, search "chromaframe" (wordmark, then "chroma frame"), filter live/dead, classes 009, 042, 041, 035.
- EUIPO: https://euipo.europa.eu/eSearch/ , basic search "chromaframe", Nice classes 9, 42, 41, 35.
- WIPO: https://branddb.wipo.int/en/quicksearch?by=brandName&v=chromaframe&rows=30&sort=score%20desc&start=0 (then same with "chroma frame"); filter classes 9, 42, 41, 35.
- Also UKIPO (https://trademarks.ipo.gov.uk/ipo-tmtext), Google "chromaframe" and "chroma frame" by hand, and npm website search for scope @chromaframe.

Domains (fetch observation only): chromaframe.com, .dev, .io, .org all failed with getaddrinfo ENOTFOUND. INFERRED: no DNS A records resolved from this environment. Caveat: the failure may come from the sandbox proxy; WHOIS/registrar check by the user is needed. Not proof of availability.

## C) Process facts

- npm trusted publishing (VERIFIED, https://docs.npmjs.com/trusted-publishers): requires npm CLI >= 11.5.1 and Node >= 22.14.0; GitHub Actions workflow needs `id-token: write`; configure only the workflow filename (.yml/.yaml, in .github/workflows/); GitHub-hosted (cloud) runners only, self-hosted unsupported; package.json `repository.url` must exactly match the GitHub repo; provenance is automatic for public repo plus public package; up to 10 trusted publishers per package; a new config must complete its first publish within 2 days or it expires.
- Provenance without trusted publishing (VERIFIED, https://docs.npmjs.com/generating-provenance-statements): npm >= 9.5.0, `--provenance` flag or `publishConfig.provenance`, `--access public` on first publish of a scoped package, public repository field matching case exactly.
- Node vs npm (VERIFIED, https://nodejs.org/en/about/previous-releases and https://registry.npmjs.org/npm/latest): Node 22 "Jod", 24 and 26 are LTS; 20 and 25 EOL; v27 alpha. npm latest is 12.2.3 (engines ^22.22.2 || ^24.15.0 || >=26). The page gives no EOL date for 22 (UNKNOWN; check nodejs/release schedule). INFERRED: npm 11.5.1+ is obtainable on Node 22.14+, so Node 22 satisfies trusted publishing, but Node 22 is the oldest line to target; the npm that ships bundled with Node 22 was not checked (UNKNOWN), so CI should install npm explicitly (PROPOSED). Note npm 12 requires Node >=22.22.2, rollup 5 needs >=22.22.0, size-limit needs >=22.19, vitest needs >=22.12: PROPOSED CI baseline Node 24 LTS, support floor Node 22.22+.
- Storybook (VERIFIED): current major 11 (latest 11.1.0; v10 10.6.11 tag). @storybook/react-vite 11.1.0 peers react ^18||^19, vite ^6.3||^7||^8, storybook ^11.1.0 (https://registry.npmjs.org/@storybook/react-vite/latest). Docs (https://storybook.js.org/docs/get-started/frameworks/react-vite) show React >=16.8, Vite >=5 (docs and peers differ; peers are authoritative). So React 19 and Vite 8 are supported by peer range.
- Vitest browser mode (VERIFIED, https://vitest.dev/blog/vitest-4): "With this release we are removing the `experimental` tag from Browser Mode" (Vitest 4). Current Vitest 5.1.2 with separate provider packages (@vitest/browser-playwright, -webdriverio, -preview) per https://vitest.dev/guide/browser/. The earlier plan naming `@vitest/browser` alone is outdated: providers are separate packages (correction). `@vitest/browser` 5.1.2 still exists.
- tsdown (VERIFIED): version 0.23.11, 0.x (pre-1.0), official Rolldown project, page https://tsdown.dev/guide/ does not say beta/stable. CSS (https://tsdown.dev/options/css): "CSS support in tsdown is still an experimental feature"; provided by optional `@tsdown/css` (version-locked to tsdown), Lightning CSS default, emits `style.css`. INFERRED risk: a UI library whose product is CSS should not rely on tsdown CSS handling; PROPOSED: ship CSS via a separate build step (or the spike validates it).
- CSS Baseline (VERIFIED via https://api.webstatus.dev/v1/features/<id>): light-dark() widely available (low 2024-05-13, high 2026-11-13); color-mix() widely (low 2023-05-09); Oklab and OkLCh (oklch) widely (low 2023-05-09); cascade-layers widely (low 2022-03-14); :has() widely (low 2023-12-19, high 2026-06-19); container-queries widely (low 2023-02-14). @property: UNKNOWN (feature slugs `property`, `at-property`, `custom-properties-registered` all 404; not checked on MDN/web.dev). Note light-dark() only became "widely available" 2026-11-13, about six weeks ago.

## Corrections to prior assumptions (INFERRED from the above)
1. @base-ui-components/react is deprecated and frozen at 1.0.0-rc.0; use @base-ui/react (1.10.0, stable, monthly minors).
2. Base UI unpackedSize 11 MB is the published tarball, not bundle cost; real cost is per-import (UNKNOWN until measured).
3. react-day-picker is v10 and @tanstack/react-table is v9 (store-based), both majors newer than typical model memory; confirm APIs in the spike.
4. TypeScript 7.1.2 (native) is latest; tsdown peer allows ^5||^6||^7. Rollup is 5.x. Vite 8 uses rolldown. Vitest 5. Storybook 11.
5. Headless UI depends on @react-aria/focus and @floating-ui/react, so it is not independent of React Aria.
6. kino-ui exists on npm.

## Claims table

| Claim | Status | Evidence URL | Note |
|---|---|---|---|
| @base-ui/react 1.10.0 MIT, 5 deps, stable | VERIFIED | https://registry.npmjs.org/@base-ui/react/latest | published 2026-12-18 |
| @base-ui-components/react deprecated | VERIFIED | https://registry.npmjs.org/@base-ui-components/react/latest | renamed |
| react-aria-components 1.23.0 Apache-2.0 | VERIFIED | https://registry.npmjs.org/react-aria-components/latest | 8 deps |
| radix-ui 1.9.1 / dialog 1.3.6 MIT | VERIFIED | https://registry.npmjs.org/radix-ui/latest | monolith has 55 deps |
| axe-core MPL-2.0 | VERIFIED | https://registry.npmjs.org/axe-core/latest | license review needed for redistribution |
| vitest-axe 0.1.0 | VERIFIED | https://registry.npmjs.org/vitest-axe/latest | maintenance status UNKNOWN |
| Storybook 11 supports React 19, Vite 8 | VERIFIED (peer ranges) | https://registry.npmjs.org/@storybook/react-vite/latest | |
| Vitest browser mode stable | VERIFIED | https://vitest.dev/blog/vitest-4 | provider pkgs separate |
| tsdown CSS experimental | VERIFIED | https://tsdown.dev/options/css | 0.x |
| Trusted publishing npm>=11.5.1, Node>=22.14 | VERIFIED | https://docs.npmjs.com/trusted-publishers | |
| CSS features Baseline widely (6 of 7) | VERIFIED | https://api.webstatus.dev/v1/features/oklab (and light-dark, color-mix, cascade-layers, has, container-queries) | @property UNKNOWN |
| Package names free on npm | VERIFIED (404 now) | https://registry.npmjs.org/chromaframe | not a guarantee; kino-ui taken |
| ChromaFrame not used by other products | INFERRED | search results | weak; trademark DBs blocked |
| Domains unregistered | UNKNOWN | fetch ENOTFOUND | observation only |
| GitHub chromaframe handle free | VERIFIED (404 now) | https://github.com/chromaframe | similar repos exist |
| Node 22 support floor 22.22 | PROPOSED | engines fields above | |
| Publish dates other than base-ui | UNKNOWN | n/a | blocked by packument size |

## Remaining UNKNOWNs and blockers
- Trademark clearance (all three DBs blocked; user must search manually).
- Domain ownership/WHOIS.
- npm scope @chromaframe org availability on npmjs.com.
- last-publish dates and full dist-tags for most packages.
- bundlephobia 403, packagephobia 429: bundle sizes unmeasured.
- @property Baseline status.
- Node 22 EOL date; npm version bundled with Node 22.
- Maintenance health (stars, issue activity, bus factor) of vitest-axe, react-day-picker 10, TanStack Table 9: not checked.
