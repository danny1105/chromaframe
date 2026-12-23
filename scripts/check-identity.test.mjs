// Tests for scripts/check-identity.mjs. Temporary Git repositories and a fake `ssh`; no network. Run: node --test scripts/
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { checkCommits, checkDestination, checkSsh, parseRecords, parseRemoteUrl, verifyPush } from './check-identity.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const tmp = mkdtempSync(join(tmpdir(), 'cf-identity-'));
const SYS_PATH = `${dirname(process.execPath)}:/usr/bin:/bin:/usr/sbin:/sbin`; // hermetic PATH (also avoids unreadable PATH entries)
const OK = { an: 'danny1105', ae: 'danny1105@users.noreply.github.com' };
const ZERO = '0'.repeat(40);
const GOOD_URL = 'git@github.com-test:danny1105/chromaframe.git';

// Fake ssh: greeting modes for `ssh -T`, and a git transport shim (git-receive-pack against $FAKE_BARE).
const bin = join(tmp, 'bin');
mkdirSync(bin);
const fakeSsh = join(bin, 'ssh');
writeFileSync(fakeSsh, `#!/bin/sh
for last; do :; done
case "$last" in git-receive-pack*|git-upload-pack*) exec \${last%% *} "$FAKE_BARE";; esac
[ "$1" = -G ] && { echo "hostname \${FAKE_SSH_HOSTNAME:-github.com}"; exit 0; }
echo "$@" >> "$FAKE_SSH_LOG"
hi() { echo "Hi $1! You've successfully authenticated, but GitHub does not provide shell access." >&2; }
case "$FAKE_SSH_MODE" in
  ok) hi danny1105; exit 1;;
  other) hi someone-else; exit 1;;
  similar) hi danny11050; exit 1;;
  badstatus) hi danny1105; exit 7;;
  malformed) echo "Welcome to somewhere" >&2; exit 1;;
  timeout) exec sleep 30;;
  denied) echo "git@h: Permission denied (publickey)." >&2; exit 255;;
  hostkey) echo "Host key verification failed." >&2; exit 255;;
  unknownhost) echo "ssh: Could not resolve hostname h" >&2; exit 255;;
  *) echo boom >&2; exit 2;;
esac
`, { mode: 0o755 });
const log = join(tmp, 'ssh.log');
const envFor = (mode, extra = {}) => ({ ...process.env, PATH: `${bin}:${SYS_PATH}`, FAKE_SSH_MODE: mode, FAKE_SSH_LOG: log, CHECK_IDENTITY_SSH_TIMEOUT_MS: '400', ...extra });

const sh = (cmd, args, opts = {}) => spawnSync(cmd, args, { encoding: 'utf8', ...opts, env: opts.env ?? { ...process.env, PATH: SYS_PATH } });
let n = 0;
function repo(bare = false) {
  const dir = join(tmp, `r${n++}`);
  mkdirSync(dir);
  sh('git', ['init', '-q', '-b', 'main', ...(bare ? ['--bare'] : []), dir]);
  return dir;
}
function commit(dir, id = OK, committer = OK, msg = `c${n++}`) {
  const env = { ...process.env, PATH: SYS_PATH, GIT_AUTHOR_NAME: id.an, GIT_AUTHOR_EMAIL: id.ae, GIT_COMMITTER_NAME: committer.an, GIT_COMMITTER_EMAIL: committer.ae };
  const r = sh('git', ['commit', '-q', '--allow-empty', '--no-gpg-sign', '-m', msg], { cwd: dir, env });
  assert.equal(r.status, 0, r.stderr);
  return sh('git', ['rev-parse', 'HEAD'], { cwd: dir }).stdout.trim();
}
const rec = (local, remote = ZERO, ref = 'refs/heads/main') => `refs/heads/main ${local} ${ref} ${remote}\n`;
const check = (dir, text, name = 'origin') => checkCommits(parseRecords(text), name, dir, { ...process.env, PATH: SYS_PATH });

