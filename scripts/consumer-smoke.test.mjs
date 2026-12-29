// Fast unit tests for the pure helpers of scripts/consumer-smoke.mjs. The smoke test itself (`npm run test:consumer`) needs the network.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { PUBLIC_EXPORTS, exportProblems, inventoryProblems, layerOrderProblems, privateFindings, satisfiesPeer, withTemp } from './consumer-smoke.mjs';

test('the tarball inventory allows only LICENSE, README, package.json and dist JS, declarations and CSS', () => {
  const base = ['LICENSE', 'README.md', 'package.json', 'dist/index.js', 'dist/index.d.ts', 'dist/styles.css', 'dist/themes/pitlane.css', 'dist/tokens/contract.js'];
  assert.deepEqual(inventoryProblems(base), []);
  for (const missing of ['LICENSE', 'README.md', 'package.json']) assert.deepEqual(inventoryProblems(base.filter((p) => p !== missing)), [`${missing}: required file is missing`]);
  for (const dev of ['dist/button.test.js', 'dist/button.test.d.ts', 'dist/components/button/Button.spec.js', 'dist/tests/button.js', 'dist/__tests__/a.js', 'dist/demo/main.js', 'dist/playground/x.css', 'dist/scripts/build-css.js']) assert.equal(inventoryProblems([...base, dev]).length, 1, dev);
  for (const bad of ['src/index.ts', 'tests/button.test.tsx', 'demo/main.tsx', 'dist/index.js.map', 'dist/index.d.ts.map', 'tsconfig.tsbuildinfo', '.env', 'dist/notes.md', 'tooltip-pitlane.png', 'scripts/check-pages.mjs']) assert.equal(inventoryProblems([...base, bad]).length, 1, bad);
});

test('private material is detected by pattern, ordinary text is not', () => {
  assert.equal(privateFindings('//# sourceMappingURL=index.js.map').length, 1);
  assert.equal(privateFindings(`const p = "/${'Users'}/someone/code";`).length, 1);
  assert.equal(privateFindings('contact someone@example.org').length, 1);
  assert.equal(privateFindings(`-----BEGIN ${'RSA'} PRIVATE KEY-----`).length, 1);
  assert.equal(privateFindings(`token ghp_${'a'.repeat(30)}`).length, 1);
  assert.deepEqual(privateFindings('.cin-button { color: var(--cin-button-fg); } /users/ are documented in the README'), []);
});

test('peer ranges, and the public export set is exact', () => {
  assert.equal(satisfiesPeer('^18.2 || ^19', '19.3.1'), true);
  assert.equal(satisfiesPeer('^18.2 || ^19', '18.2.0'), true);
  assert.equal(satisfiesPeer('^18.2 || ^19', '18.1.9'), false);
  assert.equal(satisfiesPeer('^18.2 || ^19', '17.0.2'), false);
  assert.deepEqual(exportProblems([...PUBLIC_EXPORTS]), []);
  assert.deepEqual(exportProblems(PUBLIC_EXPORTS.slice(1)), [`missing export ${PUBLIC_EXPORTS[0]}`]);
  assert.deepEqual(exportProblems([...PUBLIC_EXPORTS, 'internalHelper']), ['unexpected export internalHelper']);
  assert.equal(PUBLIC_EXPORTS.length, 15);
});

test('the temporary directory is removed after success and after failure', () => {
  let ok; withTemp((dir) => { ok = dir; writeFileSync(join(dir, 'f'), 'x'); assert.ok(existsSync(dir)); });
  assert.equal(existsSync(ok), false);
  let bad; assert.throws(() => withTemp((dir) => { bad = dir; throw new Error('boom'); }), /boom/);
  assert.equal(existsSync(bad), false);
});

test('the cascade-layer order honours explicit statements as well as block order', () => {
  const tokens = '@layer cin.tokens{a{b:c}}'; const components = '@layer cin.components{a{b:c}}';
  assert.deepEqual(layerOrderProblems(`${tokens}${components}`), [], 'blocks in order');
  assert.deepEqual(layerOrderProblems('@layer cin.tokens,cin.components;' + components + tokens), [], 'a correct explicit statement wins over reversed blocks');
  assert.deepEqual(layerOrderProblems('@layer cin.tokens, cin.components;\n' + components + tokens), []);
  assert.match(layerOrderProblems('@layer cin.components, cin.tokens;' + tokens + components)[0], /cin\.components is ordered before cin\.tokens/, 'an incorrect explicit statement fails even with blocks in order');
  assert.match(layerOrderProblems(components + tokens)[0], /ordered before/, 'reversed blocks without a statement fail');
  assert.deepEqual(layerOrderProblems('/* @layer cin.components; */' + tokens + components), [], 'comments are ignored');
  assert.match(layerOrderProblems(tokens)[0], /missing layer: cin\.components/);
  assert.match(layerOrderProblems('a{b:c}')[0], /missing layer: cin\.tokens, cin\.components/);
});

test('the render matrix loads its DOM setup before React Aria and ChromaFrame', () => {
  const imports = readFileSync(new URL('./consumer/render-matrix.mjs', import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('import '));
  assert.match(imports[0], /dom-setup\.mjs/);
  assert.ok(imports.findIndex((l) => l.includes("from 'chromaframe'")) > 0 && imports.findIndex((l) => l.includes("from 'react-dom/client'")) > 0);
});
