// E04-S11b-2a: unit tests of the `--browser` pieces that do not need Chromium (the Chromium run itself is owner-run).
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { browserToolingProblem, respond, runChecker, stopChild } from './consumer/browser.mjs';
import { CONTROL_TOKEN, ELEMENTS, PAGES, builtPageProblems, expectations, fixtureFiles, hasConsumer, hasLibrary, layerOrder, linkedCss, dropTokenProblem, missingTokens, tokenNames, viteConfig, withoutToken } from './consumer/coexistence.mjs';
import { exposed, expectedColour, interactionFiles, INTERACTION_PAGE, near } from './consumer/interactions.mjs';
import { nodeProblem, withTemp } from './consumer-smoke.mjs';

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
  // Physical sheet order is judged apart from layer precedence: the explicit statement keeps the layers right while the sheets are reversed.
  const statement = '@layer reset,cin.tokens,cin.components;';
  assert.deepEqual(builtPageProblems(page('layered-app-first'), `${statement}${reset}${lib}`), []);
  for (const [name, wrong] of [['layered-lib-first', `${statement}${reset}${lib}`], ['layered-app-first', `${statement}${lib}${reset}`], ['late-reset-layer', `${reset}${lib}`]]) assert.match(builtPageProblems(page(name), wrong).join(), /other import order/, name);
});

