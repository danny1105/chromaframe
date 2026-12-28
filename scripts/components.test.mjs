import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

// Source-level checks for the scale tokens and the component conventions of ADR 0006. No build needed, so the install-free lane runs them.
const root = fileURLToPath(new URL('../', import.meta.url));
const read = (path) => readFileSync(join(root, path), 'utf8');
const scale = read('styles/tokens/scale.css');
const declared = Object.fromEntries([...scale.matchAll(/(--cin-[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));

test('the scale tokens match the ADR 0006 table, inside layer cin.tokens on :root', () => {
  assert.match(scale, /^[^]*@layer cin\.tokens \{\s*:root \{/);
  const expected = {
    space: [0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4].map((v, i) => [`--cin-space-${i + 1}`, `${v}rem`]),
    text: Object.entries({ xs: 0.75, sm: 0.875, md: 1, lg: 1.125, xl: 1.25, '2xl': 1.5, '3xl': 2 }).map(([k, v]) => [`--cin-text-${k}`, `${v}rem`]),
    other: [['--cin-leading-tight', '1.2'], ['--cin-leading-normal', '1.5'], ['--cin-weight-regular', '400'], ['--cin-weight-medium', '500'], ['--cin-weight-semibold', '600'], ['--cin-weight-bold', '700'],
      ['--cin-size-control-sm', '2rem'], ['--cin-size-control-md', '2.5rem'], ['--cin-size-control-lg', '3rem'], ['--cin-border-width', '1px'],
      ['--cin-z-modal', '99000'], ['--cin-z-popover', '100000'], ['--cin-z-tooltip', '100100']],
  };
  const all = Object.values(expected).flat();
  assert.deepEqual(declared, Object.fromEntries(all)); // exactly these, nothing missing and nothing extra
});

test('every component directory has its entry, a client source file, and CSS that uses only known tokens', () => {
  const contract = new Set([...read('src/tokens/contract.ts').matchAll(/name: '([\w-]+)'/g)].map((m) => `--cin-${m[1]}`));
  const dir = join(root, 'src/components');
  const names = existsSync(dir) ? readdirSync(dir) : [];
  assert.ok(names.length > 0);
  for (const name of names) {
    const files = readdirSync(join(dir, name));
    assert.ok(files.includes('index.ts'), `${name} needs index.ts`);
    for (const f of files.filter((x) => x.endsWith('.tsx'))) assert.equal(read(`src/components/${name}/${f}`).split('\n')[0], "'use client';", `${name}/${f}`);
    for (const f of files.filter((x) => x.endsWith('.css'))) {
      const css = read(`src/components/${name}/${f}`);
      assert.match(css, /@layer cin\.components \{/, `${name}/${f} belongs in cin.components`);
      assert.ok(!/!important/.test(css), `${name}/${f} must not use !important`);
      const own = new Set([...css.matchAll(/(--cin-[\w-]+)\s*:/g)].map((m) => m[1])); // component tokens a file defines for itself
      for (const [, token] of css.matchAll(/var\((--cin-[\w-]+)/g)) {
        assert.ok(contract.has(token) || token in declared || own.has(token), `${name}/${f} uses unknown ${token}`);
      }
    }
  }
});
