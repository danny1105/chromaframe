import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

// The playground must exercise the library as a consumer would: through the public entry point only, never private modules.
// demo/lab.tsx is the temporary layer lab and deliberately uses internals; it is the only exception.
const dir = fileURLToPath(new URL('../demo/', import.meta.url));
const files = readdirSync(dir).filter((f) => /\.(ts|tsx)$/.test(f) && f !== 'lab.tsx' && f !== 'css.d.ts');

test('playground sources import the library only through src/index', () => {
  assert.ok(files.length >= 4, 'expected the playground sources');
  for (const file of files) {
    const imports = [...readFileSync(dir + file, 'utf8').matchAll(/from\s+['"]([^'"]+)['"]|import\s+['"]([^'"]+)['"]/g)].map((m) => m[1] ?? m[2]);
    for (const spec of imports.filter((s) => /(^|\/)(src|dist)\//.test(s))) {
      const ok = spec === '../src/index.js' || /^\.\.\/dist\/.*\.css$/.test(spec);
      assert.ok(ok, `${file} imports ${spec}; use the public entry point`);
    }
  }
});
