# Browser feature allowlist

A CSS or JS platform feature may be used only if it is listed here and Baseline Widely Available on the date of the change ([ADR 0001](adr/0001-repository-build-and-compatibility.md) section 3). Minimum engine versions are derived from this data at release time and are not yet computed. CI tests only the browser builds its runner ships, and no hosted-browser service is approved.

Source: the public webstatus.dev API, `https://api.webstatus.dev/v1/features/<id>`. Rows marked E02-S02 were read on 2026-12-24; the others come from the earlier verification (V1) and carry the dates recorded there.

| Feature | webstatus id | Widely available since | First use |
|---|---|---|---|
| `oklch()` | `oklab` | 2025-11-09 | E02-S02 (generated theme CSS) |
| `prefers-color-scheme` media feature | `prefers-color-scheme` | 2022-07-15 | E02-S02 |
| `color-scheme` property | `color-scheme` | 2024-08-03 | E02-S02 |
| Attribute selectors, `[attr="value"]` | `selectors` ("Selectors (core)"; see note) | 2018-01-29 | E02-S02 |
| `prefers-contrast` media feature | `prefers-contrast` | 2024-11-30 | E02-S05 |
| `forced-colors` media feature | `forced-colors` | 2025-03-12 | E02-S05 |
| `prefers-reduced-motion` media feature | `prefers-reduced-motion` | 2022-07-15 | E02-S05 |
| `:where()` | `where` | 2023-07-21 | first component story |
| Cascade layers | `cascade-layers` | recorded in V1: newly 2022-03-14 | E01-S11 (`styles/layers.css`) |
| `light-dark()` | `light-dark` | 2026-11-13 | not used (themes may support one mode) |
| `color-mix()` | `color-mix` | recorded in V1: newly 2023-05-09 | not yet used |
| `:has()` | `has` | 2026-06-19 | not yet used |
| Container queries | `container-queries` | recorded in V1: newly 2023-02-14 | not yet used |

**Note, attribute selectors.** webstatus.dev has no dedicated id for them (`attribute-selectors` returns 404). The closest entry is `selectors`, the core Selectors feature (widely available since 2018-01-29, JUDGMENT that attribute selectors fall within it). This is a recorded gap, not a verified per-feature result.

**Not allowed until checked:** `@property`, anchor positioning, view transitions, relative color syntax, `field-sizing`, the popover attribute, `@scope`, `text-wrap: balance`, subgrid, `:user-invalid`, `color-contrast()`.