test('parseRemoteUrl accepts SSH forms and aliases, rejects everything else', () => {
  assert.deepEqual(parseRemoteUrl(GOOD_URL), { host: 'github.com-test', port: undefined, owner: 'danny1105', repo: 'chromaframe' });
  assert.deepEqual(parseRemoteUrl('ssh://git@github.com:22/danny1105/chromaframe'), { host: 'github.com', port: '22', owner: 'danny1105', repo: 'chromaframe' });
  for (const bad of ['https://github.com/danny1105/chromaframe.git', 'git://github.com/danny1105/chromaframe', 'file:///tmp/x.git', '/tmp/x.git',
    'ssh://root@github.com/danny1105/chromaframe', 'git@github.com:chromaframe', 'git@github.com:a/b/c', 'git@-oProxyCommand=x:a/b', 'git@host:danny1105/chromaframe;id', '']) {
    assert.ok(parseRemoteUrl(bad).error, `should reject ${bad}`);
  }
});

test('checkDestination requires exactly danny1105/chromaframe', () => {
  assert.equal(checkDestination(parseRemoteUrl(GOOD_URL)), null);
  assert.match(checkDestination(parseRemoteUrl('git@h:other/chromaframe.git')), /expected 'danny1105\/chromaframe'/);
  assert.match(checkDestination(parseRemoteUrl('git@h:danny1105/other.git')), /expected/);
  assert.match(checkDestination(parseRemoteUrl('git@h:Danny1105/chromaframe.git')), /expected/);
});

test('checkSsh: GitHub greeting with exit status 1 is success; everything else fails closed', () => {
  const p = parseRemoteUrl(GOOD_URL);
  assert.equal(checkSsh(p, envFor('ok')), null);
  assert.match(checkSsh(p, envFor('other')), /as 'someone-else'/);
  assert.match(checkSsh(p, envFor('similar')), /as 'danny11050'/);
  assert.match(checkSsh(p, envFor('badstatus')), /status 7/);
  assert.match(checkSsh(p, envFor('malformed')), /no recognized GitHub greeting/);
  assert.match(checkSsh(p, envFor('timeout')), /timed out/);
  assert.match(checkSsh(p, envFor('denied')), /no accepted SSH credential/);
  assert.match(checkSsh(p, envFor('hostkey')), /host key verification failed/);
  assert.match(checkSsh(p, envFor('unknownhost')), /unknown host/);
  assert.match(checkSsh(p, envFor('fail')), /no recognized GitHub greeting/);
  assert.match(checkSsh(p, { ...envFor('ok'), PATH: '/nonexistent-dir' }), /could not execute ssh/);
  assert.match(checkSsh(p, envFor('ok', { FAKE_SSH_HOSTNAME: 'evil.example.com' })), /does not resolve to GitHub \(got 'evil\.example\.com'\)/);
  assert.equal(checkSsh(p, envFor('ok', { FAKE_SSH_HOSTNAME: 'ssh.github.com' })), null);
});

test('ssh is invoked non-interactively, without disabling host-key checks', () => {
  writeFileSync(log, '');
  checkSsh(parseRemoteUrl('ssh://git@github.com-test:2222/danny1105/chromaframe'), envFor('ok'));
  const line = readFileSync(log, 'utf8').trim();
  assert.match(line, /^-T -o BatchMode=yes -o ConnectTimeout=10 -p 2222 -- git@github\.com-test$/);
  assert.doesNotMatch(line, /StrictHostKeyChecking|UserKnownHostsFile/);
});

test('commits: single, multiple, wrong author, wrong committer, earlier bad commit', () => {
  const dir = repo();
  const base = commit(dir);
  const good = commit(dir);
  assert.deepEqual(check(dir, rec(good, base)), []);
  const badAuthor = commit(dir, { an: 'Someone', ae: 'a@example.org' });
  const badCommitter = commit(dir, OK, { an: 'danny1105', ae: 'danny1105@users.noreply.github.com.evil' });
  const tip = commit(dir);
  const problems = check(dir, rec(tip, good));
  assert.equal(problems.length, 2);
  assert.match(problems.find((p) => p.includes(badAuthor.slice(0, 12))), /author 'Someone <a@example.org>'/);
  assert.match(problems.find((p) => p.includes(badCommitter.slice(0, 12))), /committer/);
});

