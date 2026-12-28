import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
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

const contract = new Set([...read('src/tokens/contract.ts').matchAll(/name: '([\w-]+)'/g)].map((m) => `--cin-${m[1]}`));
const pascal = (dir) => dir.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('');

/** Problems in a components directory against ADR 0006: required files, the client directive, layer, no !important, known tokens. */
export function problems(dir, known) {
  const out = [];
  const names = existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name) : [];
  if (names.length === 0) out.push('no component directories');
  for (const name of names) {
    const files = readdirSync(join(dir, name));
    const tsx = `${pascal(name)}.tsx`;
    const css = `${name}.css`;
    for (const required of ['index.ts', tsx, css]) if (!files.includes(required)) out.push(`${name} is missing ${required}`);
    if (files.includes(tsx) && readFileSync(join(dir, name, tsx), 'utf8').split('\n')[0] !== "'use client';") out.push(`${name}/${tsx} must start with 'use client'`);
    if (!files.includes(css)) continue;
    const text = readFileSync(join(dir, name, css), 'utf8');
    if (!/@layer cin\.components \{/.test(text)) out.push(`${name}/${css} belongs in cin.components`);
    if (/!important/.test(text)) out.push(`${name}/${css} must not use !important`);
    const own = new Set([...text.matchAll(/(--cin-[\w-]+)\s*:/g)].map((m) => m[1])); // component tokens the file defines for itself
    for (const [, token] of text.matchAll(/var\(\s*(--cin-[\w-]+)/g)) if (!known.has(token) && !own.has(token)) out.push(`${name}/${css} uses unknown ${token}`);
  }
  return out;
}

test('every component directory has its required files and conventions, using only known tokens', () => {
  assert.deepEqual(problems(join(root, 'src/components'), new Set([...contract, ...Object.keys(declared)])), []);
});

test('the checks reject a missing file, an index-only directory, a missing directive and a spaced unknown token', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'components-'));
  const put = (rel, text) => { mkdirSync(dirname(join(tmp, rel)), { recursive: true }); writeFileSync(join(tmp, rel), text); };
  const css = (body) => `@layer cin.components {\n  ${body}\n}\n`;
  const known = new Set(['--cin-ok']);
  put('good/Good.tsx', "'use client';\n"); put('good/index.ts', ''); put('good/good.css', css('.cin-good { color: var( --cin-ok ); }'));
  assert.deepEqual(problems(tmp, known), []);
  put('bare/index.ts', ''); // only index.ts
  put('no-client/NoClient.tsx', 'export {};\n'); put('no-client/index.ts', ''); put('no-client/no-client.css', css('.a { color: var(--cin-ok); }'));
  put('spaced/Spaced.tsx', "'use client';\n"); put('spaced/index.ts', ''); put('spaced/spaced.css', css('.a { color: var(\n    --cin-typo ); }'));
  put('loose/Loose.tsx', "'use client';\n"); put('loose/index.ts', ''); put('loose/loose.css', '.a { color: red !important; }');
  assert.deepEqual(problems(tmp, known).sort(), [
    'bare is missing Bare.tsx',
    'bare is missing bare.css',
    'loose/loose.css belongs in cin.components',
    'loose/loose.css must not use !important',
    "no-client/NoClient.tsx must start with 'use client'",
    'spaced/spaced.css uses unknown --cin-typo',
  ].sort());
  assert.deepEqual(problems(join(tmp, 'nowhere'), known), ['no component directories']);
});

test('the heading sizes follow the rendered element and an explicit size outranks them', () => {
  const css = read('src/components/heading/heading.css');
  const size = (selector) => new RegExp(`${selector.replace(/[[\]'.]/g, '\\$&')}\\s*\\{\\s*font-size:\\s*var\\(--cin-text-([\\w]+)\\)`).exec(css)?.[1];
  assert.deepEqual(['h1', 'h2', 'h3', 'h4'].map((h) => size(`${h}.cin-heading`)), ['3xl', '2xl', 'xl', 'lg']);
  for (const k of ['md', 'lg', 'xl', '2xl', '3xl']) assert.equal(size(`.cin-heading[data-size='${k}']`), k);
});

test('the README usage example imports only things the package exports', () => {
  const block = /```tsx\n([^]*?)```/.exec(read('README.md'))?.[1];
  assert.ok(block, 'expected a tsx example in the README');
  const exports = Object.keys(JSON.parse(read('package.json')).exports);
  const entry = read('src/index.ts');
  for (const [, names, spec] of block.matchAll(/import\s+(?:\{([^}]*)\}\s+from\s+)?'chromaframe([^']*)'/g)) {
    const subpath = spec === '' ? '.' : `.${spec}`;
    const pattern = exports.find((e) => e === subpath || (e.includes('*') && new RegExp(`^${e.replace(/[.]/g, '\\.').replace('*', '[\\w-]+')}$`).test(subpath)));
    assert.ok(pattern, `package.json has no export for chromaframe${spec}`);
    for (const name of (names ?? '').split(',').map((n) => n.trim()).filter(Boolean)) assert.match(entry, new RegExp(`\\b${name}\\b`), `${name} is not exported from src/index.ts`);
  }
});

test('the Input boundary is border-strong and the placeholder is text-secondary at full opacity', () => {
  const css = read('src/components/input/input.css');
  assert.match(css, /\.cin-input \{[^}]*border: var\(--cin-border-width\) solid var\(--cin-color-border-strong\);/);
  assert.match(css, /\.cin-input::placeholder \{ color: var\(--cin-color-text-secondary\); opacity: 1; \}/);
});

test('the Input disabled look also applies to a natively disabled input (a disabled fieldset sets no data-disabled)', () => {
  const css = read('src/components/input/input.css');
  assert.match(css, /\.cin-input\[data-disabled\],\s*\.cin-input:disabled \{/);
  assert.match(css, /\.cin-input\[data-disabled\]::placeholder,\s*\.cin-input:disabled::placeholder/);
});

test('the shared field parts stay internal: the package entry does not export them', () => {
  const entry = read('src/index.ts');
  assert.ok(!/FieldLabel|FieldMessages|components\/field\//.test(entry));
});
