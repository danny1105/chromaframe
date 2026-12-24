import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { findDuplicates } from './check-react-aria-dedupe.mjs';

const script = fileURLToPath(new URL('./check-react-aria-dedupe.mjs', import.meta.url));
const lockOf = (paths) => ({ packages: { '': {}, ...Object.fromEntries(paths.map((p) => [p, { version: '1.0.0' }])) } });

test('one copy of each watched package passes', () => {
  assert.deepEqual(findDuplicates(lockOf(['node_modules/react-aria', 'node_modules/react-aria-components', 'node_modules/react-stately'])), []);
});

test('a nested second copy is reported with both paths', () => {
  const found = findDuplicates(lockOf(['node_modules/react-aria', 'node_modules/react-aria-components/node_modules/react-aria']));
  assert.equal(found.length, 1);
  assert.equal(found[0].name, 'react-aria');
  assert.equal(found[0].paths.length, 2);
});

test('similarly named packages and links are not counted', () => {
  const lock = lockOf(['node_modules/react-aria', 'node_modules/x/node_modules/react-aria-extra']);
  lock.packages['node_modules/@scope/react-aria'] = { version: '1.0.0', link: true };
  assert.deepEqual(findDuplicates(lock), []);
});

test('the command exits 1 on a duplicate and 0 on the real lockfile', () => {
  const dir = mkdtempSync(join(tmpdir(), 'dedupe-'));
  const bad = join(dir, 'lock.json');
  writeFileSync(bad, JSON.stringify(lockOf(['node_modules/react-stately', 'node_modules/a/node_modules/react-stately'])));
  assert.equal(spawnSync(process.execPath, [script, bad]).status, 1);
  const real = fileURLToPath(new URL('../package-lock.json', import.meta.url));
  assert.equal(spawnSync(process.execPath, [script, real]).status, 0);
});
