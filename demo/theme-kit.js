// TEMPORARY DEVELOPMENT THEME KIT. Not a production theme, not cinematic, not packaged (package.json "files" is ["dist"]).
// It exists so the demo can exercise the real token contract, gamut check and contrast pairs before E03 delivers themes.
const c = (l, ch, h, alpha) => ({ l, c: ch, h, ...(alpha === undefined ? {} : { alpha }) });

// Semantic color token -> primitive name (the primitive is prefixed with its mode).
const COLORS = {
  'color-surface-page': 'page', 'color-surface-raised': 'raised', 'color-surface-overlay': 'raised', 'color-surface-field': 'raised',
  'color-surface-inverse': 'inverse', 'color-surface-disabled': 'tint',
  'color-text-primary': 'ink', 'color-text-secondary': 'mid', 'color-text-disabled': 'faint', 'color-text-inverse': 'on-inverse', 'color-text-on-action': 'on-action',
  'color-border-default': 'edge', 'color-border-strong': 'edge',
  'color-action-primary-bg': 'deep', 'color-action-primary-bg-hover': 'deep-hover', 'color-action-primary-bg-active': 'deep-active',
  'color-action-neutral-bg': 'tint', 'color-action-neutral-bg-hover': 'tint-hover', 'color-action-neutral-bg-active': 'tint-active',
  'color-status-danger-text': 'red', 'color-status-danger-border': 'red', 'color-focus-ring': 'ink', 'color-overlay-scrim': 'scrim',
  'color-item-hover-bg': 'tint-hover', 'color-item-selected-bg': 'tint',
};
const VALUES = { 'radius-control': '6px', 'radius-container': '10px', 'shadow-overlay': '0 8px 24px rgb(0 0 0 / 0.25)', 'font-family-body': 'system-ui, sans-serif', 'font-family-heading': 'system-ui, sans-serif', 'focus-ring-width': '2px' };

const palette = (h) => ({
  light: { page: c(0.985, 0.006, h), raised: c(1, 0, h), tint: c(0.93, 0.015, h), 'tint-hover': c(0.9, 0.02, h), 'tint-active': c(0.86, 0.025, h), ink: c(0.22, 0.02, h), mid: c(0.42, 0.02, h), faint: c(0.7, 0.01, h), edge: c(0.52, 0.02, h), inverse: c(0.22, 0.02, h), 'on-inverse': c(0.985, 0.006, h), 'on-action': c(0.985, 0.006, h), deep: c(0.42, 0.07, h), 'deep-hover': c(0.36, 0.07, h), 'deep-active': c(0.3, 0.06, h), red: c(0.5, 0.16, 25), scrim: c(0.2, 0, 0, 0.5) },
  dark: { page: c(0.2, 0.01, h), raised: c(0.25, 0.012, h), tint: c(0.3, 0.015, h), 'tint-hover': c(0.34, 0.018, h), 'tint-active': c(0.38, 0.02, h), ink: c(0.96, 0.006, h), mid: c(0.82, 0.01, h), faint: c(0.5, 0.01, h), edge: c(0.68, 0.02, h), inverse: c(0.93, 0.01, h), 'on-inverse': c(0.2, 0.01, h), 'on-action': c(0.2, 0.01, h), deep: c(0.72, 0.11, h), 'deep-hover': c(0.78, 0.11, h), 'deep-active': c(0.84, 0.06, h), red: c(0.78, 0.09, 25), scrim: c(0.1, 0, 0, 0.6) },
});

export function makeTheme({ id, label, hue, modes, defaultMode }) {
  const colors = palette(hue);
  const primitives = {};
  const semantic = {};
  for (const mode of modes) {
    for (const [name, color] of Object.entries(colors[mode])) primitives[`${mode}-${name}`] = color;
    semantic[mode] = { ...VALUES, ...Object.fromEntries(Object.entries(COLORS).map(([token, name]) => [token, { ref: `${mode}-${name}` }])) };
  }
  return { id, label: `Temporary development theme: ${label}`, modes, defaultMode, primitives, semantic };
}
