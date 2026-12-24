import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

// The playground must exercise the library as a consumer would: through the public entry point only, never private modules.
// demo/lab.tsx is the temporary layer lab and deliberately uses internals; it is the only exception.
const repo = fileURLToPath(new URL('../', import.meta.url));
const demo = join(repo, 'demo');

const sources = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? sources(join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [join(dir, e.name)] : []));

/** Imports of playground sources (any depth under `demoDir`) that reach into the library other than through its entry. */
export function violations(demoDir, repoDir) {
  const out = [];
  for (const file of sources(demoDir)) {
    const rel = relative(demoDir, file).split(sep).join('/');
    if (rel === 'lab.tsx' || rel === 'css.d.ts') continue;
    const specs = [...readFileSync(file, 'utf8').matchAll(/from\s+['"]([^'"]+)['"]|import\s+['"]([^'"]+)['"]/g)].map((m) => m[1] ?? m[2]);
    for (const spec of specs.filter((s) => s.startsWith('.'))) {
      const target = relative(repoDir, resolve(dirname(file), spec)).split(sep).join('/');
      if (!/^(src|dist)\//.test(target)) continue; // another playground file
      if (target === 'src/index.js' || (target.startsWith('dist/') && target.endsWith('.css'))) continue;
      out.push(`${rel} imports ${spec}; use the public entry point`);
    }
  }
  return out;
}

test('playground sources, at any depth, import the library only through src/index', () => {
  assert.ok(sources(demo).filter((f) => !f.endsWith('lab.tsx')).length >= 4, 'expected the playground sources');
  assert.deepEqual(violations(demo, repo), []);
});

test('a nested internal import is rejected, a nested public one is not, and only demo/lab.tsx is exempt', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'pg-boundary-'));
  const write = (rel, text) => { mkdirSync(dirname(join(tmp, 'demo', rel)), { recursive: true }); writeFileSync(join(tmp, 'demo', rel), text); };
  write('lab.tsx', "import '../src/runtime/context.js';\n"); // the documented exception
  write('ok/deep/public.tsx', "import { CinemaProvider } from '../../../src/index.js';\nimport '../../../dist/styles.css';\nimport './sibling.js';\n");
  assert.deepEqual(violations(join(tmp, 'demo'), tmp), []);
  write('nested/inner/bad.tsx', "import { x } from '../../../src/runtime/context.js';\n");
  write('nested/lab.tsx', "import '../../src/internal/portal-host.js';\n"); // same name, not the exempt top-level file
  assert.deepEqual(violations(join(tmp, 'demo'), tmp).sort(), [
    'nested/inner/bad.tsx imports ../../../src/runtime/context.js; use the public entry point',
    'nested/lab.tsx imports ../../src/internal/portal-host.js; use the public entry point',
  ]);
});
