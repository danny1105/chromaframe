import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { contrastProblems } from './lib/contrast.mjs';
import { inSrgbGamut } from './lib/oklch.mjs';
import { generate, validate } from './lib/tokens-css.mjs';

// Pitlane (E03-S03b), checked against the real contract and contrast pairs. Needs a build. The install-free Node 22 lane has
// none and reports these as skipped on purpose. The `check` job builds first and sets CIN_REQUIRE_BUILD=1, so there a missing
// build FAILS instead of skipping. The build itself also fails on any of these problems.
const root = new URL('../', import.meta.url);
const built = existsSync(new URL('dist/tokens/themes/pitlane.js', root));
const required = process.env.CIN_REQUIRE_BUILD === '1';
const opts = { skip: built || required ? false : 'no production build in dist/ (set CIN_REQUIRE_BUILD=1 to require it)' };
const load = async (path) => import(new URL(path, root).href); // a file: URL is already encoded; do not re-encode its pathname

test('a production build is present when the lane requires one', { skip: required ? false : 'not required in this lane' }, () => {
  assert.ok(built, 'CIN_REQUIRE_BUILD=1 but dist/tokens/themes/pitlane.js is missing: run the build before the script tests');
});

test('Pitlane declares the whole contract, in the gamut, and passes every contrast pair', opts, async () => {
  const { contract } = await load('dist/tokens/contract.js');
  const { contrastPairs } = await load('dist/tokens/contrast.js');
  const theme = (await load('dist/tokens/themes/pitlane.js')).default;
  validate(contract, [theme]); // complete contract for every mode, resolvable references
  assert.ok(Object.values(theme.primitives).every(inSrgbGamut));
  assert.deepEqual(contrastProblems(contrastPairs, [theme]), []);
});

test('the manifest matches the theme definition and the generated CSS', opts, async () => {
  const { contract } = await load('dist/tokens/contract.js');
  const { pitlane } = await load('dist/index.js');
  const theme = (await load('dist/tokens/themes/pitlane.js')).default;
  assert.deepEqual(pitlane, { id: theme.id, modes: theme.modes, defaultMode: theme.defaultMode });
  assert.deepEqual(pitlane.modes, ['dark']); // dark only (D10)
  const [{ file, css }] = generate(contract, [theme]);
  assert.equal(file, 'pitlane.css');
  assert.ok(css.includes('[data-cin-theme="pitlane"][data-cin-mode="dark"]'));
  assert.ok(!css.includes('prefers-color-scheme')); // a single-mode theme needs no system query
  assert.equal(readFileSync(new URL('dist/themes/pitlane.css', root), 'utf8'), css); // the build emitted exactly this
});

test('the main entry exports the manifest and no palette data', opts, async () => {
  const entry = await load('dist/index.js');
  assert.ok('pitlane' in entry);
  assert.deepEqual(Object.keys(entry).filter((k) => /palette|primitive|semantic|default/i.test(k)), []);
  assert.doesNotMatch(readFileSync(new URL('dist/index.js', root), 'utf8'), /tokens\/themes/);
});
