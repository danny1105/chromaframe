import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

// Modules that call createContext or hooks must be client modules; TypeScript preserves the directive into dist.
const modules = ['CinemaProvider', 'LayerPortal', 'context'];
const firstLine = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8').split('\n')[0];

test('runtime sources start with the use client directive', () => {
  for (const name of modules) {
    const source = existsSync(new URL(`../src/runtime/${name}.tsx`, import.meta.url)) ? `${name}.tsx` : `${name}.ts`;
    assert.equal(firstLine(`src/runtime/${source}`), "'use client';", source);
  }
});

// Needs a build, so the install-free Node 22 lane reports it as skipped; the `check` job builds first and runs it.
const built = existsSync(new URL('../dist/runtime/context.js', import.meta.url));
test('emitted runtime files keep the use client directive', { skip: built ? false : 'no production build in dist/' }, () => {
  for (const name of modules) assert.equal(firstLine(`dist/runtime/${name}.js`), "'use client';", `${name}.js`);
});
