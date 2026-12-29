#!/usr/bin/env node
// Attribution guard (decision D28, extended 2026-12-29). Commit messages, PR descriptions and repository content carry no automated AI
// attribution, promotional footer, agent signature or AI-agent co-author trailer. Genuine human co-authors, the human committer identity,
// copyright notices and legally required third-party credits are allowed. Dependency-free. Like check-identity.mjs it prevents accidents:
// `git commit --no-verify` or editing a PR body on GitHub bypasses it, which is why a CI check on the PR body is proposed separately.
//
//   check-attribution.mjs --message-file <path>   a commit message (the commit-msg hook passes git's file)
//   check-attribution.mjs --body-file <path>      a pull request description
//   check-attribution.mjs --range <rev-range>     every commit message in a range, for example origin/main..HEAD
//   check-attribution.mjs --tree                  tracked files (allowlisted: files that must quote the forbidden patterns)
import { spawnSync } from 'node:child_process';
import { readFileSync, realpathSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const AGENTS = 'claude|anthropic|copilot|chatgpt|openai|gpt-?\\d|gemini|codex|cursor|devin|aider|windsurf|ai[- ]?(assistant|agent|generated)';
export const RULES = [
  ['robot emoji signature', /\u{1F916}/u],
  ['"generated with/by" an AI tool', new RegExp(`generated\\s+(with|by|using)\\s+(\\[?\\s*)?(${AGENTS})`, 'i')],
  ['"co-authored-by" an AI agent', new RegExp(`^\\s*co-authored-by:.*(${AGENTS})`, 'im')],
  ['AI vendor no-reply address', /noreply@(anthropic|openai)\.com/i],
  ['"written/created/assisted by" an AI tool', new RegExp(`(written|created|authored|assisted|made)\\s+(with|by)\\s+(${AGENTS})`, 'i')],
];

export function findAttribution(text) {
  const hits = [];
  for (const [name, re] of RULES) {
    const m = text.match(re);
    if (m) hits.push({ rule: name, text: m[0].trim().slice(0, 80) });
  }
  return hits;
}

const ALLOWED_FILES = new Set(['docs/governance/GOVERNANCE.md', 'CLAUDE.md', 'scripts/check-attribution.mjs', 'scripts/check-attribution.test.mjs', 'epic.md']);
// Hermetic PATH, as in check-identity.mjs: it also avoids unreadable PATH entries.
const SYS_PATH = `${dirname(process.execPath)}:/usr/bin:/bin:/usr/sbin:/sbin`;
const git = (args) => {
  const run = spawnSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, env: { ...process.env, PATH: SYS_PATH } });
  if (run.status !== 0) throw new Error(`git ${args.join(' ')} failed: ${(run.stderr ?? run.error?.message ?? '').trim()}`);
  return run.stdout;
};

export function checkRange(range) {
  const problems = [];
  for (const sha of git(['rev-list', range]).split('\n').filter(Boolean)) {
    for (const h of findAttribution(git(['show', '-s', '--format=%B', sha]))) problems.push(`commit ${sha.slice(0, 9)}: ${h.rule} ("${h.text}")`);
  }
  return problems;
}

export function checkTree() {
  const problems = [];
  for (const file of git(['ls-files', '-z']).split('\0').filter(Boolean)) {
    if (ALLOWED_FILES.has(file) || /(^|\/)(package-lock\.json|node_modules)\b|\.(png|jpe?g|gif|ico|woff2?)$/.test(file)) continue;
    let text;
    try { text = readFileSync(file, 'utf8'); } catch { continue; }
    for (const h of findAttribution(text)) problems.push(`${file}: ${h.rule} ("${h.text}")`);
  }
  return problems;
}

function main(argv) {
  const [mode, value] = argv;
  let problems;
  if (mode === '--message-file' || mode === '--body-file') problems = findAttribution(readFileSync(value, 'utf8')).map((h) => `${mode === '--body-file' ? 'PR description' : 'commit message'}: ${h.rule} ("${h.text}")`);
  else if (mode === '--range') problems = checkRange(value);
  else if (mode === '--tree') problems = checkTree();
  else { console.error('usage: check-attribution.mjs --message-file <path> | --body-file <path> | --range <rev-range> | --tree'); return 2; }
  if (problems.length) {
    console.error(`attribution check FAILED (decision D28: no AI attribution, footer, signature or agent co-author):\n- ${problems.join('\n- ')}`);
    return 1;
  }
  return 0;
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  try { process.exitCode = main(process.argv.slice(2)); } catch (error) { console.error(`attribution check FAILED: ${error.message}`); process.exitCode = 1; }
}
