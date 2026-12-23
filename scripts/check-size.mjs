#!/usr/bin/env node
// Changed-line check for pull requests (E01-S08a); implements docs/governance/GOVERNANCE.md section 3.
// Count = added + deleted from `git diff --numstat -M -z <merge-base> <head>`. Everything counts except the
// root package-lock.json and pure renames (they report 0/0). Generated files count in full until the manifest
// story (E01-S08b). Binary files fail first, before any exclusion or exception is considered.
// Over the cap, the check passes only if docs/governance/exceptions.md at the head has a row naming this PR
// (exact `#<number>`), a counted size at least the real count, and a non-empty approver. That is exception-record
// validation only; the owner's review remains responsible for confirming the exception was genuinely approved.
// Fails closed when a ref, the merge base or any git command cannot be resolved.
import { spawnSync } from 'node:child_process';
import { appendFileSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const CAP = 400;
const LOCKFILE = 'package-lock.json';
const EXCEPTIONS = 'docs/governance/exceptions.md';

function git(cwd, args) {
  const r = spawnSync('git', args, { cwd, maxBuffer: 256 * 1024 * 1024 });
  if (r.error || r.status !== 0) throw new Error(`git ${args[0]} failed: ${r.error?.message ?? String(r.stderr).trim()}`);
  return r.stdout;
}

// NUL-delimited records: "A\tD\tpath" or, for a rename, "A\tD\t" followed by the old and new paths.
export function parseNumstat(buf) {
  const tokens = buf.toString('utf8').split('\0');
  if (tokens.at(-1) === '') tokens.pop();
  const entries = [];
  for (let i = 0; i < tokens.length; i++) {
    const m = /^(\d+|-)\t(\d+|-)\t([\s\S]*)$/.exec(tokens[i]);
    if (!m) throw new Error(`unparsable numstat record ${JSON.stringify(tokens[i])}`);
    let path = m[3];
    if (path === '') {
      path = tokens[i + 2];
      i += 2;
      if (path === undefined) throw new Error('truncated rename record in numstat output');
    }
    entries.push({ added: m[1] === '-' ? null : Number(m[1]), deleted: m[2] === '-' ? null : Number(m[2]), path });
  }
  return entries;
}

export function summarize(entries) {
  const binary = entries.filter((e) => e.added === null || e.deleted === null).map((e) => e.path);
  const counted = entries.filter((e) => e.added !== null && e.deleted !== null && e.path !== LOCKFILE);
  return { binary, counted, total: counted.reduce((n, e) => n + e.added + e.deleted, 0) };
}

export function findException(text, pr, total) {
  if (!/^\d+$/.test(String(pr ?? ''))) return false;
  const named = new RegExp(`(^|[^0-9A-Za-z])#${pr}(?![0-9])`);
  return text.split('\n').some((line) => {
    const c = line.trim().replace(/^\||\|$/g, '').split('|').map((s) => s.trim());
    const size = /^([0-9][0-9,]*)/.exec(c[1] ?? '');
    return c.length >= 6 && named.test(c[0]) && size !== null && Number(size[1].replaceAll(',', '')) >= total && c[4] !== '';
  });
}

export function check({ cwd, base, head, pr }) {
  const mergeBase = git(cwd, ['merge-base', base, head]).toString().trim();
  if (!/^[0-9a-f]{40,64}$/.test(mergeBase)) throw new Error(`cannot resolve a merge base for ${base} and ${head}`);
  const { binary, counted, total } = summarize(parseNumstat(git(cwd, ['diff', '--numstat', '-M', '-z', mergeBase, head])));
  const problems = binary.map((p) => `binary file not allowed: ${JSON.stringify(p)}`);
  if (total > CAP) {
    let text = '';
    try { text = git(cwd, ['show', `${head}:${EXCEPTIONS}`]).toString(); } catch { /* no log at head: no exception */ }
    if (!findException(text, pr, total)) {
      problems.push(`${total} changed lines exceed the cap of ${CAP}, and ${EXCEPTIONS} has no row for ${pr ? `PR #${pr}` : 'this PR (pass --pr)'} with a counted size of at least ${total} and an approver`);
    }
  }
  return { ok: problems.length === 0, total, counted, binary, problems };
}

function main(argv) {
  const opts = { head: 'HEAD' };
  for (let i = 0; i < argv.length; i += 2) {
    const key = argv[i].replace(/^--/, '');
    const value = argv[i + 1];
    if (!['base', 'head', 'pr'].includes(key) || value === undefined || value.startsWith('-')) throw new Error(`bad argument ${argv[i]}`);
    opts[key] = value;
  }
  if (!opts.base) throw new Error('--base is required');
  if (opts.pr !== undefined && !/^\d+$/.test(opts.pr)) throw new Error('--pr must be a number');
  const r = check({ cwd: process.cwd(), ...opts });
  const lines = r.counted.map((e) => `${e.added}\t${e.deleted}\t${JSON.stringify(e.path)}`);
  lines.push(`total counted: ${r.total} (cap ${CAP}; ${LOCKFILE} and pure renames excluded)`);
  console.log(lines.join('\n'));
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `\`\`\`\n${lines.join('\n')}\n\`\`\`\n`);
  for (const p of r.problems) console.error(`size check FAILED: ${p}`);
  return r.ok ? 0 : 1;
}

// CI always passes --base, so the check cannot be silently skipped through a path mismatch.
if (process.argv.includes('--base') || (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)))) {
  try { process.exitCode = main(process.argv.slice(2)); } catch (e) { console.error(`size check FAILED: ${e.message}`); process.exitCode = 1; }
}