test('commits: name or email differing in case or by a suffix is rejected', () => {
  const dir = repo();
  const base = commit(dir);
  commit(dir, { an: 'Danny1105', ae: OK.ae });
  assert.equal(check(dir, rec(sh('git', ['rev-parse', 'HEAD'], { cwd: dir }).stdout.trim(), base)).length, 1);
});

test('commits: multiple ref updates, new branch, tags, deletions', () => {
  const dir = repo();
  const base = commit(dir);
  const good = commit(dir);
  const bad = commit(dir, { an: 'x', ae: 'x@x' });
  const two = rec(good, base) + rec(bad, good, 'refs/heads/other');
  assert.equal(check(dir, two).length, 1);
  assert.equal(check(dir, rec(good, ZERO, 'refs/heads/new')).length, 0, 'history up to good is clean');
  assert.equal(check(dir, rec(bad, ZERO, 'refs/heads/new')).length, 1, 'new branch inspects every unpushed commit');
  assert.equal(check(dir, `(delete) ${ZERO} refs/heads/old ${good}\n`).length, 0);
  assert.equal(check(dir, `refs/tags/v1 ${good} refs/tags/v1 ${ZERO}\n`).length, 0);
  assert.match(check(dir, rec(good, ZERO, 'refs/notes/x'))[0], /unsupported remote ref/);
  assert.match(check(dir, rec(good, ZERO, 'refs/pull/1/head'))[0], /unsupported remote ref/);
});

test('commits: merge commits expose commits on the merged side branch', () => {
  const dir = repo();
  const base = commit(dir);
  sh('git', ['checkout', '-q', '-b', 'side'], { cwd: dir });
  const bad = commit(dir, { an: 'x', ae: 'x@x' });
  sh('git', ['checkout', '-q', 'main'], { cwd: dir });
  commit(dir);
  const env = { ...process.env, PATH: SYS_PATH, GIT_AUTHOR_NAME: OK.an, GIT_AUTHOR_EMAIL: OK.ae, GIT_COMMITTER_NAME: OK.an, GIT_COMMITTER_EMAIL: OK.ae };
  assert.equal(sh('git', ['merge', '-q', '--no-ff', '--no-gpg-sign', '-m', 'merge', 'side'], { cwd: dir, env }).status, 0);
  const tip = sh('git', ['rev-parse', 'HEAD'], { cwd: dir }).stdout.trim();
  const problems = check(dir, rec(tip, base));
  assert.equal(problems.length, 1);
  assert.ok(problems[0].includes(bad.slice(0, 12)));
});

test('commits: force-push inspects the replacement commits', () => {
  const dir = repo();
  const base = commit(dir);
  const old = commit(dir);
  sh('git', ['reset', '-q', '--hard', base], { cwd: dir });
  const replacement = commit(dir, { an: 'x', ae: 'x@x' });
  assert.equal(check(dir, rec(replacement, old)).length, 1);
});

test('commits: unavailable or invalid objects and malformed records fail closed', () => {
  const dir = repo();
  const good = commit(dir);
  const missing = 'a'.repeat(40);
  assert.match(check(dir, rec(missing, good))[0], /cannot determine/);
  assert.match(check(dir, rec(good, missing))[0], /cannot determine/);
  assert.throws(() => parseRecords('refs/heads/main nothex refs/heads/main 0\n'), /malformed/);
  assert.throws(() => parseRecords('only three fields here\n'), /malformed/);
  assert.match(verifyPush({ remoteName: 'origin', url: GOOD_URL, stdin: 'garbage\n', cwd: dir, env: envFor('ok') })[0], /malformed/);
});

