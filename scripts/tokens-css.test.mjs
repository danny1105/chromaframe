import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { generate, validate } from './lib/tokens-css.mjs';
import { fixtureContract as contract } from './fixtures/tokens/fixture-contract.mjs';
import { fixturePair, fixtureSolo } from './fixtures/tokens/fixture-themes.mjs';

const dir = join(dirname(fileURLToPath(import.meta.url)), 'fixtures/tokens');
const names = contract.tokens.map((t) => t.name);
const clone = (t) => structuredClone(t);
const css = (themes) => Object.fromEntries(generate(contract, themes).map((o) => [o.file, o.css]));
const bad = (mutate, pattern, base = fixturePair) => {
  const t = clone(base);
  mutate(t);
  assert.throws(() => validate(contract, [t]), pattern);
};
// Regenerate a golden file by writing generate(...)'s output for the fixture theme to scripts/fixtures/tokens/golden/.

test('golden snapshot: generated CSS for the fixture themes', () => {
  const out = css([fixtureSolo, fixturePair]);
  for (const file of ['fixture-pair.css', 'fixture-solo.css']) assert.equal(out[file], readFileSync(join(dir, 'golden', file), 'utf8'), file);
});

test('deterministic: independent of theme, primitive and token key order; no CR; one trailing newline', () => {
  const shuffled = clone(fixturePair);
  shuffled.primitives = Object.fromEntries(Object.entries(shuffled.primitives).reverse());
  for (const m of ['light', 'dark']) shuffled.semantic[m] = Object.fromEntries(Object.entries(shuffled.semantic[m]).reverse());
  assert.deepEqual(generate(contract, [shuffled, fixtureSolo]), generate(contract, [fixtureSolo, fixturePair]));
  assert.deepEqual(generate(contract, [fixturePair]), generate(contract, [fixturePair]));
  const text = css([fixturePair])['fixture-pair.css'];
  assert.ok(!text.includes('\r') && text.endsWith('}\n') && !text.endsWith('\n\n'));
});

