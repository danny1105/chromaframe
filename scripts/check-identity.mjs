#!/usr/bin/env node
// Identity guard (E01-S06b). Prevents ACCIDENTAL pushes under the wrong identity or to the wrong repository.
// It is not a security boundary: `git push --no-verify`, editing local hooks or forging commit metadata bypass it.
//
// Hook mode (git passes <remote-name> <url>; ref updates arrive on stdin):  check-identity.mjs --hook <name> <url>
// Manual mode (`npm run check-identity [remote]`): checks the push URL, the SSH account and the commits of the current
// branch that are not on the remote-tracking branch. It approximates, and does not replace, the real pre-push check.
//
// Commit-range algorithm, per pushed ref update `<local-ref> <local-sha> <remote-ref> <remote-sha>`:
//   delete (local-sha all zero)  -> no commits to inspect;
//   remote-ref outside refs/heads/ and refs/tags/ -> rejected;
//   existing remote ref          -> commits in `local-sha --not remote-sha` (remote-sha must exist locally, else rejected);
//   new remote ref               -> commits in `local-sha --not --remotes=<remote-name>`; TRUSTS that remote's tracking refs
//                                   (a forged or wrong ref hides commits); with none (bare URL) every reachable commit is inspected.
// Every commit in range (merges and their side branches included) must have exact author AND committer name and email.
// Replace refs and mailmap are ignored. An undeterminable range is an error, never a silent skip.
import { spawnSync } from 'node:child_process';
import { readFileSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const EXPECTED = { account: 'danny1105', repo: 'danny1105/chromaframe', name: 'danny1105', email: 'danny1105@users.noreply.github.com' };
const SHA = /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/;
const GREETING = /^Hi ([A-Za-z0-9-]+)! You've successfully authenticated, but GitHub does not provide shell access\.$/;
const GITHUB_HOSTS = ['github.com', 'ssh.github.com'];
const HOST = '[A-Za-z0-9][A-Za-z0-9.-]*';
const SEGMENT = '[A-Za-z0-9._-]+?';
const URL_FORMS = [
  new RegExp(`^ssh://git@(${HOST})(?::(\\d{1,5}))?/(${SEGMENT})/(${SEGMENT})(?:\\.git)?$`),
  new RegExp(`^git@(${HOST}):(${SEGMENT})/(${SEGMENT})(?:\\.git)?$`),
];

export function parseRemoteUrl(url) {
  const m = URL_FORMS[0].exec(url) ?? (() => { const s = URL_FORMS[1].exec(url); return s && [s[0], s[1], undefined, s[2], s[3]]; })();
  if (!m) return { error: 'remote URL is not a supported SSH form (git@host:owner/repo or ssh://git@host/owner/repo)' };
  return { host: m[1], port: m[2], owner: m[3], repo: m[4] };
}

export function checkDestination(parsed) {
  if (parsed.error) return parsed.error;
  const got = `${parsed.owner}/${parsed.repo}`;
  return got === EXPECTED.repo ? null : `destination repository is '${got}', expected '${EXPECTED.repo}'`;
}

export function checkSsh(parsed, env = process.env) {
  const ms = Math.min(10000, Number(env.CHECK_IDENTITY_SSH_TIMEOUT_MS) || 10000); // tests may shorten, never lengthen
  const ssh = (args) => spawnSync('ssh', [...args, ...(parsed.port ? ['-p', parsed.port] : []), '--', `git@${parsed.host}`], { encoding: 'utf8', timeout: ms, env, stdio: ['ignore', 'pipe', 'pipe'] });
  const failed = (e) => (e.code === 'ETIMEDOUT' ? `ssh to '${parsed.host}' timed out after ${ms} ms` : 'could not execute ssh');
  // `ssh -G` prints the effective configuration without connecting: an alias must resolve to GitHub itself.
  const cfg = ssh(['-G']);
  if (cfg.error) return failed(cfg.error);
  const resolved = /^hostname (\S+)$/m.exec(cfg.stdout)?.[1]?.toLowerCase();
  if (cfg.status !== 0 || !GITHUB_HOSTS.includes(resolved)) return `ssh configuration for '${parsed.host}' does not resolve to GitHub (got '${resolved ?? 'unknown'}')`;
  const r = ssh(['-T', '-o', 'BatchMode=yes', '-o', 'ConnectTimeout=10']);
  if (r.error) return failed(r.error);
  const lines = `${r.stdout}\n${r.stderr}`.split(/\r?\n/).map((l) => l.trim());
  const greeting = lines.map((l) => GREETING.exec(l)).find(Boolean);
  if (greeting) {
    if (greeting[1] !== EXPECTED.account) return `authenticated to '${parsed.host}' as '${greeting[1]}', expected '${EXPECTED.account}'`;
    return r.status === 0 || r.status === 1 ? null : `ssh exited with status ${r.status} despite a greeting`; // GitHub exits 1 after a successful login
  }
  const text = `${r.stderr}`;
  if (/Host key verification failed|REMOTE HOST IDENTIFICATION/i.test(text)) return `host key verification failed for '${parsed.host}' (unknown or changed host key)`;
  if (/Could not resolve hostname/i.test(text)) return `unknown host '${parsed.host}'`;
  if (/Permission denied/i.test(text)) return `no accepted SSH credential for '${parsed.host}'`;
  return `no recognized GitHub greeting from '${parsed.host}' (ssh status ${r.status})`;
}

function git(args, cwd, env) {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8', env: { ...env, GIT_NO_REPLACE_OBJECTS: '1' }, stdio: ['ignore', 'pipe', 'pipe'] });
  if (r.error || r.status !== 0) throw new Error(`git ${args[0]} failed`);
  return r.stdout;
}

export function parseRecords(text) {
  return text.split('\n').filter((l) => l.trim()).map((l) => {
    const f = l.split(' ');
    if (f.length !== 4 || !SHA.test(f[1]) || !SHA.test(f[3])) throw new Error(`malformed ref-update record: '${l.slice(0, 80)}'`);
    return { localRef: f[0], localSha: f[1], remoteRef: f[2], remoteSha: f[3] };
  });
}

export function checkCommits(records, remoteName, cwd, env = process.env) {
  const problems = [];
  for (const rec of records) {
    const zero = (s) => /^0+$/.test(s);
    if (!/^refs\/(heads|tags)\/./.test(rec.remoteRef)) { problems.push(`unsupported remote ref '${rec.remoteRef}'`); continue; }
    if (zero(rec.localSha)) continue; // deletion: no commits are pushed
    try {
      const tip = git(['rev-parse', '--verify', '--quiet', `${rec.localSha}^{commit}`], cwd, env).trim();
      let range;
      if (zero(rec.remoteSha)) range = [tip, '--not', `--remotes=${remoteName}`];
      else {
        git(['rev-parse', '--verify', '--quiet', `${rec.remoteSha}^{commit}`], cwd, env);
        range = [tip, '--not', rec.remoteSha];
      }
      for (const row of git(['log', '--format=%H%x1f%an%x1f%ae%x1f%cn%x1f%ce%x1e', ...range], cwd, env).split('\x1e')) {
        if (!row.trim()) continue;
        const [sha, an, ae, cn, ce] = row.trim().split('\x1f');
        for (const [role, n, e] of [['author', an, ae], ['committer', cn, ce]]) {
          if (n !== EXPECTED.name || e !== EXPECTED.email) problems.push(`commit ${sha.slice(0, 12)} has ${role} '${n} <${e}>', expected '${EXPECTED.name} <${EXPECTED.email}>'`);
        }
      }
    } catch {
      problems.push(`cannot determine outgoing commits for ${rec.remoteRef} (missing or invalid object; fetch and retry)`);
    }
  }
  return problems;
}

export function verifyPush({ remoteName, url, stdin, cwd = process.cwd(), env = process.env }) {
  const parsed = parseRemoteUrl(url);
  const dest = checkDestination(parsed);
  if (dest) return [dest];
  const ssh = checkSsh(parsed, env);
  if (ssh) return [ssh];
  try { return checkCommits(parseRecords(stdin), remoteName, cwd, env); } catch (e) { return [e.message]; }
}

function manualInput(remote, cwd, env) {
  const url = git(['remote', 'get-url', '--push', remote], cwd, env).trim();
  const branch = git(['symbolic-ref', '--short', 'HEAD'], cwd, env).trim();
  const head = git(['rev-parse', 'HEAD'], cwd, env).trim();
  let remoteSha = '0'.repeat(head.length);
  try { remoteSha = git(['rev-parse', '--verify', '--quiet', `refs/remotes/${remote}/${branch}`], cwd, env).trim(); } catch { /* new branch */ }
  return { url, stdin: `refs/heads/${branch} ${head} refs/heads/${branch} ${remoteSha}\n` };
}

// Compare real paths: a symlinked checkout path must not make the guard silently do nothing (fail open).
// Hook mode never depends on the path comparison, so a mismatch cannot turn into a silent success.
if (process.argv[2] === '--hook' || (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)))) {
  const [mode, a, b] = process.argv.slice(2); // hook: --hook <name> <url>; manual: [remote]
  let input;
  try {
    input = mode === '--hook' ? { remoteName: a, url: b, stdin: readFileSync(0, 'utf8') } : { remoteName: mode ?? 'origin', ...manualInput(mode ?? 'origin', process.cwd(), process.env) };
  } catch { console.error('identity check FAILED: could not determine the push destination'); process.exit(1); }
  const problems = verifyPush(input);
  if (problems.length) { console.error(`identity check FAILED (push blocked):\n${problems.map((p) => `  - ${p}`).join('\n')}`); process.exit(1); }
  console.error(`identity check passed${mode === '--hook' ? '' : ' (manual check: unpushed commits of the current branch only; the real pre-push check may still reject)'}`);
}
