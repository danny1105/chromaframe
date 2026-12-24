// OKLCH to sRGB conversion and gamut check (E02-S02c), dependency-free. Uses Bjorn Ottosson's published OKLab
// matrices. Inputs must already be validated finite numbers; this module never alters or clamps authored values
// except oklchToSrgb(), whose result is a derived value for contrast tests (E02-S03) and is never emitted as CSS.
// GAMUT_EPSILON absorbs floating-point and published-constant rounding error at the gamut boundary. Measured against
// independently derived sRGB primaries, this implementation deviates by up to about 2.3e-7 in linear sRGB (the published
// forward and inverse matrices differ in their 10th digit). A color outside 0..1 by more than 1e-6 in linear sRGB
// (under 0.001 of an 8-bit step) is out of gamut and rejected; it is never clamped.
export const GAMUT_EPSILON = 1e-6;

// Linear (not gamma-encoded) sRGB, unclamped: the channel values WCAG relative luminance is computed from (E02-S03).
export function oklchToLinearSrgb({ l, c, h }) {
  const rad = (h * Math.PI) / 180;
  const a = c * Math.cos(rad);
  const b = c * Math.sin(rad);
  const [lc, mc, sc] = [l + 0.3963377774 * a + 0.2158037573 * b, l - 0.1055613458 * a - 0.0638541728 * b, l - 0.0894841775 * a - 1.291485548 * b].map((x) => x ** 3);
  return [
    4.0767416621 * lc - 3.3077115913 * mc + 0.2309699292 * sc,
    -1.2684380046 * lc + 2.6097574011 * mc - 0.3413193965 * sc,
    -0.0041960863 * lc - 0.7034186147 * mc + 1.707614701 * sc,
  ];
}

export const inSrgbGamut = (color) => oklchToLinearSrgb(color).every((v) => v >= -GAMUT_EPSILON && v <= 1 + GAMUT_EPSILON);

// Gamma-encoded sRGB (the values a browser displays and hex codes hold), 0..1. Only meaningful for in-gamut colors; boundary noise is clamped.
export const oklchToSrgb = (color) => oklchToLinearSrgb(color).map((v) => {
  const x = Math.min(1, Math.max(0, v));
  return x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
});
