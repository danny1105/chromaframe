// E04-S11b-2a: unit tests of the `--browser` pieces that do not need Chromium (the Chromium run itself is owner-run).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { browserToolingProblem, respond } from './consumer/browser.mjs';
import { ELEMENTS, PAGES, builtPageProblems, expectations, fixtureFiles, hasConsumer, hasLibrary, layerOrder, linkedCss, viteConfig } from './consumer/coexistence.mjs';
import { withTemp } from './consumer-smoke.mjs';

const here = (f) => fileURLToPath(new URL(f, import.meta.url));
const page = (name) => PAGES.find((p) => p.name === name);

test('every page names an existing baseline, a unique name and a winner when it has both stylesheets', () => {
  assert.equal(new Set(PAGES.map((p) => p.name)).size, PAGES.length);
  for (const p of PAGES) {
    if (p.baseline) { const b = PAGES.find((q) => q.name === p.baseline); assert.ok(b, `${p.name}: baseline exists`); assert.ok(!hasLibrary(b) && p.baseline !== p.name, `${p.name}: baseline has no library CSS`); assert.equal(hasConsumer(b), hasConsumer(p), `${p.name}: baseline holds the identical consumer CSS`); }
    else assert.ok(!hasLibrary(p), `${p.name}: a baseline never links library CSS`);
    if (hasLibrary(p)) assert.ok(['library', 'consumer'].includes(p.winner));
  }
  for (const f of ['app.js', 'consumer.css', 'reset.css']) assert.ok(fixtureFiles()[f]);
  assert.equal(fixtureFiles()['layers.css'], undefined, 'the order statement is inline in the page, not an imported file');
  assert.match(fixtureFiles()['layered-lib-first.html'], /<style>@layer reset, cin\.tokens, cin\.components;<\/style>/);
  assert.doesNotMatch(fixtureFiles()['late-reset-layer.html'], /<style>/);
  assert.match(viteConfig(page('lib-only')), /dist-browser\/lib-only/);
});

test('layerOrder and builtPageProblems judge the built CSS, not the sources', () => {
  assert.deepEqual(layerOrder('/* @layer x; */ @layer reset, cin.tokens, cin.components; @layer reset { a{} }'), ['reset', 'cin.tokens', 'cin.components']);
  const lib = '@layer cin.tokens,cin.components;@layer cin.components{.cin-button{color:red}}';
  const consumer = ':root{--consumer-marker:1}';
  assert.deepEqual(builtPageProblems(page('unlayered-lib-first'), `${lib}${consumer}`), []);
  assert.match(builtPageProblems(page('unlayered-app-first'), `${lib}${consumer}`).join(), /other import order/);
  assert.deepEqual(builtPageProblems(page('unlayered-app-first'), `${consumer}${lib}`), []);
  assert.match(builtPageProblems(page('lib-only'), consumer).join(), /library CSS is missing/);
  assert.match(builtPageProblems(page('baseline-unlayered'), `${lib}${consumer}`).join(), /library CSS is present/);
  assert.match(builtPageProblems(page('baseline-none'), consumer).join(), /consumer CSS is present/);
  const reset = '@layer reset{:root{--consumer-marker:1}}';
  assert.deepEqual(builtPageProblems(page('layered-lib-first'), `@layer reset,cin.tokens,cin.components;${lib}${reset}`), []);
  assert.match(builtPageProblems(page('layered-lib-first'), `${lib}${reset}`).join(), /layer order is \[cin\.tokens > cin\.components > reset\]/, 'a dropped order statement is caught');
  assert.deepEqual(builtPageProblems(page('late-reset-layer'), `${lib}${reset}`), [], 'the late-declared reset hazard is the intended order of its page');
});

test('linkedCss returns inline styles and linked sheets in document order', () => {
  const doc = '<head><style>@layer a;</style><link rel="stylesheet" crossorigin href="./x.css"><style>b{}</style></head>';
  assert.equal(linkedCss(doc, (h) => `[${h}]`), '@layer a;\n[./x.css]\nb{}');
});

