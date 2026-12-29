// Tests for .github/workflows/attribution.yml (ADR 0004 section 3b): the workflow's own shell blocks are extracted and executed.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const workflow = readFileSync(join(root, '.github/workflows/attribution.yml'), 'utf8');
const ci = readFileSync(join(root, '.github/workflows/ci.yml'), 'utf8');
const checker = join(root, 'scripts/check-attribution.mjs');
const PATH = `${dirname(process.execPath)}:/usr/bin:/bin:/usr/sbin:/sbin`;
const env = { PATH, HOME: tmpdir() };
const ZERO = '0'.repeat(40);

// Built from parts so this file never carries a prohibited signature verbatim.
const footer = `${String.fromCodePoint(0x1f916)} Generated with ${'Claude'} Code`;

// The `run:` block of a named step, exactly as the workflow has it.
const block = (name) => {
  const lines = workflow.split('\n'); const at = lines.findIndex((l) => l.includes(`- name: ${name}`));
  assert.ok(at >= 0, `step ${name}`);
  const run = lines.findIndex((l, i) => i > at && /^\s+run: \|$/.test(l));
  const out = []; for (let i = run + 1; i < lines.length && (lines[i].startsWith('          ') || lines[i] === ''); i++) out.push(lines[i].slice(10));
  return out.join('\n');
};

