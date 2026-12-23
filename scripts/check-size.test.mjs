import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { check, findException, parseNumstat } from './check-size.mjs';

// Hermetic environment: fixed PATH, no user or system git configuration, fixed identity.
Object.assign(process.env, {
  PATH: `${dirname(process.execPath)}:/usr/bin:/bin:/usr/sbin:/sbin`,
  GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@example.com', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@example.com',
});
const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), 'check-size.mjs');
const EXC = 'docs/governance/exceptions.md';

const sh = (cwd, ...args) => {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${r.stderr}`);
  return r.stdout;
};
const put = (d, file, content) => {
  mkdirSync(dirname(join(d, file)), { recursive: true });
  writeFileSync(join(d, file), content);
};
const commit = (d) => { sh(d, 'add', '-A'); sh(d, 'commit', '-q', '-m', 'c'); };
const lines = (n, tag = 'l') => Array.from({ length: n }, (_, i) => `${tag}${i}\n`).join('');
// A repository whose main branch holds `files`, with a feature branch checked out.
function repo(files = {}) {
  const d = mkdtempSync(join(tmpdir(), 'size-'));
  sh(d, 'init', '-q', '-b', 'main');
  put(d, 'README.md', 'x\n');
  for (const [f, c] of Object.entries(files)) put(d, f, c);
  commit(d);
  sh(d, 'checkout', '-q', '-b', 'feat');
  return d;
}
const run = (d, pr) => check({ cwd: d, base: 'main', head: 'HEAD', pr });
const row = (pr, size, approver = 'Owner') => `| PR #${pr} | ${size} | (a) | evidence | ${approver} | 2026-01-01 |`;
const table = (...rows) => `| PR / commit | Counted size | Category | Evidence | Approved by | Date |\n|---|---|---|---|---|---|\n${rows.join('\n')}\n`;

test('exactly 400 changed lines pass; 401 fail', () => {
  const d = repo();
  put(d, 'f.txt', lines(400));
  commit(d);
  assert.deepEqual([run(d).total, run(d).ok], [400, true]);
  put(d, 'f.txt', lines(401));
  commit(d);
  const r = run(d, 1);
  assert.deepEqual([r.total, r.ok], [401, false]);
  assert.match(r.problems[0], /exceed the cap of 400/);
});

test('additions and deletions both count', () => {
  const d = repo({ 'a.txt': lines(10), 'gone.txt': lines(4, 'g') });
  put(d, 'a.txt', lines(10).replace('l0\nl1\nl2\n', 'x\ny\nz\n'));
  sh(d, 'rm', '-q', 'gone.txt');
  commit(d);
  assert.equal(run(d).total, 3 + 3 + 4);
});

test('pure renames count 0; edited renames count only the edited lines', () => {
  const d = repo({ 'big.txt': lines(20, 'b'), 'p.txt': lines(20, 'p') });
  sh(d, 'mv', 'big.txt', 'big2.txt');
  commit(d);
  assert.equal(run(d).total, 0);
  sh(d, 'mv', 'p.txt', 'q.txt');
  put(d, 'q.txt', lines(20, 'p').replace('p0\n', 'changed\n'));
  commit(d);
  assert.equal(run(d).total, 2);
});

test('only the root package-lock.json is excluded', () => {
  const d = repo();
  put(d, 'package-lock.json', lines(1000));
  put(d, 'src.txt', lines(5));
  put(d, 'pkg/package-lock.json', lines(7));
  commit(d);
  const r = run(d);
  assert.equal(r.total, 12);
  assert.ok(!r.counted.some((e) => e.path === 'package-lock.json'));
});

test('binary files fail, even as the lockfile or with a valid exception record', () => {
  const d = repo();
  put(d, 'blob.bin', Buffer.from([0, 1, 2, 0]));
  commit(d);
  assert.deepEqual(run(d).binary, ['blob.bin']);
  assert.equal(run(d).ok, false);
  put(d, 'package-lock.json', Buffer.from([0, 1, 2, 0]));
  put(d, 'big.txt', lines(450));
  put(d, EXC, table(row(9, 9999)));
  commit(d);
  const r = run(d, 9);
  assert.equal(r.ok, false);
  assert.ok(r.binary.includes('package-lock.json'));
  assert.ok(r.problems.every((p) => /binary/.test(p)));
});

test('exception records: valid, missing, insufficient, no approver, exact PR number', () => {
  assert.equal(findException(table(row(12, '2,771 added lines, 0 deleted')), 12, 2000), true);
  assert.equal(findException(table(row(12, 500)), 12, 501), false, 'insufficient size');
  assert.equal(findException(table(row(12, 500, '')), 12, 450), false, 'empty approver');
  assert.equal(findException(table(), 12, 450), false, 'no row');
  assert.equal(findException('', 12, 450), false, 'no log');
  assert.equal(findException(table(row(12, 500)), 123, 450), false, '#12 must not authorize #123');
  assert.equal(findException(table(row(123, 500)), 12, 450), false, '#123 must not authorize #12');
  assert.equal(findException(table(row(12, 500)), undefined, 450), false, 'PR number required');
  assert.equal(findException(table(row(12, 500)), '1|2', 450), false, 'non-numeric PR number');
});

test('over the cap, the exception log at the head decides', () => {
  const d = repo();
  put(d, 'big.txt', lines(450));
  commit(d);
  assert.equal(run(d, 7).ok, false);
  put(d, EXC, table(row(7, 500)));
  commit(d);
  assert.equal(run(d, 7).ok, true);
  assert.equal(run(d, 70).ok, false);
  assert.equal(run(d).ok, false);
});

test('an unresolvable base, head or merge base fails closed', () => {
  const d = repo();
  put(d, 'f.txt', 'x\n');
  commit(d);
  assert.throws(() => check({ cwd: d, base: 'nope', head: 'HEAD' }), /merge-base failed/);
  assert.throws(() => check({ cwd: d, base: 'main', head: 'nope' }), /merge-base failed/);
  sh(d, 'checkout', '-q', '--orphan', 'other');
  put(d, 'o.txt', 'o\n');
  commit(d);
  assert.throws(() => check({ cwd: d, base: 'main', head: 'HEAD' }), /merge-base failed/);
});

test('NUL-delimited records: renames and unusual file names', () => {
  const parsed = parseNumstat(Buffer.from('1\t2\ta\tb c\nd.txt\0' + '0\t0\t\0old name\0new\tname\0' + '-\t-\tbin.dat\0'));
  assert.deepEqual(parsed.map((e) => e.path), ['a\tb c\nd.txt', 'new\tname', 'bin.dat']);
  assert.equal(parsed[2].added, null);
  assert.throws(() => parseNumstat(Buffer.from('0\t0\t\0only-old\0')), /truncated/);
  assert.throws(() => parseNumstat(Buffer.from('garbage\0')), /unparsable/);
  const d = repo();
  put(d, 'we ird\tna\nme é.txt', lines(3));
  commit(d);
  const r = run(d);
  assert.deepEqual([r.total, r.counted[0].path], [3, 'we ird\tna\nme é.txt']);
});

test('CLI exit codes: pass, fail, exception, bad arguments', () => {
  const d = repo();
  put(d, 'big.txt', lines(450));
  commit(d);
  const cli = (...args) => spawnSync(process.execPath, [SCRIPT, ...args], { cwd: d, encoding: 'utf8' });
  assert.equal(cli('--base', 'main', '--pr', '5').status, 1);
  assert.match(cli('--base', 'main', '--pr', '5').stderr, /size check FAILED/);
  put(d, EXC, table(row(5, 500)));
  commit(d);
  const ok = cli('--base', 'main', '--pr', '5');
  assert.equal(ok.status, 0);
  assert.match(ok.stdout, /total counted: 453/);
  for (const bad of [['--base', 'nope'], ['--base', 'main', '--pr', '1x'], ['--base', '--pr'], ['--base', 'main', '--other', 'x']]) {
    assert.equal(cli(...bad).status, 1, bad.join(' '));
  }
});
