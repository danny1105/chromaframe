import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { checkBuild, checkLive } from './check-pages.mjs';

const SHA = 'a'.repeat(40);
const INDEX = '<html><head><script type="module" src="/chromaframe/assets/i-1.js"></script><link rel="stylesheet" href="/chromaframe/assets/i-1.css"></head><body></body></html>';
const GOOD = { 'index.html': INDEX, 'build.json': JSON.stringify({ sha: SHA }), 'assets/i-1.js': 'console.log(1)', 'assets/i-1.css': '.cin-button{} .cin-select{} [data-cin-theme]{}' };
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
  assert.match(problems({ 'assets/i-1.css': '.x{}' }), /no \.cin-button/);
  assert.match(problems({ 'build.json': '{"sha":"nope"}' }), /build\.json has no commit sha/);
  assert.match(problems({ 'build.json': null }), /build\.json is missing/);
  assert.match(problems({}, 'chromaframe'), /is not \/<name>\//);
});

const site = (over = {}) => {
  const files = { 'build.json': [JSON.stringify({ sha: SHA }), 'application/json'], 'index.html': [INDEX, 'text/html'], 'chromaframe/assets/i-1.js': ['x', 'text/javascript'], 'chromaframe/assets/i-1.css': ['y', 'text/css'], ...over };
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
const opts = (s) => ({ fetch: s.fetch, delayMs: 0, sleep: async () => {}, attempts: 3 });

test('live check passes when build.json, index.html and every asset match, and cache-busts its requests', async () => {
  const s = site();
  assert.equal(await checkLive(URL_, SHA, HASH, opts(s)), 1);
  assert.deepEqual(s.log, ['build.json', 'index.html', 'assets/i-1.js', 'assets/i-1.css']);
});

test('live check retries through a publication delay, then succeeds', async () => {
  let n = 0;
  const s = site({ 'build.json': () => (++n < 3 ? new Response('', { status: 404 }) : new Response(JSON.stringify({ sha: SHA }))) });
  assert.equal(await checkLive(URL_, SHA, HASH, opts(s)), 3);
});

test('live check gives up after the bounded attempts and says why', async () => {
  await assert.rejects(checkLive(URL_, SHA, HASH, opts(site({ 'build.json': [JSON.stringify({ sha: 'b'.repeat(40) }), 'application/json'] }))), /after 3 attempts: build\.json serves b+, expected a+/);
  await assert.rejects(checkLive(URL_, SHA, HASH, opts(site({ 'index.html': [INDEX + ' ', 'text/html'] }))), /index\.html is not the one that was built/);
  await assert.rejects(checkLive(URL_, SHA, HASH, opts(site({ 'chromaframe/assets/i-1.js': ['x', 'text/html'] }))), /content-type text\/html/);
  await assert.rejects(checkLive(URL_, SHA, HASH, opts(site({ 'chromaframe/assets/i-1.css': ['', 'text/css'] }))), /is empty/);
});
