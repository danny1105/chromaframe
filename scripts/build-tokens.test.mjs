import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { validate } from './lib/tokens-css.mjs';
import { fixtureContract } from './fixtures/tokens/fixture-contract.mjs';
import { fixturePair, fixtureSolo } from './fixtures/tokens/fixture-themes.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = join(root, 'scripts/build-tokens.mjs');
const REAL = join(root, 'dist/tokens/contract.js'); // present only after `tsc`; the real-contract test is skipped without it
const golden = (f) => readFileSync(join(root, 'scripts/fixtures/tokens/golden', f), 'utf8');

// A temporary workspace holding a contract module and theme modules, so the CLI never touches the real dist/.
function workspace(contract, themes) {
  const d = mkdtempSync(join(tmpdir(), 'tokens-'));
  mkdirSync(join(d, 'themes'));
  writeFileSync(join(d, 'package.json'), '{"type":"module"}');
  writeFileSync(join(d, 'contract.js'), `export const contract = ${JSON.stringify(contract)};`);
  for (const t of themes) writeFileSync(join(d, 'themes', `${t.id}.js`), `export default ${JSON.stringify(t)};`);
  return d;
}
const cli = (d, extra = []) => {
  const r = spawnSync(process.execPath, [SCRIPT, '--contract', join(d, 'contract.js'), '--themes', join(d, 'themes'), '--out', join(d, 'out'), ...extra], { encoding: 'utf8' });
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

test('real contract: 25 color and 6 value tokens, valid names, and a complete theme generates', { skip: !existsSync(REAL) && 'needs `tsc` output in dist/' }, async () => {
  const { contract, tokens } = await import(pathToFileURL(REAL).href);
  assert.deepEqual([tokens.length, tokens.filter((t) => t.kind === 'color').length, tokens.filter((t) => t.kind === 'value').length], [31, 25, 6]);
  assert.ok(tokens.every((t) => /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(t.name)));
  assert.equal(new Set(tokens.map((t) => t.name)).size, 31);
  const values = Object.fromEntries(tokens.map((t) => [t.name, t.kind === 'color' ? { ref: 'base' } : '1px']));
  const theme = { id: 'fixture-real', label: 'Fixture for the real contract (test data)', modes: ['light'], defaultMode: 'light', primitives: { base: { l: 0.5, c: 0, h: 0 } }, semantic: { light: values } };
  validate(contract, [theme]);
  const d = workspace(contract, [theme]);
  assert.equal(cli(d).status, 0);
  assert.equal([...readFileSync(join(d, 'out/fixture-real.css'), 'utf8').matchAll(/^ {4}--cin-(?!palette)/gm)].length, 31);
  assert.throws(() => validate(contract, [{ ...theme, semantic: { light: { ...values, 'color-surface-page': '#fff' } } }]), /must be \{ref\}/);
});
