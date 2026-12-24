import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

// ADR 0005, D31: `UNSAFE_PortalProvider` is imported by exactly one internal module and is never part of the public API.
const root = fileURLToPath(new URL('..', import.meta.url));
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));

test('UNSAFE_ appears in exactly one source file, and that file is a client module', () => {
  const files = walk(join(root, 'src')).filter((f) => readFileSync(f, 'utf8').includes('UNSAFE_'));
  assert.deepEqual(files.map((f) => f.slice(root.length)), ['src/internal/portal-host.tsx']);
  assert.equal(readFileSync(files[0], 'utf8').split('\n')[0], "'use client';");
});

const built = existsSync(join(root, 'dist/index.d.ts'));
test('the built public entry exposes nothing UNSAFE_ or internal', { skip: built ? false : 'no production build in dist/' }, () => {
  for (const file of ['index.d.ts', 'index.js']) {
    const text = readFileSync(join(root, 'dist', file), 'utf8');
    assert.doesNotMatch(text, /UNSAFE_|PortalHost|portal-host|LayerPortal/, file);
  }
  assert.equal(readFileSync(join(root, 'dist/internal/portal-host.js'), 'utf8').split('\n')[0], "'use client';");
});
