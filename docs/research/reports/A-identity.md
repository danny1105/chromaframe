# A-identity: naming research (ChromaFrame and alternatives)

Method limits: `npm view` was blocked (registry.npmjs.org not on the org allowlist, HTTP 403). All findings come from web search snippets only. I did not fetch npmjs.com, USPTO TESS, EUIPO or WIPO directly, and I ran no WHOIS or domain checks. Absence from search results is NOT proof of availability. Every name needs a manual `npm view`, GitHub, USPTO and EUIPO check.

## Findings per candidate

| Name | npm | GitHub / products | Trademark signals | Confusion risk |
|---|---|---|---|---|
| ChromaFrame | Nothing found for `chromaframe` or `@chromaframe/ui`. Search is dominated by chroma-js (https://github.com/chroma-js/chroma.js) and other "chroma" packages. | No repo or product named ChromaFrame found. Crowded "Chroma" namespace: chroma-js, Chroma (Ubisoft, Apache 2.0), Chroma 2D (C# game framework) - https://github.com/Chroma-2D | No ChromaFrame mark in Justia results. Many CHROMA-prefixed marks exist, e.g. Chroma Noir (photo software) - https://trademarks.justia.com/owners/chroma-noir-3730721 and Chroma Software, Inc. - https://trademark.justia.com/owners/chroma-software-inc-5392656 | Medium. "Chroma" is diluted, and chroma-js and ChromaDB make it a weak brand in dev search. The compound is distinctive. It also reads as colour tooling or chroma-key video. |
| CineUI | `@cinemataztic/cine-ui` exists (React, Tailwind) - https://www.npmjs.com/package/@cinemataztic/cine-ui. No unscoped `cineui` or `cine-ui` seen in search. | Cinemataztic's CineUI is a direct name collision in the same category (React UI library). Also a "cinematic-ui" Claude/Cursor skill and many 21st.dev "cinematic" components - https://21st.dev/community/components/s/cinematic.md | Many CINE* marks (CINEWARE, CINEMAKER, CINEMATIQ in classes 9/36/42, filed Jan 2026) - https://trademarkdir.com/trademark/cinematiq-99606483 | High. Same name, same category, and generic "cinematic" descriptiveness. |
| FrameKit | Nothing exact found. Neighbours: frame-ui, `@framingui/ui`, framepack. | FrameKit is a Framer marketplace plugin and template, a colour-palette and typography design tool - https://marketplace.framer.com/marketplace/plugins/framekit. That is adjacent to a theming library. "Frame" is also overloaded (Framer, Frame.io). | Not checked in detail. The generic compound is likely crowded in class 9. | High. Same design-system audience, and the Framer product is a colour/style tool. Weak film link. |
| Celluloid UI | No `celluloid-ui` found in search. | Celluloid is a well-known GTK front-end for mpv (a video player, formerly GNOME MPV) - https://github.com/celluloid-player/celluloid. Also the Ruby actor framework Celluloid (inference, not searched). | Not found. | Medium. Strong film evocation, but it clashes with an established video-player brand and with Ruby's Celluloid. "Celluloid" is dated, since film stock is gone. |
| Cinematica | No `cinematica` found. Search was inconclusive. | No UI or software product named Cinematica found. | Not found. Near marks: CINEMATIQUE, LLC (app software for tagging video content, filed 2015) - https://trademark.justia.com/865/23/cinematique-86523322.html. KINEMATICA - https://trademarks.justia.com/880/09/kinematica-88009423.html. CINEMATIQ (2026). | Medium. Cinematica itself looked clear in search, but there are close phonetic neighbours in classes 9/42. It does not say "UI" or "theme". |
| Kino UI | No `kino-ui` found. Near: Kine UI (hand-gesture React library) - https://kine-ui.vercel.app, kini-ui (pastel React design system) - https://www.pkgstats.com/pkg:kini-ui, Kibo UI. | No exact "Kino UI" project found, but near-collisions are in the same niche. "Kino" is also the Elixir/Livebook library and a German word for cinema (inference, not searched). | Not found. | Medium. Names such as Kine, Kini and Kibo UI are one letter away, so typos and recall problems are likely. A pleasant fit with the cinema theme. |

## Additional alternatives (limited checks)

| Name | Result |
|---|---|
| Mise UI (from mise-en-scene) | `@atk/mise-ui` exists as America's Test Kitchen's internal design system - https://npmjs.com/package/@atk/mise-ui. No unscoped `mise-ui` found. It conflicts weakly because it is scoped and internal. "Mise" also evokes cooking. |
| Gaffer UI | Conflicts with GCHQ's gaffer-ui (Docker) and the GafferHQ/gaffer VFX tool - https://github.com/GafferHQ/gaffer. Not recommended. |
| Anamorph UI / anamorph-ui | Nothing found on npm or GitHub in one search. A weak signal only. The name is evocative (anamorphic lens), and the proposed `<CinemaProvider>` API still fits. Needs full verification. |

## Domains
Not checked (no tool access). Do manual WHOIS and registrar checks. Expect `.com` to be taken for generic names such as framekit. `.dev` and `.design` TLDs are the usual fallback. Do not buy anything until the trademark screen is done.

## Ranked recommendation (provisional)
1. ChromaFrame: no direct collision found, a distinctive compound, and it fits the colour-grading theme. The risk is the diluted "Chroma" prefix (chroma-js, ChromaDB). Reserve `@chromaframe` on npm and the GitHub org early, after verifying manually.
2. Anamorph UI (or `anamorph`): looks free in one search, film-specific and memorable, but hard to spell and unverified.
3. Cinematica: no software conflict found, but it has close CINEMATIQ/CINEMATIQUE marks and needs a proper class 9/42 search.
4. Kino UI: nice, but it sits next to Kine UI, Kini UI and Kibo UI.
5. Celluloid UI: clashes with the Celluloid video player.
6. CineUI: direct collision with `@cinemataztic/cine-ui`. Avoid.
7. FrameKit: collides with the Framer FrameKit plugin and has a weak film link. Avoid.

## Caveat
Availability on npm, GitHub or a domain is not trademark clearance. I ran no USPTO/EUIPO/WIPO searches. Search-engine snippets from Justia are incomplete and may be out of date. Before launch, get a knockout search across classes 9 and 42 (plus common-law use) and, if the project becomes commercial, advice from a trademark attorney. Also consider the film angle: do not use studio or film names, or trademarked film palettes, as theme names without checking (the example "grand-prix" should be tested too).

## License comparison (general knowledge, not legal advice; not web-verified)

| License | Patent grant | Notes for a UI library |
|---|---|---|
| MIT | None explicit (implied licence arguable). | Shortest and most widely adopted (React, MUI, Radix, shadcn/ui). Lowest adoption friction. |
| Apache-2.0 | Explicit contributor patent grant, with termination if a licensee sues over patents. Requires a NOTICE and a statement of changes. | Better protection for corporate adopters and contributors. Slightly more attribution overhead. Compatible with GPLv3, not GPLv2. |
| BSD-3-Clause | None explicit. | Like MIT, plus a non-endorsement clause. |
| MPL-2.0 | Explicit patent grant, file-level copyleft. | Changes to library files must be shared. May deter some adopters. |
| ISC | None explicit. | Functionally MIT-like. |

Suggestion: use MIT if maximum adoption is the goal, and Apache-2.0 if you expect corporate contributors or want an explicit patent grant. For a themes library, a separate licence for any bundled fonts, images or film-derived assets is worth considering (inference).