test('a missing custom property is detected explicitly, because a probe that uses it still computes a value', () => {
  assert.deepEqual(tokenNames('var(--cin-space-4, 1px) var(--cin-text-md)'), ['--cin-space-4', '--cin-text-md']);
  const values = { '--cin-space-4': '1rem', '--cin-text-md': ' ', '--cin-border-width': '' };
  assert.deepEqual(missingTokens(['--cin-space-4', '--cin-text-md', '--cin-border-width', '--cin-absent', '--cin-absent'], values), ['--cin-text-md', '--cin-border-width', '--cin-absent']);
  assert.deepEqual(missingTokens([CONTROL_TOKEN], {}), [CONTROL_TOKEN]);
  for (const el of Object.values(ELEMENTS)) for (const [, expr] of Object.values(el.library)) assert.ok(tokenNames(expr).length > 0, expr);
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

test('withoutToken removes one custom property declaration and nothing that merely references it or shares its prefix', () => {
  assert.equal(withoutToken('a{--cin-space-4: 1rem;--cin-space-40:2;--x:var(--cin-space-4)}', '--cin-space-4'), 'a{--cin-space-40:2;--x:var(--cin-space-4)}');
});

test('--drop-token is refused without --browser or with a malformed name, before any build', () => {
  for (const args of [['--drop-token', '--cin-space-4'], ['--browser', '--drop-token', 'space-4']]) {
    const r = spawnSync(process.execPath, [here('./consumer-smoke.mjs'), ...args], { env: { PATH: process.env.PATH, CIN_BROWSER_NODE_PATH: here('../node_modules') }, encoding: 'utf8' });
    assert.notEqual(r.status, 0); assert.match(r.stderr, /--drop-token <--cin-token-name> must be used together with --browser/); assert.doesNotMatch(r.stdout, /ok {2}built/);
  }
});

// Children for the shutdown tests: ones that exit on SIGTERM, ones that ignore it, and a bystander that must never be signalled.
const spawnNode = (code) => spawn(process.execPath, ['-e', code], { stdio: ['ignore', 'pipe', 'ignore'] });
const ready = (child) => new Promise((resolve) => child.stdout.once('data', resolve));
const gone = (pid) => { try { process.kill(pid, 0); return false; } catch { return true; } };
const STUBBORN = "process.on('SIGTERM', () => {}); console.log('ready'); setInterval(() => {}, 1000);";

test('stopChild ends a cooperative child with SIGTERM, a stubborn one with SIGKILL after the grace period, and ignores finished or unstarted children', async () => {
  const bystander = spawnNode('setInterval(() => {}, 1000)');
  try {
    const polite = spawnNode('console.log("ready"); setInterval(() => {}, 1000)'); await ready(polite); await stopChild(polite, 5000); assert.equal(polite.signalCode, 'SIGTERM');
    const stubborn = spawnNode(STUBBORN); await ready(stubborn); const start = Date.now(); await stopChild(stubborn, 300);
    assert.equal(stubborn.signalCode, 'SIGKILL'); assert.ok(Date.now() - start >= 250);
    const done = spawnNode(''); await new Promise((r) => done.once('exit', r)); await stopChild(done);
    const missing = spawn('/nonexistent/binary-for-test'); await new Promise((r) => missing.once('error', r)); await stopChild(missing); await stopChild(null);
    assert.equal(bystander.exitCode, null); assert.equal(bystander.signalCode, null, 'no other process is signalled');
  } finally { bystander.kill('SIGKILL'); }
});

test('runChecker reports success and failure, and always stops its child, on timeout and on interruption', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'cin-run-')); const script = (name, code) => { writeFileSync(join(dir, name), code); return join(dir, name); };
  const opts = { cwd: dir, env: { PATH: process.env.PATH }, timeoutMs: 20000, graceMs: 300 }; const cleanups = [];
  try {
    assert.deepEqual(await runChecker(script('ok.cjs', 'console.log("hello")'), [], { ...opts, cleanups }), { code: 0, output: 'hello\n' });
    assert.equal((await runChecker(script('bad.cjs', 'process.exit(3)'), [], { ...opts, cleanups })).code, 3);
    assert.deepEqual(cleanups, [], 'nothing stays registered after a normal run');
    // A checker that ignores SIGTERM and records its pid: both a timeout and an interruption must still end it (SIGKILL after the grace period).
    // Readiness is explicit: the checker writes `<nonce> <pid>` only AFTER installing its SIGTERM handler, and the file is removed before every run, so a stale file or a reused pid cannot satisfy the test.
    const stubborn = script('stubborn.cjs', STUBBORN + " require('fs').writeFileSync(__dirname + '/ready', process.argv[2] + ' ' + process.pid);");
    const start = async (nonce, extra) => { rmSync(join(dir, 'ready'), { force: true }); const run = runChecker(stubborn, [nonce], { ...opts, cleanups, ...extra }); run.catch(() => {}); let text = ''; for (let i = 0; i < 250 && !text.startsWith(nonce); i++) { await new Promise((r) => setTimeout(r, 20)); try { text = readFileSync(join(dir, 'ready'), 'utf8'); } catch { /* not ready yet */ } } assert.ok(text.startsWith(`${nonce} `), 'the checker signalled readiness'); return { run, pid: Number(text.split(' ')[1]) }; };
    const timed = await start('n1', { timeoutMs: 1500 }); await assert.rejects(timed.run, /timed out after 1\.5 s/);
    assert.ok(gone(timed.pid), 'the timed-out checker is dead'); assert.deepEqual(cleanups, []);
    const live = await start('n2'); assert.equal(cleanups.length, 1); await cleanups[0](); // what the SIGINT and SIGTERM handler does
    assert.ok(gone(live.pid), 'the interrupted checker is dead'); assert.equal((await live.run).code, 1); assert.deepEqual(cleanups, []);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('--drop-token needs the exact missing-token diagnostic and the expected checker exit code', () => {
  const line = (...missing) => `FAIL lib-only: button.paddingLeft the referenced token var(--cin-space-4) exists and is non-empty in the provider scope ${JSON.stringify({ missing })}`;
  assert.equal(dropTokenProblem(line('--cin-space-4'), 1, '--cin-space-4'), null);
  assert.match(dropTokenProblem(line('--cin-space-40'), 1, '--cin-space-4'), /no FAIL line reports --cin-space-4 as missing \(reported: --cin-space-40\)/, 'a longer name is not a match');
  assert.match(dropTokenProblem('FAIL something else {"--cin-space-4":""}', 1, '--cin-space-4'), /reported: nothing/, 'a token mentioned in other detail is not a report');
  assert.match(dropTokenProblem(line('--cin-space-4'), 2, '--cin-space-4'), /exited 2, expected 1/); assert.match(dropTokenProblem(line('--cin-space-4'), 0, '--cin-space-4'), /exited 0/);
});

test('Node preflight accepts jsdom\'s supported range and refuses anything else with an actionable message', () => {
  const range = '^22.22.2 || ^24.15.0 || >=26.0.0';
  for (const v of ['22.22.2', '22.23.0', '24.15.0', '24.24.0', '26.0.0', '27.1.0']) assert.equal(nodeProblem(v, range, '24.24.0'), null, v);
  for (const v of ['22.14.0', '22.22.1', '23.5.0', '24.14.9', '25.1.0']) assert.match(nodeProblem(v, range, '24.24.0'), /Node \S+ cannot run the jsdom render matrix .*nvm use.*24\.24\.0/, v);
});

test('the interactions page is one more built page with its own self-mounting app, and expected colours come from palette data', () => {
  const files = interactionFiles(); assert.deepEqual(Object.keys(files).sort(), ['interactions-app.js', 'interactions.html', 'interactions.js']);
  assert.match(files['interactions.js'], /import 'chromaframe\/styles.css';[\s\S]*import '.\/interactions-app.js';/); assert.doesNotMatch(files['interactions.js'], /mount\(/);
  assert.ok(!PAGES.includes(INTERACTION_PAGE) && hasLibrary(INTERACTION_PAGE) && !hasConsumer(INTERACTION_PAGE), 'it is not a coexistence page');
  assert.deepEqual(builtPageProblems(INTERACTION_PAGE, '@layer cin.tokens,cin.components;@layer cin.components{.cin-button{color:red}}'), []);
  const theme = { primitives: { a: { l: 0.5, c: 0.1, h: 120 } }, semantic: { dark: { 'color-x': { ref: 'a' } } } };
  assert.equal(expectedColour(theme, 'dark', 'color-x'), 'oklch(0.5 0.1 120)'); assert.throws(() => expectedColour(theme, 'light', 'color-x'));
  assert.ok(near([10, 20, 30, 255], [11, 18, 30, 255]) && !near([10, 20, 30, 255], [14, 20, 30, 255]) && !near(null, [0]) && !near([1, 2], [1, 2, 3]));
});

test('exposed() finds the part of an overlay outside the clip and safe sample points that avoid its edges, and refuses an overlay that is not outside', () => {
  const clip = { x: 20, y: 200, right: 300, bottom: 290 };
  const below = exposed({ x: 30, y: 280, right: 120, bottom: 350 }, clip); assert.deepEqual(below.slab, { x: 30, y: 290, right: 120, bottom: 350 });
  assert.deepEqual(below.points, [{ x: 35, y: 311 }, { x: 35, y: 329 }, { x: 115, y: 311 }, { x: 115, y: 329 }]);
  const right = exposed({ x: 244, y: 250, right: 756, bottom: 400 }, clip); assert.deepEqual(right.points, [{ x: 751, y: 303 }, { x: 751, y: 348 }], 'only the edge strip that lies in the exposed part');
  assert.equal(exposed({ x: 40, y: 210, right: 100, bottom: 250 }, clip), null, 'an overlay wholly inside the clip is not a valid fixture');
  assert.equal(exposed({ x: 40, y: 285, right: 100, bottom: 295 }, clip), null, 'a sliver is too thin to sample');
});
