import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { contrastProblems, validatePairs } from './lib/contrast.mjs';
import { validate } from './lib/tokens-css.mjs';
import { fixtureContract, fixturePairs } from './fixtures/tokens/fixture-contract.mjs';
import { fixturePair, fixtureSolo } from './fixtures/tokens/fixture-themes.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = join(root, 'scripts/build-tokens.mjs');
const REAL = join(root, 'dist/tokens/contract.js'); // present only after `tsc`; the real-contract test is skipped without it
const golden = (f) => readFileSync(join(root, 'scripts/fixtures/tokens/golden', f), 'utf8');

// A temporary workspace holding a contract module and theme modules, so the CLI never touches the real dist/.
function workspace(contract, themes, pairs = fixturePairs) {
  const d = mkdtempSync(join(tmpdir(), 'tokens-'));
  mkdirSync(join(d, 'themes'));
  writeFileSync(join(d, 'package.json'), '{"type":"module"}');
  writeFileSync(join(d, 'contract.js'), `export const contract = ${JSON.stringify(contract)};`);
  writeFileSync(join(d, 'pairs.js'), `export const contrastPairs = ${JSON.stringify(pairs)};`);
  for (const t of themes) writeFileSync(join(d, 'themes', `${t.id}.js`), `export default ${JSON.stringify(t)};`);
  return d;
}
const cli = (d, extra = []) => {
  const r = spawnSync(process.execPath, [SCRIPT, '--contract', join(d, 'contract.js'), '--pairs', join(d, 'pairs.js'), '--themes', join(d, 'themes'), '--out', join(d, 'out'), ...extra], { encoding: 'utf8' });
  return { status: r.status, out: r.stdout + r.stderr };
};
const outFiles = (d) => (existsSync(join(d, 'out')) ? readdirSync(join(d, 'out')).sort() : []);

test('zero themes: succeeds, writes nothing, creates no output directory', () => {
  const d = workspace(fixtureContract, []);
  const r = cli(d);
  assert.equal(r.status, 0);
  assert.match(r.out, /nothing generated/);
  assert.equal(existsSync(join(d, 'out')), false);
  rmSync(join(d, 'themes'), { recursive: true });
  assert.equal(cli(d).status, 0);
});

test('generates one file per theme, identical to the golden output and identical on a second run', () => {
  const d = workspace(fixtureContract, [fixtureSolo, fixturePair]);
  assert.equal(cli(d).status, 0);
  assert.deepEqual(outFiles(d), ['fixture-pair.css', 'fixture-solo.css']);
  for (const f of outFiles(d)) assert.equal(readFileSync(join(d, 'out', f), 'utf8'), golden(f));
  const second = workspace(fixtureContract, [fixturePair, fixtureSolo]);
  cli(second);
  for (const f of outFiles(d)) assert.equal(readFileSync(join(second, 'out', f), 'utf8'), golden(f));
});

test('never overwrites an existing file, and writes nothing when any file would collide', () => {
  const d = workspace(fixtureContract, [fixtureSolo, fixturePair]);
  mkdirSync(join(d, 'out'));
  writeFileSync(join(d, 'out', 'fixture-solo.css'), '/* hand-written */\n');
  const r = cli(d);
  assert.equal(r.status, 1);
  assert.match(r.out, /already exists/);
  assert.deepEqual(outFiles(d), ['fixture-solo.css']);
  assert.equal(readFileSync(join(d, 'out', 'fixture-solo.css'), 'utf8'), '/* hand-written */\n');
});

test('invalid input fails with a clear message and writes nothing', () => {
  const broken = structuredClone(fixturePair);
  delete broken.semantic.dark['color-focus-ring'];
  let d = workspace(fixtureContract, [broken]);
  assert.equal(cli(d).status, 1);
  assert.match(cli(d).out, /missing token "color-focus-ring"/);
  assert.deepEqual(outFiles(d), []);
  d = workspace(fixtureContract, [fixturePair]);
  writeFileSync(join(d, 'themes', 'wrong-name.js'), `export default ${JSON.stringify(fixtureSolo)};`);
  assert.match(cli(d).out, /must match the file name/);
  writeFileSync(join(d, 'themes', 'wrong-name.js'), 'export const x = 1;');
  assert.match(cli(d).out, /no default export/);
  const missing = cli(workspace(fixtureContract, []), ['--contract', join(d, 'nope.js')]);
  assert.equal(missing.status, 1);
  assert.match(missing.out, /compile the sources first/);
  assert.match(cli(d, ['--bogus', 'x']).out, /bad argument/);
});

test('contrast violations fail the build, are aggregated, and write nothing; zero themes still succeed', () => {
  const weak = structuredClone(fixturePair);
  weak.primitives.ink = weak.primitives.paper; // light mode: text-primary == surface-page (1:1)
  weak.primitives.bone = weak.primitives.night; // dark mode: text-primary == surface-page (1:1)
  const d = workspace(fixtureContract, [weak, fixtureSolo]);
  const r = cli(d);
  assert.equal(r.status, 1);
  assert.match(r.out, /contrast contract not met/);
  assert.match(r.out, /fixture-pair \[light\]: color-text-primary on color-surface-page is 1\.00:1; requires at least 4\.5:1/);
  assert.match(r.out, /fixture-pair \[dark\]: color-text-primary on color-surface-page is 1\.00:1/);
  assert.deepEqual(outFiles(d), []);
  assert.equal(cli(workspace(fixtureContract, [])).status, 0);
  const bad = workspace(fixtureContract, [fixturePair], [{ fg: 'color-nope', bg: 'color-surface-page', min: 4.5, basis: 'contract' }]);
  assert.match(cli(bad).out, /invalid contrast pairs/);
  assert.match(cli(workspace(fixtureContract, []), ['--pairs', join(bad, 'missing.js')]).out, /compile the sources first/);
});

