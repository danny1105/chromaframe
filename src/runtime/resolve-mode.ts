import type { Mode, ThemeManifest } from './manifest.js';

/**
 * ADR 0003 section 5 as code. Pure: no React, no DOM, no storage. Inputs are `unknown` because they may come from
 * JavaScript callers or a cookie; anything that is not exactly `light`, `dark` or `system` is invalid.
 */

/** The effective mode a single candidate yields for a theme, or undefined if the candidate is invalid or unsupported. */
export function candidateMode(manifest: ThemeManifest, candidate: unknown): Mode | undefined {
  if (candidate === 'system') {
    // Two modes: CSS resolves system through prefers-color-scheme. One mode: that mode.
    return manifest.modes.includes('light') && manifest.modes.includes('dark') ? 'system' : manifest.defaultMode;
  }
  if (candidate === 'light' || candidate === 'dark') {
    return manifest.modes.includes(candidate) ? candidate : undefined;
  }
  return undefined;
}

/** The mode written to `data-cin-mode`: `mode`, then `preferredMode`, then the theme's `defaultMode`. */
export function resolveMode(
  manifest: ThemeManifest,
  inputs: { readonly mode?: unknown; readonly preferredMode?: unknown },
): Mode {
  return candidateMode(manifest, inputs.mode) ?? candidateMode(manifest, inputs.preferredMode) ?? manifest.defaultMode;
}