test('every mode and system block declares the complete contract (no inherited theme values)', () => {
  for (const text of Object.values(css([fixturePair, fixtureSolo]))) {
    const blocks = [...text.matchAll(/(\[data-cin-theme="[^"]+"\]\[data-cin-mode="[a-z]+"\]) \{\n((?:\s+[a-z-]+: [^\n]+\n)+)/g)];
    assert.ok(blocks.length >= 1);
    for (const [, selector, body] of blocks) {
      const declared = [...body.matchAll(/--cin-([a-z-]+):/g)].map((m) => m[1]);
      assert.deepEqual(declared.sort(), [...names].sort(), selector);
    }
  }
});

test('system mode: default-mode tokens, then prefers-color-scheme for the other mode; none for one-mode themes', () => {
  const light = css([fixturePair])['fixture-pair.css'];
  assert.match(light, /data-cin-mode="system"\] \{\n {4}color-scheme: light;\n {4}--cin-color-surface-page: var\(--cin-palette-paper\)/);
  assert.match(light, /@media \(prefers-color-scheme: dark\) \{\n {4}\[data-cin-theme="fixture-pair"\]\[data-cin-mode="system"\] \{\n {6}color-scheme: dark;\n {6}--cin-color-surface-page: var\(--cin-palette-night\)/);
  const darkDefault = { ...clone(fixturePair), defaultMode: 'dark' };
  const dark = css([darkDefault])['fixture-pair.css'];
  assert.match(dark, /data-cin-mode="system"\] \{\n {4}color-scheme: dark;/);
  assert.match(dark, /@media \(prefers-color-scheme: light\)/);
  const solo = css([fixtureSolo])['fixture-solo.css'];
  assert.ok(!solo.includes('data-cin-mode="system"') && !solo.includes('@media') && !solo.includes('data-cin-mode="light"'));
});

test('no themes: nothing is generated (no placeholder output)', () => assert.deepEqual(generate(contract, []), []));

test('completeness: missing, extra and undeclared-mode semantic values fail', () => {
  bad((t) => delete t.semantic.dark['color-focus-ring'], /mode "dark" is missing token "color-focus-ring"/);
  bad((t) => (t.semantic.light.extra = 'x'), /mode "light" has unknown token "extra"/);
  bad((t) => delete t.semantic.dark, /mode "dark" has no semantic block/);
  bad((t) => (t.semantic.light = t.semantic.dark), /undeclared mode "light"/, fixtureSolo);
});

test('references resolve only against the same theme\'s primitives', () => {
  bad((t) => (t.semantic.light['color-text-primary'] = { ref: 'missing' }), /must be \{ref\}/);
  bad((t) => (t.semantic.dark['color-surface-page'] = { ref: 'coal' }), /must be \{ref\}/); // coal exists only in fixture-solo
  bad((t) => (t.semantic.light['color-text-primary'] = 'red'), /must be \{ref\}/);
  bad((t) => (t.semantic.light['radius-control'] = { ref: 'paper' }), /non-empty string/);
});

test('OKLCH values: finite numbers and valid ranges; authored values are emitted unchanged', () => {
  for (const [patch, pattern] of [[{ l: NaN }, /finite/], [{ c: Infinity }, /finite/], [{ h: '10' }, /finite/], [{ l: 1.01 }, /lightness/], [{ l: -0.1 }, /lightness/],
    [{ c: -0.01 }, /chroma/], [{ h: 361 }, /hue/], [{ alpha: 1.5 }, /alpha/], [{ alpha: NaN }, /alpha/], [{ x: 1 }, /unknown keys/]]) {
    bad((t) => (t.primitives.paper = { ...t.primitives.paper, ...patch }), pattern);
  }
  const t = clone(fixturePair);
  t.primitives.paper = { l: 0.123456789, c: 0, h: 360, alpha: 0 };
  assert.match(css([t])['fixture-pair.css'], /--cin-palette-paper: oklch\(0\.123456789 0 360 \/ 0\);/);
});

test('gamut: out-of-gamut primitives (used or unused) fail with theme id and primitive name; alpha is independent', () => {
  bad((t) => (t.primitives.unusedloud = { l: 0.7, c: 0.4, h: 150 }), /fixture-pair: primitive "unusedloud" is outside the sRGB gamut/);
  bad((t) => (t.primitives.paper = { l: 0.7, c: 0.4, h: 150, alpha: 0 }), /primitive "paper" is outside the sRGB gamut/);
  const t = clone(fixturePair);
  t.primitives.accent = { l: 0.627955360615, c: 0.257683307736, h: 29.233885192343, alpha: 0 };
  assert.match(css([t])['fixture-pair.css'], /--cin-palette-accent: oklch\(0\.627955360615 0\.257683307736 29\.233885192343 \/ 0\);/);
});

test('identifiers and modes: invalid ids, duplicates, unsupported or empty mode sets', () => {
  bad((t) => (t.id = 'Fixture_Pair'), /invalid theme id/);
  bad((t) => (t.modes = []), /modes must be/);
  bad((t) => (t.modes = ['light', 'light']), /modes must be/);
  bad((t) => (t.modes = ['light', 'sepia']), /modes must be/);
  bad((t) => (t.defaultMode = 'sepia'), /defaultMode/);
  bad((t) => (t.primitives['Bad Name'] = { l: 0, c: 0, h: 0 }), /invalid name/);
  bad((t) => (t.semantic.sepia = {}), /undeclared mode "sepia"/);
  assert.throws(() => validate(contract, [fixturePair, fixturePair]), /duplicate theme id/);
  assert.throws(() => validate({ tokens: [{ name: 'a', kind: 'color' }, { name: 'a', kind: 'color' }] }, []), /invalid or duplicated/);
  assert.throws(() => validate({ tokens: [{ name: 'a', kind: 'size' }] }, []), /invalid kind/);
  assert.throws(() => validate({ tokens: [] }, []), /no tokens/);
});

test('plain values reject characters that would break the generated CSS structure (not a sanitizer)', () => {
  for (const v of ['4px; color: red', '4px } x {', 'a /* c */', 'x\ny', '<b>', '', '  ']) bad((t) => (t.semantic.light['radius-control'] = v), /non-empty string/);
});

test('all problems are reported together', () => {
  const t = clone(fixturePair);
  delete t.semantic.light['color-focus-ring'];
  t.primitives.paper.l = 5;
  assert.throws(() => validate(contract, [t]), (e) => /missing token/.test(e.message) && /lightness/.test(e.message));
});
