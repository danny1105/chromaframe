# V5: exact dependency pin verification (checkpoint 4)

Method: for each `name@version`, the npm registry version document (`https://registry.npmjs.org/<name>/<version>`, scoped names with `%2F`) was fetched once. All requested documents returned HTTP 200 and JSON. Status: **VERIFIED** (primary registry metadata) unless marked. "Scripts" lists only `preinstall`, `install`, `postinstall`, `prepare`. Dist-tag and CDN listings used for the React 18 type packages are noted.

| Package@version | License | Engines | Peer dependencies | Scripts | Runtime deps |
|---|---|---|---|---|---|
| react@19.3.1 | MIT | none | none | none | 0 |
| react-dom@19.3.1 | MIT | none | react ^19.3.1 | none | scheduler |
| react@18.3.1 | MIT | node >=0.10.0 | none | none | loose-envify |
| react-dom@18.3.1 | MIT | none | react ^18.3.1 | none | scheduler, loose-envify |
| @base-ui/react@1.10.0 | MIT | none | react, react-dom ^17\|\|^18\|\|^19; optional date-fns ^4, @date-fns/tz ^1.2, @types/react | none | 5 (@babel/runtime, @base-ui/utils, @floating-ui/utils, @floating-ui/react-dom, use-sync-external-store) |
| react-aria-components@1.23.0 | Apache-2.0 | none | react, react-dom ^16.8\|\|^17-rc\|\|^18\|\|^19; optional @types/react | none | 8 (react-aria 3.54.0, react-stately 3.52.0, @internationalized/date, @internationalized/string, @react-types/shared, @swc/helpers, client-only, use-sync-external-store) |
| react-day-picker@10.0.3 | MIT | node >=18 | react >=16.8 | none | date-fns ^4.1.0, @date-fns/tz ^1.5.0 |
| typescript@7.1.2 | Apache-2.0 | node >=16.20.0 | none | none | 21 platform binaries (optional) |
| vite@8.4.5 | MIT | node ^20.19.0 \|\| >=22.12.0 | 12 optional peers (tsx, jiti, less, sass, yaml, stylus, terser, esbuild, sugarss, @types/node, sass-embedded, @vitejs/devtools) | none | postcss, rolldown, picomatch, tinyglobby, lightningcss |
| vitest@5.1.2 | MIT | node ^22.12 \|\| ^24 \|\| >=26 | vite ^6.4\|\|^7\|\|^8 (required); jsdom, browser providers and others optional | none | 13 |
| @vitest/browser-playwright@5.1.2 | MIT | none | vitest 5.1.2, playwright * | none | tinyrainbow, @vitest/mocker, @vitest/browser |
| @playwright/test@1.66.1 | Apache-2.0 | node >=20 | none | none | playwright 1.66.1 |
| playwright@1.66.1 | Apache-2.0 | node >=20 | none | none | playwright-core 1.66.1 |
| axe-core@4.14.1 | **MPL-2.0** | node >=4 | none | none | 0 |
| vitest-axe@0.1.0 | MIT | none | vitest >=0.16 | none | 6 (chalk, redent, axe-core, lodash-es, aria-query, dom-accessibility-api) |
| jsdom@31.3.0 | MIT | node ^22.22.2 \|\| ^24.15.0 \|\| >=26 | optional @napi-rs/canvas | `prepare: wireit` | 19 |
| @testing-library/react@16.3.3 | MIT | node >=18 | react, react-dom ^18\|\|^19; @testing-library/dom ^10 | none | @babel/runtime |
| @testing-library/user-event@14.6.15 | MIT | node >=12, npm >=6 | @testing-library/dom >=7.21.4 | none | 0 |
| @testing-library/dom@10.4.2 | MIT | node >=18 | none | none | 8 |
| @types/react@19.3.4 | MIT | none | none | none | csstype |
| @types/react-dom@19.3.0 | MIT | none | @types/react ^19.3.0 | none | 0 |
| @types/react@18.3.33 | MIT | none | none | none | csstype ^3.2.2, @types/prop-types |
| @types/react-dom@18.3.1 | MIT | none | none | none | @types/react * |
| @types/node@26.6.12 | MIT | none | none | none | undici-types ~8.9.0 |
| tsdown@0.23.11 | MIT | node ^22.18 \|\| ^24.11 \|\| >=26 | typescript ^5\|\|^6\|\|^7 (optional) and 8 other optional peers | none | 14 |
| @tsdown/css@0.23.11 | MIT | node ^22.18 \|\| ^24.11 \|\| >=26 | tsdown 0.23.11; optional sass, postcss, postcss-import, postcss-modules | none | rolldown, lightningcss, postcss-load-config |
| rollup@5.2.1 | MIT | node >=22.22.0, npm >=10.9.3 | none | `prepare: husky && ...` | 0 (platform binaries optional) |
| @rollup/plugin-typescript@12.4.0 (latest) | MIT | node >=14 | rollup ^2-^5 (optional), typescript >=3.7, tslib (optional) | none | n/a |
| @rollup/plugin-node-resolve@16.1.0 (latest) | MIT | node >=14 | rollup ^2-^5 (optional) | none | n/a |
| publint@0.3.25 | MIT | node >=18 | none | none | 4 |
| @arethetypeswrong/cli@0.18.6 | MIT | node >=20 | none | none | 7 |
| @tanstack/react-virtual@3.15.4 | MIT | none | react, react-dom ^16.8 through ^19 | none | @tanstack/virtual-core 3.22.2 |
| next@16.5.3 (latest) | MIT | node >=20.9.0 | react, react-dom ^18.2 \|\| ^19; optional sass, @playwright/test, @opentelemetry/api, babel-plugin-react-compiler | none | not listed |

## Notes
- No package defines `preinstall`, `install` or `postinstall`. `jsdom` and `rollup` define `prepare`, which npm runs for a package's own development install and git dependencies, not for registry tarballs (INFERRED). The plans install with `--ignore-scripts` regardless.
- `axe-core` is MPL-2.0 (file-level copyleft). It is a dev-only test dependency and is not redistributed in the published package (PROPOSED handling; the dependency-approval process still applies).
- `@types/react@18.3.33`: derived from a CDN version listing (descending order, first portion only) and confirmed to exist on the registry. Whether it is the newest 18.x is UNKNOWN; for a pinned experiment it does not matter. `@types/react-dom@18.3.1` comes from the DefinitelyTyped dist-tags (`ts4.8`/`ts4.9`) and exists on the registry; newest 18.x UNKNOWN.
- Dist-tags: `@types/react` latest 19.3.4, `@types/react-dom` latest 19.3.0, `next` latest 16.5.3, `react` latest 19.3.1.
- TypeScript compatibility: only `tsdown` declares a TypeScript peer range (`^5 || ^6 || ^7`, optional). Other tools do not declare one; whether each works with TypeScript 7.1.2 is **UNKNOWN until exercised** in the experiments.
- Not verified by this pass: runtime behaviour, bundle sizes, transitive dependency trees, security advisories.