test('verifyPush stops at destination and ssh failures before inspecting commits', () => {
  const dir = repo();
  const good = commit(dir);
  const input = { remoteName: 'origin', stdin: rec(good), cwd: dir };
  assert.deepEqual(verifyPush({ ...input, url: GOOD_URL, env: envFor('ok') }), []);
  assert.match(verifyPush({ ...input, url: 'git@h:danny1105/other.git', env: envFor('ok') })[0], /destination repository/);
  assert.match(verifyPush({ ...input, url: 'https://github.com/danny1105/chromaframe', env: envFor('ok') })[0], /not a supported SSH form/);
  assert.match(verifyPush({ ...input, url: GOOD_URL, env: envFor('other') })[0], /as 'someone-else'/);
});

// End to end: real `git push` invoking a copy of the tracked hook through core.hooksPath.
const proj = join(tmp, 'proj');
mkdirSync(join(proj, '.githooks'), { recursive: true });
mkdirSync(join(proj, 'scripts'));
writeFileSync(join(proj, '.githooks/pre-push'), readFileSync(join(root, '.githooks/pre-push')), { mode: 0o755 });
copyFileSync(join(here, 'check-identity.mjs'), join(proj, 'scripts/check-identity.mjs'));

function pushScenario({ url = GOOD_URL, mode = 'ok', badCommit = false }) {
  const bare = repo(true);
  const work = repo();
  sh('git', ['config', 'core.hooksPath', join(proj, '.githooks')], { cwd: work });
  sh('git', ['remote', 'add', 'origin', typeof url === 'function' ? url(bare) : url], { cwd: work });
  commit(work);
  if (badCommit) commit(work, OK, { an: 'corp', ae: 'corp@example.com' });
  const env = envFor(mode, { FAKE_BARE: bare, GIT_SSH_COMMAND: fakeSsh, CHECK_IDENTITY_SSH_TIMEOUT_MS: '5000' });
  const r = sh('git', ['push', 'origin', 'main'], { cwd: work, env });
  const remoteHasMain = sh('git', ['rev-parse', '--verify', '--quiet', 'refs/heads/main'], { cwd: bare }).status === 0;
  return { r, remoteHasMain };
}

test('e2e: git runs the pre-push hook; a correct push succeeds', () => {
  const { r, remoteHasMain } = pushScenario({});
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stderr, /identity check passed/);
  assert.ok(remoteHasMain);
});

test('e2e: rejected pushes are blocked and nothing reaches the remote', () => {
  for (const [name, opts, message] of [
    ['wrong account', { mode: 'other' }, /as 'someone-else'/],
    ['wrong repository', { url: 'git@github.com-test:danny1105/other.git' }, /destination repository/],
    ['unsupported transport', { url: (bare) => `file://${bare}` }, /not a supported SSH form/],
    ['wrong committer', { badCommit: true }, /committer 'corp <corp@example.com>'/],
    ['ssh failure', { mode: 'fail' }, /no recognized GitHub greeting/],
  ]) {
    const { r, remoteHasMain } = pushScenario(opts);
    assert.notEqual(r.status, 0, `${name}: push should fail`);
    assert.match(r.stderr, message, name);
    assert.match(r.stderr, /identity check FAILED/, name);
    assert.equal(remoteHasMain, false, `${name}: remote must stay empty`);
  }
});

test('the tracked hook has the executable mode', () => {
  assert.ok(statSync(join(root, '.githooks/pre-push')).mode & 0o111, 'run: chmod +x .githooks/pre-push');
});

test('the guard still runs (and fails closed) when invoked through a symlinked path', () => {
  const link = join(tmp, 'link');
  symlinkSync(proj, link);
  const r = sh('node', [join(link, 'scripts/check-identity.mjs'), '--hook', 'origin', 'https://example.com/x.git'], { input: '', env: envFor('ok') });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /identity check FAILED/);
});

test('hook mode fails closed even if the entry-point path comparison would not match', () => {
  const script = join(proj, 'scripts/check-identity.mjs');
  const r = sh('node', ['--input-type=module', '-e', 'await import(process.env.SCRIPT)', join(root, 'package.json'), '--hook', 'origin', 'https://example.com/x.git'], { input: '', env: envFor('ok', { SCRIPT: pathToFileURL(script).href }) });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /identity check FAILED/);
});