// A sandbox with sibling `trusted/` (the real checker) and `pr/` (an untrusted repository), as the workflow lays them out.
function sandbox(fn, { prChecker } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'attr-wf-'));
  try {
    mkdirSync(join(dir, 'trusted/scripts'), { recursive: true }); mkdirSync(join(dir, 'pr/scripts'), { recursive: true }); mkdirSync(join(dir, 'tmp'));
    copyFileSync(checker, join(dir, 'trusted/scripts/check-attribution.mjs'));
    if (prChecker) writeFileSync(join(dir, 'pr/scripts/check-attribution.mjs'), prChecker);
    const sh = (cmd, cwd, extra = {}) => spawnSync('sh', ['-c', cmd], { cwd: join(dir, cwd), encoding: 'utf8', env: { ...env, ...extra } });
    const git = (...a) => spawnSync('git', ['-c', 'user.name=T', '-c', 'user.email=t@example.org', ...a], { cwd: join(dir, 'pr'), encoding: 'utf8', env });
    git('init', '-q');
    const commit = (message, files = {}) => { for (const [f, c] of Object.entries(files)) writeFileSync(join(dir, 'pr', f), c); git('add', '.'); git('commit', '-q', '--allow-empty', '-m', message); return git('rev-parse', 'HEAD').stdout.trim(); };
    const step = (name, extra) => sh(block(name), 'pr', { CHECK: '../trusted/scripts/check-attribution.mjs', RUNNER_TEMP: join(dir, 'tmp'), ...extra });
    return fn({ dir, sh, git, commit, step });
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

test('workflow shape: read-only, no pull_request_target, pinned first-party actions, stable job name, no untrusted ${{ }} in run blocks', () => {
  assert.doesNotMatch(workflow, /pull_request_target/);
  assert.match(workflow, /^permissions:\n  contents: read\n/m);
  assert.equal(workflow.match(/permissions:/g).length, 1, 'no job-level permission widening');
  assert.match(workflow, /^ {2}attribution:\n {4}name: attribution$/m);
  for (const type of ['opened', 'edited', 'synchronize', 'reopened']) assert.match(workflow, new RegExp(`types: \\[[^\\]]*${type}`));
  assert.match(workflow, /push:\n {4}branches: \[main\]/);
  assert.match(workflow, /cancel-in-progress: \$\{\{ github\.event_name == 'pull_request' \}\}/);
  assert.match(workflow, /push-\{0\}', github\.sha/, 'push groups are per commit, so no push check is cancelled');
  const uses = [...workflow.matchAll(/uses: (\S+) # (.*)/g)].map((m) => m[1]);
  assert.ok(uses.length >= 3);
  for (const use of uses) { assert.match(use, /^actions\/(checkout|setup-node)@[0-9a-f]{40}$/); assert.ok(ci.includes(`uses: ${use}`), `${use} is already used and approved in ci.yml`); }
  let inRun = false;
  for (const line of workflow.split('\n')) {
    if (/^\s+run: \|$/.test(line)) { inRun = true; continue; }
    if (inRun && !line.startsWith('          ') && line !== '') inRun = false;
    assert.ok(!(inRun && line.includes('${{')), `no expression inside a run block: ${line}`);
  }
  assert.match(workflow, /path: trusted/); assert.match(workflow, /path: pr/);
  assert.equal(workflow.match(/working-directory: pr/g).length, 4);
  assert.doesNotMatch(workflow, /npm |npx /, 'nothing from the PR checkout is installed or built');
});

test('titles and descriptions: clean passes, prohibited fails, shell metacharacters and multiline text are inert', () => sandbox(({ dir, step }) => {
  const nasty = 'Fix `touch pwned` $(touch pwned2) "quoted" \'single\' ; echo injected > pwned4 && echo $HOME \\n | cat\nsecond line with %s and %d\n\n- bullet';
  const ok = step('Check title and description', { PR_TITLE: 'E04-S11a: pack $(touch pwned3) `x`', PR_BODY: nasty });
  assert.equal(ok.status, 0, ok.stderr);
  for (const f of ['pwned', 'pwned2', 'pwned3', 'pwned4']) assert.ok(!existsSync(join(dir, 'pr', f)), `${f} must not exist`);
  assert.equal(readFileSync(join(dir, 'tmp/body.txt'), 'utf8'), nasty, 'the description is written byte for byte');
  assert.equal(step('Check title and description', { PR_TITLE: 'ok', PR_BODY: '' }).status, 0, 'an empty description is fine');
  const badBody = step('Check title and description', { PR_TITLE: 'ok', PR_BODY: `Summary\n\n${nasty}\n\n${footer}` });
  assert.equal(badBody.status, 1); assert.match(badBody.stderr, /PR description/);
  const badTitle = step('Check title and description', { PR_TITLE: `${footer}`, PR_BODY: 'fine' });
  assert.equal(badTitle.status, 1);
}));

test('pull request commits: a prohibited message anywhere in the range fails; invalid, missing or option-like ranges fail closed', () => sandbox(({ commit, step }) => {
  const base = commit('base');
  commit('one'); const bad = commit(`two\n\n${footer}`); const head = commit('three');
  const name = 'Check commit messages (pull request)';
  const failed = step(name, { BASE_SHA: base, HEAD_SHA: head });
  assert.equal(failed.status, 1, 'the earlier bad commit is found even though the tip is clean'); assert.match(failed.stderr, new RegExp(bad.slice(0, 9)));
  assert.equal(step(name, { BASE_SHA: bad, HEAD_SHA: head }).status, 0, 'a range after the bad commit is clean');
  assert.equal(step(name, { BASE_SHA: '', HEAD_SHA: head }).status, 1);
  assert.equal(step(name, { BASE_SHA: 'main', HEAD_SHA: head }).status, 1, 'only exact SHAs are accepted');
  assert.equal(step(name, { BASE_SHA: 'a'.repeat(40), HEAD_SHA: head }).status, 1, 'a well-formed but missing commit fails');
  const flag = spawnSync(process.execPath, [checker, '--range', '--output=x'], { cwd: dirname(checker), encoding: 'utf8', env });
  assert.equal(flag.status, 1); assert.match(flag.stderr, /looks like an option/);
}));

test('push to main: a multi-commit push checks every commit; initial and unreachable previous tips are explicit', () => sandbox(({ commit, step }) => {
  const name = 'Check commit messages (push to main)';
  const floor = commit('floor'); const before = commit('before');
  commit(`middle\n\nCo-authored-by: ${'Claude'} <noreply@${'anthropic'}.com>`); const after = commit('tip');
  const run = (extra) => step(name, { FLOOR: floor, ...extra });
  const multi = run({ BEFORE: before, AFTER: after });
  assert.equal(multi.status, 1, 'the middle commit is found, not only the tip'); assert.match(multi.stderr, /co-authored-by/i);
  const clean = commit('later'); assert.equal(run({ BEFORE: after, AFTER: clean }).status, 0, 'history before the previous tip is not checked');
  assert.equal(run({ BEFORE: ZERO, AFTER: after }).status, 1, 'initial push: the floor is the lower bound and the middle commit is found');
  assert.equal(run({ BEFORE: ZERO, AFTER: before }).status, 0, 'initial push below the bad commit is clean');
  const missing = run({ BEFORE: 'b'.repeat(40), AFTER: after });
  assert.equal(missing.status, 1); assert.match(missing.stdout + missing.stderr, /not falling back/);
  assert.equal(run({ BEFORE: 'nonsense', AFTER: after }).status, 1);
  assert.equal(run({ BEFORE: before, AFTER: '' }).status, 1);
  assert.equal(step(name, { FLOOR: 'c'.repeat(40), BEFORE: ZERO, AFTER: after }).status, 1, 'initial push without the floor in its history fails closed');
}));

test('committed content: prohibited content anywhere in the tree fails, on the exact SHA', () => sandbox(({ commit, step }) => {
  const clean = commit('clean', { 'a.md': 'fine\n' }); const bad = commit('bad', { 'docs.md': `notes\n${footer}\n` });
  const name = 'Check committed content';
  assert.equal(step(name, { HEAD_SHA: clean }).status, 0);
  const failed = step(name, { HEAD_SHA: bad });
  assert.equal(failed.status, 1); assert.match(failed.stderr, /docs\.md/);
  assert.equal(step(name, { HEAD_SHA: 'HEAD' }).status, 1, 'a moving reference is rejected');
}));

test('a PR that rewrites its own checker to always succeed cannot weaken the trusted checker', () => sandbox(({ sh, commit }) => {
  commit('weaken the guard', { 'scripts/check-attribution.mjs': 'process.exit(0);\n', 'notes.md': `${footer}\n` });
  const own = sh('node scripts/check-attribution.mjs --rev HEAD', 'pr');
  assert.equal(own.status, 0, "the PR's own checker would pass the prohibited content (why the trusted copy is used)");
  const trusted = sh('node ../trusted/scripts/check-attribution.mjs --rev HEAD', 'pr');
  assert.equal(trusted.status, 1); assert.match(trusted.stderr, /notes\.md/);
}, { prChecker: 'process.exit(0);\n' }));
