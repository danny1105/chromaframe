// Token CSS generator core (E02-S02a; contract in docs/adr/0003-design-token-architecture.md). Pure and dependency-free.
// validate() checks theme definitions against a token contract; generate() returns one CSS file per theme.
// Themes are trusted, repository-authored build inputs. The value checks below only guard the structure of the
// generated CSS against accidents (stray braces, semicolons, comments); they are not CSS sanitization.
// Output per theme, in `@layer cin.tokens`: a theme block with `--cin-palette-*` primitives; one block per mode that
// declares the COMPLETE semantic contract (so a nested scope never inherits a theme value from its parent); and, for
// two-mode themes, a `system` block with the defaultMode tokens plus a prefers-color-scheme block for the other mode.
// Out-of-gamut primitives are build errors, never silently clamped. Authored numbers are emitted exactly as written. Output depends only on the inputs' content, never on their order.
import { inSrgbGamut } from './oklch.mjs';

const NAME = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;
const MODES = ['light', 'dark'];
const STRUCTURAL = /[;{}<>\\\r\n]|\/\*|\*\//;
const num = (v) => typeof v === 'number' && Number.isFinite(v);
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

function oklchProblem(v) {
  if (!isObject(v)) return 'is not an OKLCH object';
  const extra = Object.keys(v).filter((k) => !['l', 'c', 'h', 'alpha'].includes(k));
  if (extra.length) return `has unknown keys ${extra.join(', ')}`;
  if (![v.l, v.c, v.h].every(num)) return 'needs finite numbers l, c and h';
  if (v.l < 0 || v.l > 1) return `lightness ${v.l} is outside 0..1`;
  if (v.c < 0) return `chroma ${v.c} is negative`;
  if (v.h < 0 || v.h > 360) return `hue ${v.h} is outside 0..360`;
  if (v.alpha !== undefined && (!num(v.alpha) || v.alpha < 0 || v.alpha > 1)) return `alpha ${v.alpha} is not a number in 0..1`;
  // Alpha plays no part here. Out-of-gamut colors are rejected, never clamped (see oklch.mjs for the tolerance).
  if (!inSrgbGamut(v)) return 'is outside the sRGB gamut; reduce its chroma';
  return null;
}

function themeProblems(tokens, t) {
  const p = [];
  const at = (msg) => p.push(`${t?.id}: ${msg}`);
  if (!isObject(t)) return ['a theme definition is not an object'];
  if (typeof t.id !== 'string' || !NAME.test(t.id)) at('invalid theme id');
  if (typeof t.label !== 'string' || t.label.trim() === '') at('missing label');
  const modes = Array.isArray(t.modes) ? t.modes : [];
  if (modes.length === 0 || modes.some((m) => !MODES.includes(m)) || new Set(modes).size !== modes.length) at(`modes must be a non-empty set drawn from ${MODES.join(', ')}`);
  if (!modes.includes(t.defaultMode)) at('defaultMode must be one of modes');
  const prim = isObject(t.primitives) ? t.primitives : (at('missing primitives'), {});
  for (const [name, v] of Object.entries(prim)) {
    const why = NAME.test(name) ? oklchProblem(v) : 'has an invalid name';
    if (why) at(`primitive "${name}" ${why}`);
  }
  const sem = isObject(t.semantic) ? t.semantic : (at('missing semantic'), {});
  for (const m of Object.keys(sem)) if (!modes.includes(m)) at(`semantic values for undeclared mode "${m}"`);
  for (const m of modes) {
    const block = sem[m];
    if (!isObject(block)) { at(`mode "${m}" has no semantic block`); continue; }
    const want = tokens.map((k) => k.name);
    for (const n of want) if (!(n in block)) at(`mode "${m}" is missing token "${n}"`);
    for (const n of Object.keys(block)) if (!want.includes(n)) at(`mode "${m}" has unknown token "${n}"`);
    for (const { name, kind } of tokens) {
      const v = block[name];
      if (v === undefined) continue;
      if (kind === 'color') {
        // References resolve only against THIS theme's primitives.
        if (!isObject(v) || Object.keys(v).join() !== 'ref' || !Object.hasOwn(prim, v.ref)) at(`mode "${m}" token "${name}" must be {ref} naming one of this theme's primitives`);
      } else if (typeof v !== 'string' || v.trim() === '' || STRUCTURAL.test(v)) at(`mode "${m}" token "${name}" must be a non-empty string without ; { } < > \\ or comments`);
    }
  }
  return p;
}

export function validate(contract, themes) {
  const tokens = Array.isArray(contract?.tokens) ? contract.tokens : [];
  const problems = [];
  if (tokens.length === 0) problems.push('the contract declares no tokens');
  const names = new Set();
  for (const { name, kind } of tokens) {
    if (typeof name !== 'string' || !NAME.test(name) || names.has(name)) problems.push(`contract token "${name}" is invalid or duplicated`);
    if (!['color', 'value'].includes(kind)) problems.push(`contract token "${name}" has invalid kind "${kind}"`);
    names.add(name);
  }
  const ids = new Set();
  for (const t of themes) {
    if (ids.has(t?.id)) problems.push(`duplicate theme id "${t.id}"`);
    ids.add(t?.id);
    problems.push(...themeProblems(tokens, t));
  }
  if (problems.length) throw new Error(`invalid token definitions:\n- ${problems.join('\n- ')}`);
}

const rule = (selector, decls, depth) => {
  const pad = '  '.repeat(depth);
  return [`${pad}${selector} {`, ...decls.map((d) => `${pad}  ${d}`), `${pad}}`].join('\n');
};
const oklch = ({ l, c, h, alpha }) => `oklch(${l} ${c} ${h}${alpha === undefined ? '' : ` / ${alpha}`})`;

function themeCss(tokens, t) {
  const modes = MODES.filter((m) => t.modes.includes(m));
  const sel = (mode) => `[data-cin-theme="${t.id}"]${mode ? `[data-cin-mode="${mode}"]` : ''}`;
  const decls = (m) => tokens.map(({ name, kind }) => {
    const v = t.semantic[m][name];
    return `--cin-${name}: ${kind === 'color' ? `var(--cin-palette-${v.ref})` : v};`;
  });
  const parts = [];
  const names = Object.keys(t.primitives).sort();
  if (names.length) parts.push(rule(sel(), names.map((n) => `--cin-palette-${n}: ${oklch(t.primitives[n])};`), 1));
  for (const m of modes) parts.push(rule(sel(m), [`color-scheme: ${m};`, ...decls(m)], 1));
  if (modes.length === 2) {
    const other = modes.find((m) => m !== t.defaultMode);
    parts.push(rule(sel('system'), [`color-scheme: ${t.defaultMode};`, ...decls(t.defaultMode)], 1));
    parts.push(`  @media (prefers-color-scheme: ${other}) {\n${rule(sel('system'), [`color-scheme: ${other};`, ...decls(other)], 2)}\n  }`);
  }
  return `@layer cin.tokens {\n${parts.join('\n')}\n}\n`;
}

export function generate(contract, themes) {
  validate(contract, themes);
  return [...themes].sort((a, b) => (a.id < b.id ? -1 : 1)).map((t) => ({ file: `${t.id}.css`, css: themeCss(contract.tokens, t) }));
}
