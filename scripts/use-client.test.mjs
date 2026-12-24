import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

// Modules that call createContext or hooks must be client modules; TypeScript preserves the directive into dist.
test('runtime modules that use React state or context start with the use client directive', () => {
  for (const file of ['src/runtime/CinemaProvider.tsx', 'src/runtime/context.ts']) {
    const first = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8').split('\n')[0];
    assert.equal(first, "'use client';", file);
  }
});
