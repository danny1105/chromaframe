// Required contrast pairs for the semantic token contract (E02-S03). Every theme must satisfy every pair in every mode
// it declares; scripts/build-tokens.mjs fails the build otherwise. Ratios are numeric checks against WCAG 2.2 SC 1.4.3
// (text, 4.5:1) and SC 1.4.11 (user interface components and focus indicators, 3:1 against adjacent colors). Passing
// them does not establish WCAG conformance. Not covered, by design: disabled text and controls (inactive components
// have no requirement under either criterion), the decorative scrim, large text, and forced-colors or increased-contrast
// overrides (E02-S05). Also not enforced: the focus ring against action backgrounds. One ring color cannot reach 3:1 against both
// a light page and a dark filled action, so this holds only if the ring is offset from the action (adjacent to the surface).
// If a component places the ring flush against an action, the contract needs a dedicated token (E05).
// basis 'contract': needed whenever the two tokens can meet. 'component': needed because a first-slice component
// renders the pair (Select items, Button states, Input borders). Each pair is rendered.
import type { ColorTokenName } from './contract.js';

export interface ContrastPair {
  readonly fg: ColorTokenName;
  readonly bg: ColorTokenName;
  readonly min: 3 | 4.5;
  readonly basis: 'contract' | 'component';
}

const cross = (fgs: readonly ColorTokenName[], bgs: readonly ColorTokenName[], min: 3 | 4.5, basis: ContrastPair['basis']): ContrastPair[] =>
  fgs.flatMap((fg) => bgs.map((bg) => ({ fg, bg, min, basis })));

const surfaces = ['color-surface-page', 'color-surface-raised', 'color-surface-overlay', 'color-surface-field'] as const;
const items = ['color-item-hover-bg', 'color-item-selected-bg'] as const;
const neutral = ['color-action-neutral-bg', 'color-action-neutral-bg-hover', 'color-action-neutral-bg-active'] as const;
const primary = ['color-action-primary-bg', 'color-action-primary-bg-hover', 'color-action-primary-bg-active'] as const;

export const contrastPairs: readonly ContrastPair[] = [
  ...cross(['color-text-primary', 'color-text-secondary'], surfaces, 4.5, 'contract'),
  ...cross(['color-text-inverse'], ['color-surface-inverse'], 4.5, 'contract'),
  ...cross(['color-status-danger-text'], surfaces, 4.5, 'contract'),
  ...cross(['color-text-primary', 'color-text-secondary'], items, 4.5, 'component'),
  ...cross(['color-text-primary'], neutral, 4.5, 'component'),
  ...cross(['color-text-on-action'], primary, 4.5, 'component'),
  ...cross(['color-border-strong', 'color-focus-ring'], surfaces, 3, 'contract'),
  ...cross(['color-border-default', 'color-status-danger-border'], ['color-surface-field'], 3, 'component'),
  // The danger outline (Button) and the invalid border (Input) are drawn on the surface a component sits on, including a Dialog's overlay.
  ...cross(['color-status-danger-border'], ['color-surface-page', 'color-surface-raised', 'color-surface-overlay'], 3, 'component'),
];
