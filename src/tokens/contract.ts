// Semantic token contract (ADR 0003, layer 2: no React). First-slice inventory for Button, Typography, Input,
// Dialog, Select and Tooltip. Names are roles, never colors. Every theme must declare every token below for every
// mode it supports; the generator (scripts/lib/tokens-css.mjs) rejects a theme that does not. Add a token only when
// a component needs it, together with a value in every theme.
export type TokenKind = 'color' | 'value';
export interface TokenSpec {
  readonly name: string;
  readonly kind: TokenKind;
}

export const tokens = [
  { name: 'color-surface-page', kind: 'color' },
  { name: 'color-surface-raised', kind: 'color' },
  { name: 'color-surface-overlay', kind: 'color' },
  { name: 'color-surface-field', kind: 'color' },
  { name: 'color-surface-inverse', kind: 'color' },
  { name: 'color-surface-disabled', kind: 'color' },
  { name: 'color-text-primary', kind: 'color' },
  { name: 'color-text-secondary', kind: 'color' },
  { name: 'color-text-disabled', kind: 'color' },
  { name: 'color-text-inverse', kind: 'color' },
  { name: 'color-text-on-action', kind: 'color' },
  { name: 'color-border-default', kind: 'color' },
  { name: 'color-border-strong', kind: 'color' },
  { name: 'color-action-primary-bg', kind: 'color' },
  { name: 'color-action-primary-bg-hover', kind: 'color' },
  { name: 'color-action-primary-bg-active', kind: 'color' },
  { name: 'color-action-neutral-bg', kind: 'color' },
  { name: 'color-action-neutral-bg-hover', kind: 'color' },
  { name: 'color-action-neutral-bg-active', kind: 'color' },
  { name: 'color-status-danger-text', kind: 'color' },
  { name: 'color-status-danger-border', kind: 'color' },
  { name: 'color-focus-ring', kind: 'color' },
  { name: 'color-overlay-scrim', kind: 'color' },
  { name: 'color-item-hover-bg', kind: 'color' },
  { name: 'color-item-selected-bg', kind: 'color' },
  { name: 'radius-control', kind: 'value' },
  { name: 'radius-container', kind: 'value' },
  { name: 'shadow-overlay', kind: 'value' },
  { name: 'font-family-body', kind: 'value' },
  { name: 'font-family-heading', kind: 'value' },
  { name: 'focus-ring-width', kind: 'value' },
] as const satisfies readonly TokenSpec[];

type Spec = (typeof tokens)[number];
export type TokenName = Spec['name'];
export type ColorTokenName = Extract<Spec, { kind: 'color' }>['name'];
export type ValueTokenName = Extract<Spec, { kind: 'value' }>['name'];

export type Mode = 'light' | 'dark';
export interface Oklch {
  readonly l: number;
  readonly c: number;
  readonly h: number;
  readonly alpha?: number;
}
// A color token references one of the same theme's primitives; a value token is a CSS value string.
export type SemanticValues<P extends string = string> = {
  readonly [K in ColorTokenName]: { readonly ref: P };
} & { readonly [K in ValueTokenName]: string };

export interface ThemeDefinition<P extends string = string> {
  readonly id: string;
  readonly label: string;
  readonly modes: readonly Mode[];
  readonly defaultMode: Mode;
  readonly primitives: Readonly<Record<P, Oklch>>;
  readonly semantic: Readonly<Partial<Record<Mode, SemanticValues<P>>>>;
}

export const defineTheme = <const P extends string>(theme: ThemeDefinition<P>): ThemeDefinition<P> => theme;
export const contract: { readonly tokens: readonly TokenSpec[] } = { tokens };