test('real contract and pair matrix: 31 tokens, a satisfiable theme builds, and a violation is reported', { skip: !existsSync(REAL) && 'needs `tsc` output in dist/' }, async () => {
  const { contract, tokens } = await import(pathToFileURL(REAL).href);
  const { contrastPairs } = await import(pathToFileURL(join(root, 'dist/tokens/contrast.js')).href);
  assert.deepEqual([tokens.length, tokens.filter((t) => t.kind === 'color').length, tokens.filter((t) => t.kind === 'value').length], [31, 25, 6]);
  assert.ok(tokens.every((t) => /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(t.name)) && new Set(tokens.map((t) => t.name)).size === 31);
  validatePairs(contract, contrastPairs);
  assert.ok(contrastPairs.length > 0 && contrastPairs.every((p) => [3, 4.5].includes(p.min)));
  const pick = (n) => (/surface-(page|raised|overlay|field)$|text-inverse|text-on-action/.test(n) ? 'paper' : /surface-inverse|text-primary|focus-ring|scrim/.test(n) ? 'ink'
    : /text-secondary/.test(n) ? 'mid' : /border|text-disabled/.test(n) ? 'edge' : /primary-bg/.test(n) ? 'deep' : /danger/.test(n) ? 'red' : 'tint');
  const values = Object.fromEntries(tokens.map((t) => [t.name, t.kind === 'color' ? { ref: pick(t.name) } : '1px']));
  const primitives = { paper: { l: 0.98, c: 0, h: 0 }, ink: { l: 0.2, c: 0, h: 0 }, mid: { l: 0.4, c: 0, h: 0 }, edge: { l: 0.5, c: 0, h: 0 }, tint: { l: 0.92, c: 0, h: 0 }, deep: { l: 0.4, c: 0.08, h: 250 }, red: { l: 0.45, c: 0.15, h: 25 } };
  const theme = { id: 'fixture-real', label: 'Fixture for the real contract (test data)', modes: ['light'], defaultMode: 'light', primitives, semantic: { light: values } };
  validate(contract, [theme]);
  const d = workspace(contract, [theme], contrastPairs);
  assert.equal(cli(d).status, 0);
  assert.equal([...readFileSync(join(d, 'out/fixture-real.css'), 'utf8').matchAll(/^ {4}--cin-(?!palette)/gm)].length, 31);
  assert.throws(() => validate(contract, [{ ...theme, semantic: { light: { ...values, 'color-surface-page': '#fff' } } }]), /must be \{ref\}/);
  const weak = { ...theme, id: 'fixture-weak', semantic: { light: { ...values, 'color-text-secondary': { ref: 'tint' } } } };
  const r = cli(workspace(contract, [weak], contrastPairs));
  assert.equal(r.status, 1);
  assert.match(r.out, /fixture-weak \[light\]: color-text-secondary on color-surface-page is 1\.\d\d:1; requires at least 4\.5:1/);
});

test('danger text and border are required on every surface a component can sit on, and each pair is enforced', { skip: !existsSync(REAL) && 'needs `tsc` output in dist/' }, async () => {
  const { contrastPairs } = await import(pathToFileURL(join(root, 'dist/tokens/contrast.js')).href);
  const surfaces = ['page', 'raised', 'overlay', 'field'].map((n) => `color-surface-${n}`);
  const has = (fg, bg, min) => contrastPairs.some((p) => p.fg === fg && p.bg === bg && p.min === min);
  for (const bg of surfaces) {
    assert.ok(has('color-status-danger-text', bg, 4.5), `danger text on ${bg} at 4.5`);
    assert.ok(has('color-status-danger-border', bg, 3), `danger border on ${bg} at 3`);
  }
  const danger = contrastPairs.filter((p) => p.fg.startsWith('color-status-danger-'));
  // A minimal theme: every surface is paper except one, which is nearly the danger colour. Only the pairs on that surface may fail.
  const themeWith = (weak) => ({
    id: 'danger-fixture', modes: ['light'],
    primitives: { paper: { l: 0.98, c: 0, h: 0 }, red: { l: 0.45, c: 0.18, h: 29 }, nearRed: { l: 0.5, c: 0.15, h: 29 } },
    semantic: { light: { 'color-status-danger-text': { ref: 'red' }, 'color-status-danger-border': { ref: 'red' }, ...Object.fromEntries(surfaces.map((bg) => [bg, { ref: bg === weak ? 'nearRed' : 'paper' }])) } },
  });
  assert.deepEqual(contrastProblems(danger, [themeWith(null)]), []);
  for (const bg of surfaces) {
    const problems = contrastProblems(danger, [themeWith(bg)]);
    assert.equal(problems.length, 2, `${bg}: ${problems.join(' | ')}`);
    assert.match(problems.join('\n'), new RegExp(`color-status-danger-text on ${bg} is \\d\\.\\d\\d:1; requires at least 4\\.5:1`));
    assert.match(problems.join('\n'), new RegExp(`color-status-danger-border on ${bg} is \\d\\.\\d\\d:1; requires at least 3:1`));
  }
});
