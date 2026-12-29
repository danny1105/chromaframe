#!/usr/bin/env node
// Attribution guard (decisions D28 and D62). Commit messages, PR titles and descriptions, and repository content carry no automated AI
// attribution, promotional footer, agent signature or AI-agent co-author trailer. Genuine human co-authors, the human committer identity,
// copyright notices, legally required third-party credits and ordinary technical references to AI tools are allowed. Dependency-free.
// It prevents accidents: `git commit --no-verify` or editing a PR body on GitHub bypasses it, hence the proposed CI check.
//
//   check-attribution.mjs --message-file <path>   a commit message, PR title or comment (the commit-msg hook passes git's file)
//   check-attribution.mjs --body-file <path>      a pull request description
//   check-attribution.mjs --range <rev-range>     every commit message in a range, for example origin/main..HEAD
//   check-attribution.mjs --staged                the content about to be committed (the index, not the working tree)
//   check-attribution.mjs --rev <rev>             committed content at a revision (for CI), for example HEAD
// Signatures are matched in context: a standalone footer-like line, or a trailer naming an AI agent. A bare robot emoji, an AI tool named
// in prose, or a human whose name contains a tool's name does not match. Any git or read failure is an error, never a silent pass.
import { spawnSync } from 'node:child_process';
import { readFileSync, realpathSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const TOOL = '(?:claude(?:\\s+code)?|anthropic|(?:github\\s+)?copilot|chatgpt|openai(?:\\s+codex)?|gpt-?\\d[\\w.-]*|gemini|codex|cursor(?:\\s+agent)?|devin|aider|windsurf)';
const MODEL = '(?:\\s+(?:code|opus|sonnet|haiku|fable|instant|agent|bot|\\d+(?:\\.\\d+)*))*';
const FOOTER = new RegExp(`^[^\\w\\n]{0,8}\\s*(?:generated|created|written|authored|made|assisted|powered)\\s+(?:with|by|using)\\s+\\[?\\s*(?:the\\s+)?${TOOL}\\b.{0,50}$`, 'im');
export const RULES = [
  ['AI signature line (robot emoji with a tool or a "generated" phrase)', new RegExp(`\\u{1F916}[^\\n]*(?:\\b(?:generated|created|written|made|powered|built|assisted|authored)\\b|\\b${TOOL}\\b)`, 'iu')],
  ['"generated with/by" an AI tool as a footer line', FOOTER],
  ['"co-authored-by" an AI agent (by name, or by vendor or bot address)', new RegExp(`^\\s*co-authored-by:\\s*(?:${TOOL}${MODEL}\\s*<[^>\\n]*>|[^<\\n]*<[^>\\n]*(?:noreply@(?:anthropic|openai)\\.com|\\[bot\\]@|copilot[^>\\n]*@)[^>\\n]*>)`, 'im')],
  ['AI vendor no-reply address', /noreply@(?:anthropic|openai)\.com/i],
];

export function findAttribution(text) {
  const hits = [];
  for (const [name, re] of RULES) {
    const m = text.match(re);
    if (m) hits.push({ rule: name, text: m[0].trim().slice(0, 80) });
  }
  return hits;
}

// Hermetic PATH, as in check-identity.mjs: it also avoids unreadable PATH entries.
const SYS_PATH = `${dirname(process.execPath)}:/usr/bin:/bin:/usr/sbin:/sbin`;
const git = (args, encoding = 'utf8') => {
  const run = spawnSync('git', args, { encoding, maxBuffer: 256 * 1024 * 1024, env: { ...process.env, PATH: SYS_PATH } });
  if (run.status !== 0) throw new Error(`git ${args.join(' ')} failed: ${String(run.stderr ?? run.error?.message ?? '').trim()}`);
  return run.stdout;
};
const isBinary = (buffer) => buffer.subarray(0, 8000).includes(0);
const scan = (names, read, label) => names.flatMap((file) => {
  const buffer = read(file);
  return isBinary(buffer) ? [] : findAttribution(buffer.toString('utf8')).map((h) => `${label}${file}: ${h.rule} ("${h.text}")`);
});

export const checkRange = (range) => git(['rev-list', range]).split('\n').filter(Boolean).flatMap((sha) => findAttribution(git(['show', '-s', '--format=%B', sha])).map((h) => `commit ${sha.slice(0, 9)}: ${h.rule} ("${h.text}")`));
export const checkStaged = () => scan(git(['diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z']).split('\0').filter(Boolean), (f) => git(['show', `:${f}`], 'buffer'), 'staged ');
export const checkRev = (rev) => scan(git(['ls-tree', '-r', '--name-only', '-z', rev]).split('\0').filter(Boolean), (f) => git(['show', `${rev}:${f}`], 'buffer'), `${rev}:`);

function main(argv) {
  const [mode, value] = argv;
  let problems;
  if (mode === '--message-file' || mode === '--body-file') problems = findAttribution(readFileSync(value, 'utf8')).map((h) => `${mode === '--body-file' ? 'PR description' : 'commit message'}: ${h.rule} ("${h.text}")`);
  else if ((mode === '--range' || mode === '--rev') && value?.startsWith('-')) throw new Error(`refusing a revision that looks like an option: ${value}`);
  else if (mode === '--range' && value) problems = checkRange(value);
  else if (mode === '--staged') problems = checkStaged();
  else if (mode === '--rev' && value) problems = checkRev(value);
  else { console.error('usage: check-attribution.mjs --message-file <path> | --body-file <path> | --range <rev-range> | --staged | --rev <rev>'); return 2; }
  if (problems.length) {
    console.error(`attribution check FAILED (decisions D28 and D62: no AI attribution, footer, signature or agent co-author):\n- ${problems.join('\n- ')}`);
    return 1;
  }
  return 0;
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  try { process.exitCode = main(process.argv.slice(2)); } catch (error) { console.error(`attribution check FAILED: ${error.message}`); process.exitCode = 1; }
}
