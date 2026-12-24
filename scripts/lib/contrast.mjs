// Contrast contract checks (E02-S03). Pure and dependency-free. Numeric checks only: they do not establish WCAG conformance.
// Model (WCAG 2.2 relative luminance and contrast ratio, https://www.w3.org/TR/WCAG22/#dfn-relative-luminance):
//  - Each color resolves to full-precision gamma-encoded sRGB (oklch.mjs); nothing is quantized to 8 bits.
//  - A translucent foreground is composited over the pair's background per channel in gamma-encoded sRGB, then
//    linearized for luminance. WCAG 2.2 does not say how alpha is handled, so this model is a documented choice.
//  - A translucent background is rejected: its backdrop is unspecified. Stacked translucency is not modelled.
//  - Ratios are compared unrounded (4.499 fails 4.5). Display values are truncated, never rounded up.
// Not modelled: text anti-aliasing, wide-gamut displays, color-mix() (the contract allows only primitive references).
import { oklchToSrgb } from './oklch.mjs';

export const srgbToLinear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
export const luminance = ([r, g, b]) => 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b);
export const contrastRatio = (l1, l2) => (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
export const composite = (rgb, alpha, backdrop) => rgb.map((c, i) => alpha * c + (1 - alpha) * backdrop[i]);
export const formatRatio = (ratio) => (Math.floor(ratio * 100) / 100).toFixed(2);

export function validatePairs(contract, pairs) {
  const color = new Set(contract.tokens.filter((t) => t.kind === 'color').map((t) => t.name));
  const seen = new Set();
  const problems = [];
  for (const { fg, bg, min, basis } of pairs) {
    const label = `pair ${fg} on ${bg}`;
    if (!color.has(fg) || !color.has(bg)) problems.push(`${label}: both tokens must be color tokens of the contract`);
    if (!Number.isFinite(min) || min < 1) problems.push(`${label}: invalid minimum ratio ${min}`);
    if (!['contract', 'component'].includes(basis)) problems.push(`${label}: invalid basis ${basis}`);
    if (seen.has(label)) problems.push(`${label}: duplicate pair`);
    seen.add(label);
  }
  if (problems.length) throw new Error(`invalid contrast pairs:\n- ${problems.join('\n- ')}`);
}

// Assumes themes already passed validate() (complete contract, resolvable references). Returns every failure.
export function contrastProblems(pairs, themes) {
  const problems = [];
  for (const theme of themes) {
    for (const mode of theme.modes) {
      const color = (token) => {
        const p = theme.primitives[theme.semantic[mode][token].ref];
        return { rgb: oklchToSrgb(p), alpha: p.alpha ?? 1 };
      };
      for (const { fg, bg, min } of pairs) {
        const where = `${theme.id} [${mode}]`;
        const back = color(bg);
        if (back.alpha !== 1) { problems.push(`${where}: ${bg} is translucent (alpha ${back.alpha}) and cannot be a contrast background; its backdrop is unspecified`); continue; }
        const front = color(fg);
        const shown = front.alpha === 1 ? front.rgb : composite(front.rgb, front.alpha, back.rgb);
        const ratio = contrastRatio(luminance(shown), luminance(back.rgb));
        if (ratio < min) problems.push(`${where}: ${fg} on ${bg} is ${formatRatio(ratio)}:1; requires at least ${min}:1`);
      }
    }
  }
  return problems;
}
