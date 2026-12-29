import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { contrastProblems } from './lib/contrast.mjs';
import { inSrgbGamut } from './lib/oklch.mjs';
import { generate, validate } from './lib/tokens-css.mjs';

// Meadowlight (E03-S04b), checked against the real contract and contrast pairs in both modes. Needs a build; see pitlane.test.mjs for
// how a missing build is skipped or, with CIN_REQUIRE_BUILD=1 (the `check` job), fails. The build itself also fails on these problems.
const root = new URL('../', import.meta.url);
const built = existsSync(new URL('dist/tokens/themes/meadowlight.js', root));
const required = process.env.CIN_REQUIRE_BUILD === '1';
const opts = { skip: built || required ? false : 'no production build in dist/ (set CIN_REQUIRE_BUILD=1 to require it)' };
const load = async (path) => import(new URL(path, root).href);
const block = (css, selector, inMedia) => {
  const from = inMedia ? css.indexOf('@media') : 0;
  const start = css.indexOf(`${selector} {`, from);
  assert.ok(start >= 0, `no rule for ${selector}`);
  const body = css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start));
  return Object.fromEntries([...body.matchAll(/(--cin-[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
};

test('a production build is present when the lane requires one', { skip: required ? false : 'not required in this lane' }, () => {
  assert.ok(built, 'CIN_REQUIRE_BUILD=1 but dist/tokens/themes/meadowlight.js is missing: run the build before the script tests');
});

test('Meadowlight declares the whole contract in both modes, in the gamut, and passes every contrast pair', opts, async () => {
  const { contract } = await load('dist/tokens/contract.js');
  const { contrastPairs } = await load('dist/tokens/contrast.js');
  const theme = (await load('dist/tokens/themes/meadowlight.js')).default;
  validate(contract, [theme]);
  assert.deepEqual(theme.modes, ['light', 'dark']);
  assert.ok(Object.values(theme.primitives).every(inSrgbGamut));
  assert.deepEqual(contrastProblems(contrastPairs, [theme]), []); // all pairs, light and dark
});

test('the manifest matches the theme definition and the generated CSS', opts, async () => {
  const { contract } = await load('dist/tokens/contract.js');
  const { meadowlight } = await load('dist/index.js');
  const theme = (await load('dist/tokens/themes/meadowlight.js')).default;
  assert.deepEqual(meadowlight, { id: theme.id, modes: theme.modes, defaultMode: theme.defaultMode });
  assert.equal(meadowlight.defaultMode, 'light');
  const [{ file, css }] = generate(contract, [theme]);
  assert.equal(file, 'meadowlight.css');
  assert.equal(readFileSync(new URL('dist/themes/meadowlight.css', root), 'utf8'), css); // the build emitted exactly this
});

test('system mode resolves in CSS: light by default, the dark values under prefers-color-scheme: dark', opts, async () => {
  const css = readFileSync(new URL('dist/themes/meadowlight.css', root), 'utf8');
  const sel = (mode) => `[data-cin-theme="meadowlight"][data-cin-mode="${mode}"]`;
  const light = block(css, sel('light'));
  const dark = block(css, sel('dark'));
  assert.ok(Object.keys(light).length > 25);
  assert.deepEqual(block(css, sel('system')), light);
  assert.deepEqual(block(css, sel('system'), true), dark);
  assert.notDeepEqual(light, dark);
});

test('the theme emits custom properties only: no component rules, no palette data in the main entry', opts, async () => {
  const css = readFileSync(new URL('dist/themes/meadowlight.css', root), 'utf8');
  const declarations = [...css.matchAll(/^\s+([\w-]+):/gm)].map((m) => m[1]);
  assert.ok(declarations.every((name) => name.startsWith('--cin-') || name === 'color-scheme'));
  assert.ok(!/\.cin-/.test(css));
  const entry = await load('dist/index.js');
  assert.ok('meadowlight' in entry);
  assert.deepEqual(Object.keys(entry).filter((k) => /palette|primitive|semantic|default/i.test(k)), []);
  assert.doesNotMatch(readFileSync(new URL('dist/index.js', root), 'utf8'), /tokens\/themes/);
});

test('the primary accent differs from Pitlane by at least 40 degrees of OKLCH hue in every mode (differentiation rule)', opts, async () => {
  const hue = (theme, mode) => theme.primitives[theme.semantic[mode]['color-action-primary-bg'].ref].h;
  const meadow = (await load('dist/tokens/themes/meadowlight.js')).default;
  const pit = (await load('dist/tokens/themes/pitlane.js')).default;
  for (const mode of meadow.modes) {
    const d = Math.abs(hue(meadow, mode) - hue(pit, 'dark'));
    assert.ok(Math.min(d, 360 - d) >= 40, `${mode}: ${d}`);
  }
});
