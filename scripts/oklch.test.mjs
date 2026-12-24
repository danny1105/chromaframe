import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GAMUT_EPSILON, inSrgbGamut, oklchToLinearSrgb, oklchToSrgb } from './lib/oklch.mjs';

const close = (actual, expected, tol, label) => actual.forEach((v, i) => assert.ok(Math.abs(v - expected[i]) <= tol, `${label}[${i}]: ${v} vs ${expected[i]}`));
// Reference OKLCH values for the sRGB primaries and secondaries, derived independently by converting linear sRGB
// forward (Ottosson's forward matrices); this module implements the inverse direction.
const ref = {
  red: [{ l: 0.627955360615, c: 0.257683307736, h: 29.233885192343 }, [1, 0, 0]],
  green: [{ l: 0.866439611536, c: 0.294827240337, h: 142.49533888781 }, [0, 1, 0]],
  blue: [{ l: 0.452013718385, c: 0.313214371665, h: 264.052020638055 }, [0, 0, 1]],
  yellow: [{ l: 0.967982720327, c: 0.211005907726, h: 109.769232076521 }, [1, 1, 0]],
  cyan: [{ l: 0.905399230056, c: 0.154550011064, h: 194.768947931964 }, [0, 1, 1]],
};

test('known reference colors convert to the expected linear sRGB', () => {
  for (const [name, [color, linear]] of Object.entries(ref)) {
    close(oklchToLinearSrgb(color), linear, 5e-7, name); // measured worst case is 2.3e-7 (cyan)
    assert.ok(inSrgbGamut(color), `${name} is in gamut`);
  }
});

test('black, white and neutral grays; linear and gamma-encoded values differ', () => {
  close(oklchToLinearSrgb({ l: 0, c: 0, h: 0 }), [0, 0, 0], 1e-12, 'black');
  close(oklchToLinearSrgb({ l: 1, c: 0, h: 0 }), [1, 1, 1], 1e-9, 'white');
  close(oklchToSrgb({ l: 1, c: 0, h: 0 }), [1, 1, 1], 1e-9, 'white encoded');
  // sRGB 0.5 gray is linear 0.2140411404 (standard sRGB transfer function); OKLab lightness is its cube root.
  const mid = { l: Math.cbrt(0.2140411404), c: 0, h: 200 };
  const lin = oklchToLinearSrgb(mid);
  close(lin, [0.2140411404, 0.2140411404, 0.2140411404], 1e-9, 'gray linear');
  close(oklchToSrgb(mid), [0.5, 0.5, 0.5], 1e-8, 'gray encoded');
  close(lin, [lin[0], lin[0], lin[0]], 1e-12, 'neutral grays have equal channels at any hue');
});

test('out-of-gamut colors are rejected, in-gamut chromatic colors accepted', () => {
  for (const color of [{ l: 0.7, c: 0.4, h: 150 }, { l: 0.5, c: 0.3, h: 200 }, { l: 0.9, c: 0.25, h: 30 }]) assert.equal(inSrgbGamut(color), false, JSON.stringify(color));
  for (const color of [{ l: 0.55, c: 0.15, h: 250 }, { l: 0.65, c: 0.13, h: 60 }, { l: 0.3, c: 0.05, h: 330 }]) assert.equal(inSrgbGamut(color), true, JSON.stringify(color));
});

test('gamut boundary: rounding noise is tolerated, material excess is not', () => {
  const { l, c, h } = ref.red[0];
  assert.equal(inSrgbGamut({ l, c: c * (1 + 1e-9), h }), true, 'noise-level excess');
  assert.equal(inSrgbGamut({ l, c: c * (1 + 1e-4), h }), false, '0.01% more chroma');
  assert.equal(inSrgbGamut({ l, c: c * 1.01, h }), false, '1% more chroma');
  assert.ok(Math.min(...oklchToLinearSrgb({ l, c: c * (1 + 1e-4), h })) < -GAMUT_EPSILON, 'the rejected color exceeds the tolerance');
  assert.ok(GAMUT_EPSILON <= 1e-5, 'the tolerance stays tiny');
  assert.equal(inSrgbGamut({ l: 0.65, c: 0.17, h: 60 }), false, 'a color 0.02 below zero in the blue channel is out of gamut');
});

test('hue 0 and 360 are the same color; alpha does not affect conversion or gamut', () => {
  const base = { l: 0.6, c: 0.1, h: 0 };
  close(oklchToLinearSrgb({ ...base, h: 360 }), oklchToLinearSrgb(base), 1e-12, 'periodic');
  assert.deepEqual(oklchToLinearSrgb({ ...base, alpha: 0 }), oklchToLinearSrgb(base));
  assert.equal(inSrgbGamut({ l: 0.7, c: 0.4, h: 150, alpha: 0 }), false);
  assert.equal(inSrgbGamut({ ...base, alpha: 0 }), true);
});

test('the input object is not modified', () => {
  const color = Object.freeze({ l: 0.5, c: 0.1, h: 120, alpha: 0.5 });
  oklchToSrgb(color);
  assert.deepEqual(color, { l: 0.5, c: 0.1, h: 120, alpha: 0.5 });
});
