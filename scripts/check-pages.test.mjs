import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { REQUIRED_CSS, checkBuild, checkLive, isNewer } from './check-pages.mjs';

const SHA = 'a'.repeat(40);
const INDEX = '<html><head><script type="module" src="/chromaframe/assets/i-1.js"></script><link rel="stylesheet" href="/chromaframe/assets/i-1.css"></head><body></body></html>';
const GOOD = { 'index.html': INDEX, 'build.json': JSON.stringify({ sha: SHA }), 'assets/i-1.js': 'console.log(1)', 'assets/i-1.css': REQUIRED_CSS.map(([sample]) => sample).join('\n') };
const build = (over = {}) => {
  const dir = mkdtempSync(join(tmpdir(), 'pages-'));
  for (const [rel, text] of Object.entries({ ...GOOD, ...over })) if (text !== null) { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), text); }
  return dir;
};
const problems = (over, base = '/chromaframe/') => checkBuild(build(over), base).problems.join('\n');

test('a clean build under the right base has no problems and reports the hash of its index', () => {
  const r = checkBuild(build(), '/chromaframe/');
  assert.deepEqual(r.problems, []);
  assert.match(r.indexSha256, /^[0-9a-f]{64}$/);
});

test('unintended files, source maps, private material and wrong paths are rejected', () => {
  assert.match(problems({ 'assets/i-1.js.map': '{}' }), /i-1\.js\.map: not a publishable file/);
  assert.match(problems({ 'src/App.tsx': 'x' }), /src\/App\.tsx: not a publishable file/);
  assert.match(problems({ '.env': 'K=1' }), /\.env: not a publishable file/);
  assert.match(problems({ 'notes.txt': 'x' }), /notes\.txt/);
  assert.match(problems({ 'assets/i-1.js': '//# sourceMappingURL=i-1.js.map' }), /source map reference/);
  assert.match(problems({ 'assets/i-1.js': 'var p="/Users/someone/x"' }), /local path/);
  assert.match(problems({ 'assets/i-1.js': 'var e="someone@example.com"' }), /email address/);
  assert.match(problems({ 'assets/i-1.js': 'var t="ghp_' + 'a'.repeat(30) + '"' }), /token/);
  assert.match(problems({}, '/other/'), /does not start with \/other\//);
  assert.match(problems({ 'assets/i-1.css': null }), /i-1\.css is not in the build/);
  assert.match(problems({ 'build.json': '{"sha":"nope"}' }), /build\.json has no commit sha/);
  assert.match(problems({ 'build.json': null }), /build\.json is missing/);
  assert.match(problems({}, 'chromaframe'), /is not \/<name>\//);
});

const site = (over = {}) => {
  const files = { 'build.json': [JSON.stringify({ sha: SHA }), 'application/json'], '': [INDEX, 'text/html'], 'index.html': [INDEX, 'text/html'], 'chromaframe/assets/i-1.js': ['x', 'text/javascript'], 'chromaframe/assets/i-1.css': ['y', 'text/css'], ...over };
  const log = [];
  const fetch = async (url) => {
    const path = new URL(url).pathname.replace(/^\/chromaframe\//, '');
    log.push(path);
    const hit = files[path] ?? files[`chromaframe/${path}`];
    return typeof hit === 'function' ? hit() : hit ? new Response(hit[0], { headers: { 'content-type': hit[1] } }) : new Response('', { status: 404 });
  };
  return { fetch, log };
};
const URL_ = 'https://x.github.io/chromaframe/';
const HASH = checkBuild(build(), '/chromaframe/').indexSha256;
const OTHER = 'b'.repeat(40);
const opts = (s, newer = async () => false) => ({ fetch: s.fetch, newer, delayMs: 0, sleep: async () => {}, attempts: 3 });
const other = { 'build.json': [JSON.stringify({ sha: OTHER }), 'application/json'] };

test('every required CSS selector is needed: Pitlane, its dark mode, the tokens and each component, Dialog included', () => {
  const css = (without) => REQUIRED_CSS.filter(([sample]) => sample !== without).map(([sample]) => sample).join('\n');
  for (const [sample] of REQUIRED_CSS) assert.match(problems({ 'assets/i-1.css': css(sample) }), new RegExp(`no ${sample.replace(/[{:].*$/, '').replace(/[.[\]=]/g, '\\$&')} rule`), sample);
  assert.match(problems({ 'assets/i-1.css': '.cin-dialog-overlay{} .cin-dialog-modal{} .cin-select__trigger{}' }), /no \.cin-dialog rule/); // a longer class name is not the class
  assert.match(problems({ 'assets/i-1.css': css('[data-cin-theme=pitlane]{}') }), /no \[data-cin-theme=pitlane\] rule/); // the dark-mode selector does not stand in for the theme
  assert.deepEqual(checkBuild(build({ 'assets/i-1.css': `[data-cin-theme="pitlane"]{} ${css('[data-cin-theme=pitlane]{}')}` }), '/chromaframe/').problems, []); // quoted selectors still count
});

test('live check passes when build.json, the root, index.html and every asset match, and cache-busts its requests', async () => {
  const s = site();
  assert.deepEqual(await checkLive(URL_, SHA, HASH, opts(s)), { attempt: 1 });
  assert.deepEqual(s.log, ['build.json', '', 'index.html', 'assets/i-1.js', 'assets/i-1.css']);
});

test('live check retries through a publication delay, then succeeds', async () => {
  let n = 0;
  const s = site({ 'build.json': () => (++n < 3 ? new Response('', { status: 404 }) : new Response(JSON.stringify({ sha: SHA }))) });
  assert.deepEqual(await checkLive(URL_, SHA, HASH, opts(s)), { attempt: 3 });
});

test('live check gives up after the bounded attempts and says why', async () => {
  await assert.rejects(checkLive(URL_, SHA, HASH, opts(site(other))), /after 3 attempts: build\.json serves b+, expected a+/); // a different commit that is not newer
  await assert.rejects(checkLive(URL_, SHA, HASH, opts(site({ 'index.html': [INDEX + ' ', 'text/html'] }))), /index\.html is not the document that was built/);
  await assert.rejects(checkLive(URL_, SHA, HASH, opts(site({ '': [INDEX + ' ', 'text/html'] }))), /site root is not the document that was built/);
  await assert.rejects(checkLive(URL_, SHA, HASH, opts(site({ 'chromaframe/assets/i-1.js': ['x', 'text/html'] }))), /content-type text\/html/);
  await assert.rejects(checkLive(URL_, SHA, HASH, opts(site({ 'chromaframe/assets/i-1.css': ['', 'text/css'] }))), /is empty/);
});

test('a newer deployment replacing this one is a success, not a failure; only commits GitHub says are ahead count', async () => {
  const asked = [];
  const newer = async (sha, live) => { asked.push([sha, live]); return true; };
  assert.deepEqual(await checkLive(URL_, SHA, HASH, opts(site(other), newer)), { attempt: 1, superseded: OTHER });
  assert.deepEqual(asked, [[SHA, OTHER]]);
  let n = 0; // publication delay: the previous deployment is still live, then ours appears
  const delayed = site({ 'build.json': () => new Response(JSON.stringify({ sha: ++n < 3 ? OTHER : SHA })) });
  assert.deepEqual(await checkLive(URL_, SHA, HASH, opts(delayed)), { attempt: 3 });
});

test('supersession does not excuse a broken current deployment', async () => {
  await assert.rejects(checkLive(URL_, SHA, HASH, opts(site({ 'chromaframe/assets/i-1.js': ['x', 'text/html'] }), async () => true)), /content-type text\/html/);
});

test('isNewer asks GitHub to compare the two commits and trusts only "ahead"', async () => {
  const run = (out) => async (cmd, args) => { if (out instanceof Error) throw out; assert.equal(cmd, 'gh'); assert.match(args[1], new RegExp(`/compare/${SHA}\\.\\.\\.${OTHER}$`)); return { stdout: `${out}\n` }; };
  assert.equal(await isNewer(SHA, OTHER, run('ahead')), true);
  for (const status of ['behind', 'identical', 'diverged']) assert.equal(await isNewer(SHA, OTHER, run(status)), false);
  assert.equal(await isNewer(SHA, OTHER, run(new Error('api down'))), false);
  assert.equal(await isNewer(SHA, 'not-a-sha; rm', run('ahead')), false); // never reaches the API
});
