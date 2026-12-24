// TEST FIXTURES ONLY: invented values, not production palettes and not cinematic themes. Never shipped or discovered.
const shared = { 'radius-control': '4px', 'font-family-body': 'system-ui, sans-serif' };

export const fixturePair = {
  id: 'fixture-pair',
  label: 'Fixture pair (test data)',
  modes: ['light', 'dark'],
  defaultMode: 'light',
  primitives: {
    paper: { l: 0.98, c: 0.005, h: 90 }, ink: { l: 0.2, c: 0.01, h: 260 },
    night: { l: 0.18, c: 0.01, h: 260 }, bone: { l: 0.94, c: 0.005, h: 90 },
    accent: { l: 0.55, c: 0.15, h: 250 }, signal: { l: 0.65, c: 0.13, h: 60 },
  },
  semantic: {
    light: { 'color-surface-page': { ref: 'paper' }, 'color-text-primary': { ref: 'ink' }, 'color-action-primary-bg': { ref: 'accent' }, 'color-focus-ring': { ref: 'signal' }, ...shared },
    dark: { 'color-surface-page': { ref: 'night' }, 'color-text-primary': { ref: 'bone' }, 'color-action-primary-bg': { ref: 'accent' }, 'color-focus-ring': { ref: 'signal' }, ...shared },
  },
};

export const fixtureSolo = {
  id: 'fixture-solo',
  label: 'Fixture dark-only (test data)',
  modes: ['dark'],
  defaultMode: 'dark',
  primitives: { coal: { l: 0.15, c: 0.02, h: 30 }, chalk: { l: 0.95, c: 0.01, h: 30 }, glow: { l: 0.7, c: 0.12, h: 30, alpha: 0.5 } },
  semantic: {
    dark: { 'color-surface-page': { ref: 'coal' }, 'color-text-primary': { ref: 'chalk' }, 'color-action-primary-bg': { ref: 'glow' }, 'color-focus-ring': { ref: 'chalk' }, ...shared, 'radius-control': '0' },
  },
};
