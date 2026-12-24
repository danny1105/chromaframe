import { test } from 'node:test';
import assert from 'node:assert/strict';
import { composite, contrastProblems, contrastRatio, formatRatio, luminance, validatePairs } from './lib/contrast.mjs';
import { oklchToSrgb } from './lib/oklch.mjs';
import { fixtureContract as contract, fixturePairs } from './fixtures/tokens/fixture-contract.mjs';
import { fixturePair, fixtureSolo } from './fixtures/tokens/fixture-themes.mjs';

// A neutral gray from an 8-bit sRGB value, built with the WCAG 2.2 linearization (an independent path from the code under test).
const gray = (byte) => {
  const v = byte / 255;
  return { l: Math.cbrt(v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), c: 0, h: 0 };
};
const ratioOf = (a, b) => contrastRatio(luminance(oklchToSrgb(a)), luminance(oklchToSrgb(b)));
const white = { l: 1, c: 0, h: 0 };
const black = { l: 0, c: 0, h: 0 };
const near = (actual, expected, tol) => assert.ok(Math.abs(actual - expected) <= tol, `${actual} vs ${expected}`);

// A one-mode theme whose two primitives are the pair's foreground and background.
const themeOf = (id, fg, bg, mode = 'light') => ({
  id, label: id, modes: [mode], defaultMode: mode, primitives: { f: fg, b: bg },
  semantic: { [mode]: { 'color-text-primary': { ref: 'f' }, 'color-surface-page': { ref: 'b' }, 'color-action-primary-bg': { ref: 'f' }, 'color-focus-ring': { ref: 'f' }, 'radius-control': '0', 'font-family-body': 'x' } },
});
const textPair = [{ fg: 'color-text-primary', bg: 'color-surface-page', min: 4.5, basis: 'contract' }];

test('reference ratios: black and white 21:1, identical colors 1:1, published gray boundary values', () => {
  near(ratioOf(black, white), 21, 1e-9);
  assert.equal(ratioOf(white, white), 1);
  assert.equal(ratioOf({ l: 0.5, c: 0.1, h: 40 }, { l: 0.5, c: 0.1, h: 40 }), 1);
  near(ratioOf(gray(0x76), white), 4.54, 0.005); // #767676 on white: the lightest gray that passes AA for text (published as 4.54:1)
  near(ratioOf(gray(0x77), white), 4.48, 0.005); // #777777 on white fails (published as 4.48:1, rounded; the truncated display is 4.47)
});

test('opaque contrast is symmetric', () => {
  const a = { l: 0.4, c: 0.12, h: 250 };
  const b = { l: 0.9, c: 0.03, h: 90 };
  assert.equal(ratioOf(a, b), ratioOf(b, a));
});

test('thresholds use unrounded ratios; display values are truncated, never rounded up', () => {
  assert.equal(formatRatio(4.499999), '4.49');
  assert.equal(formatRatio(4.5), '4.50');
  assert.equal(formatRatio(4.54321), '4.54');
  assert.deepEqual(contrastProblems(textPair, [themeOf('t-pass', gray(0x76), white, 'light')]), []);
  const failing = contrastProblems(textPair, [themeOf('t-fail', gray(0x77), white, 'light')]);
  assert.equal(failing.length, 1);
  assert.match(failing[0], /^t-fail \[light\]: color-text-primary on color-surface-page is 4\.47:1; requires at least 4\.5:1$/);
});

test('a ratio of 4.499 fails 4.5 and displays as 4.49; 4.5001 passes', () => {
  // A neutral gray has luminance equal to its linear value, so choose it to hit a target ratio on white exactly.
  const grayFor = (target) => ({ l: Math.cbrt((luminance(oklchToSrgb(white)) + 0.05) / target - 0.05), c: 0, h: 0 });
  const below = grayFor(4.499);
  near(ratioOf(below, white), 4.499, 1e-9);
  assert.match(contrastProblems(textPair, [themeOf('t-499', below, white)])[0], /is 4\.49:1; requires at least 4\.5:1$/);
  assert.deepEqual(contrastProblems(textPair, [themeOf('t-5001', grayFor(4.5001), white)]), []);
});

test('translucent foregrounds composite over the opaque background in gamma-encoded sRGB', () => {
  near(contrastRatio(luminance(composite([1, 1, 1], 0.5, [0, 0, 0])), 0), 5.2808, 1e-4); // 50% white over black is sRGB 0.5, linear 0.21404
  assert.equal(contrastRatio(luminance(composite([1, 1, 1], 0, [0, 0, 0])), 0), 1);
  assert.deepEqual(composite([0.2, 0.4, 0.6], 1, [1, 1, 1]), [0.2, 0.4, 0.6]);
  // end to end: a 50% white foreground over black passes 4.5, a 20% one does not
  assert.deepEqual(contrastProblems(textPair, [themeOf('a-half', { ...white, alpha: 0.5 }, black)]), []);
  assert.match(contrastProblems(textPair, [themeOf('a-fifth', { ...white, alpha: 0.2 }, black)])[0], /a-fifth \[light\].*requires at least 4\.5:1/);
});

test('a translucent background is rejected because its backdrop is unspecified', () => {
  const [problem] = contrastProblems(textPair, [themeOf('t-bg', black, { ...white, alpha: 0.9 })]);
  assert.match(problem, /^t-bg \[light\]: color-surface-page is translucent \(alpha 0\.9\)/);
});

test('every theme, mode and pair failure is reported together, with theme, mode, tokens, ratio and minimum', () => {
  const two = { ...themeOf('two-mode', gray(0x80), white, 'light'), modes: ['light', 'dark'], defaultMode: 'light' };
  two.semantic.dark = structuredClone(two.semantic.light);
  const problems = contrastProblems([...textPair, { fg: 'color-focus-ring', bg: 'color-surface-page', min: 3, basis: 'component' }], [two, themeOf('second', gray(0x80), white)]);
  assert.equal(problems.length, 3); // two-mode light and dark, plus second light; the 3:1 pair passes at 3.95:1
  assert.ok(problems.every((p) => /^[a-z-]+ \[(light|dark)\]: color-text-primary on color-surface-page is \d\.\d\d:1; requires at least 4\.5:1$/.test(p)));
  assert.deepEqual(problems.map((p) => p.split(':')[0]), ['two-mode [light]', 'two-mode [dark]', 'second [light]']);
});

test('the fixture themes satisfy the fixture pairs; no themes means no problems', () => {
  validatePairs(contract, fixturePairs);
  assert.deepEqual(contrastProblems(fixturePairs, [fixturePair, fixtureSolo]), []);
  assert.deepEqual(contrastProblems(fixturePairs, []), []);
});

test('missing or invalid pair references fail with every problem listed', () => {
  const ok = fixturePairs[0];
  for (const [pair, pattern] of [
    [{ ...ok, fg: 'color-nope' }, /both tokens must be color tokens/],
    [{ ...ok, bg: 'radius-control' }, /both tokens must be color tokens/],
    [{ ...ok, min: 0.5 }, /invalid minimum ratio/],
    [{ ...ok, min: NaN }, /invalid minimum ratio/],
    [{ ...ok, basis: 'maybe' }, /invalid basis/],
  ]) assert.throws(() => validatePairs(contract, [pair]), pattern);
  assert.throws(() => validatePairs(contract, [ok, ok]), /duplicate pair/);
  assert.throws(() => validatePairs(contract, [{ ...ok, fg: 'x' }, { ...ok, min: 0 }]), (e) => /color tokens/.test(e.message) && /minimum/.test(e.message));
});