test('expectations: the winner decides, and every expectation can tell library from consumer', () => {
  for (const [name, el] of Object.entries(ELEMENTS)) {
    const lib = expectations(el, 'library', true); const own = expectations(el, 'consumer', true); const solo = expectations(el, 'library', false);
    assert.ok(lib.length > 3, `${name}: meaningful library expectations`);
    assert.ok(lib.every((e) => e[1] === 'probe' || e[3] === 'library' || e[3] === 'additive'), `${name}: library wins`);
    assert.ok(own.some((e) => e[3] === 'consumer'), `${name}: consumer wins somewhere`);
    for (const [prop] of lib.filter((e) => e[1] === 'literal' && e[3] === 'library' && e[0] in el.consumer)) assert.notEqual(el.consumer[prop], el.libraryFixed[prop], `${name}.${prop}: library and consumer literals differ`);
    assert.ok(solo.every((e) => e[3] !== 'consumer'));
  }
});

test('the static server serves the build and nothing else', () => {
  withTemp((dir) => {
    let root = join(dir, 'site'); mkdirSync(join(root, 'sub'), { recursive: true });
    writeFileSync(join(root, 'index.html'), '<p>hi</p>'); writeFileSync(join(root, 'sub', 'a.css'), 'a{}'); writeFileSync(join(dir, 'secret.txt'), 'secret');
    symlinkSync(join(dir, 'secret.txt'), join(root, 'link.txt')); root = realpathSync(root);
    assert.deepEqual([respond(root, 'GET', '/').status, respond(root, 'GET', '/').type], [200, 'text/html; charset=utf-8']);
    assert.equal(respond(root, 'GET', '/sub/a.css').body.toString(), 'a{}');
    assert.equal(respond(root, 'HEAD', '/sub/a.css').body, undefined);
    for (const url of ['/../secret.txt', '/%2e%2e/secret.txt', '/sub/..%2f..%2fsecret.txt', '/link.txt', '/nope', '/sub', '/a%00.css', '/..%5csecret.txt']) assert.notEqual(respond(root, 'GET', url).status, 200, url);
    assert.equal(respond(root, 'POST', '/').status, 405);
    assert.equal(respond(root, 'GET', '/%E0%A4%A').status, 400);
  });
});

test('browserToolingProblem rejects a missing or empty tooling path and accepts a directory holding playwright', () => {
  assert.match(browserToolingProblem(undefined), /not set/);
  assert.match(browserToolingProblem('/nonexistent-dir-for-test'), /no playwright package/);
  withTemp((dir) => { mkdirSync(join(dir, 'playwright')); writeFileSync(join(dir, 'playwright', 'package.json'), '{}'); assert.equal(browserToolingProblem(`/nonexistent:${dir}`), null); });
});

test('withTemp removes the directory after an async function succeeds or fails', async () => {
  let ok; await withTemp(async (dir) => { ok = dir; await new Promise((r) => setTimeout(r, 5)); assert.ok(existsSync(dir)); }); assert.ok(!existsSync(ok));
  let bad; await assert.rejects(withTemp(async (dir) => { bad = dir; throw new Error('late'); }), /late/); assert.ok(!existsSync(bad));
});

test('--browser without tooling fails before the build, naming the variable, and leaves no temporary directory', () => {
  const env = { ...process.env, NODE_PATH: '/should/not/matter' }; delete env.CIN_BROWSER_NODE_PATH;
  const r = spawnSync(process.execPath, [here('./consumer-smoke.mjs'), '--browser'], { env, encoding: 'utf8' });
  assert.notEqual(r.status, 0); assert.match(r.stderr, /CIN_BROWSER_NODE_PATH is not set/); assert.doesNotMatch(r.stdout, /ok {2}built/);
});

test('the checker exits 2, naming the tooling, when Playwright cannot be loaded', () => {
  const dir = mkdtempSync(join(tmpdir(), 'cin-chk-')); try {
    const r = spawnSync(process.execPath, [here('./consumer/browser-check.cjs'), 'http://127.0.0.1:1/'], { env: { PATH: process.env.PATH, NODE_PATH: dir }, encoding: 'utf8' });
    assert.equal(r.status, 2); assert.match(r.stdout + r.stderr, /playwright/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
