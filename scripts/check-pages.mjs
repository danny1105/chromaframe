#!/usr/bin/env node
// Checks around the GitHub Pages deployment of the playground (E06-S05, ADR 0004 section 3a). Dependency-free.
//   check-pages.mjs build <dir> <base>               prints `index_sha256=<hash>` when the build is publishable, else exits 1
//   check-pages.mjs live <url> <sha> <index-sha256>  retries (bounded) until the live site serves that exact build, or a newer one
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
const urlsIn = (html) => [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
const ALLOWED = /^(index\.html|build\.json|assets\/[^/]+\.(js|css))$/;
const CONTENT = [[/sourceMappingURL/, 'a source map reference'], [/\/Users\//, 'a local path'], [/[\w.+-]+@[\w-]+\.(com|org|net|io|dev)\b/, 'an email address'], [/-----BEGIN [A-Z ]*PRIVATE KEY/, 'a private key'], [/\bgh[pousr]_[A-Za-z0-9]{20,}/, 'a token']];

const cls = (name) => new RegExp(`\\.${name}(?![\\w-])`);
const theme = (attrs) => new RegExp(`\\[data-cin-theme=["']?pitlane["']?\\]${attrs}`);
/** What the bundled CSS must contain: [sample that satisfies it, pattern]. Selectors, not substrings: `.cin-dialog` must not be satisfied by `.cin-dialog-overlay`. */
export const REQUIRED_CSS = [
  ...['button', 'input', 'text-field', 'heading', 'text', 'tooltip', 'dialog', 'dialog-overlay', 'dialog-modal', 'select__trigger', 'select__popover', 'select-item', 'field__label', 'layer', 'scope'].map((n) => [`.cin-${n}{}`, cls(`cin-${n}`)]),
  ['[data-cin-theme=pitlane]{}', theme('(?=\\s*[{,])')],
  ['[data-cin-theme=pitlane][data-cin-mode=dark]{}', theme('\\[data-cin-mode=["\']?dark["\']?\\]')],
  ['--cin-palette-dark-ink-0:', /--cin-palette-dark-ink-0:/],
];

/** Problems that make `dir` unfit to publish under `base` (empty when it is fine), and the hash of its index.html. */
export function checkBuild(dir, base) {
  const problems = [];
  if (!/^\/[A-Za-z0-9._-]+\/$/.test(base)) problems.push(`base ${JSON.stringify(base)} is not /<name>/`);
  const rels = walk(dir).map((f) => relative(dir, f).split(sep).join('/'));
  for (const rel of rels) {
    if (!ALLOWED.test(rel)) { problems.push(`${rel}: not a publishable file (only index.html, build.json and assets/*.js|css)`); continue; }
    const text = readFileSync(join(dir, rel), 'utf8');
    for (const [pattern, what] of CONTENT) if (pattern.test(text)) problems.push(`${rel}: contains ${what}`);
  }
  let index = Buffer.alloc(0);
  try { index = readFileSync(join(dir, 'index.html')); } catch { problems.push('index.html is missing'); }
  const urls = urlsIn(index.toString('utf8'));
  for (const url of urls) {
    if (!url.startsWith(base)) problems.push(`index.html: ${url} does not start with ${base}`);
    else if (!rels.includes(url.slice(base.length))) problems.push(`index.html: ${url} is not in the build`);
  }
  if (!urls.some((u) => u.endsWith('.js')) || !urls.some((u) => u.endsWith('.css'))) problems.push('index.html does not reference a script and a stylesheet');
  const css = rels.filter((r) => r.endsWith('.css')).map((r) => readFileSync(join(dir, r), 'utf8')).join('\n');
  for (const [sample, pattern] of REQUIRED_CSS) if (!pattern.test(css)) problems.push(`the bundled CSS has no ${sample.replace(/[{:].*$/, '')} rule`);
  try { if (!/^[0-9a-f]{40}$/.test(JSON.parse(readFileSync(join(dir, 'build.json'), 'utf8')).sha)) problems.push('build.json has no commit sha'); } catch { problems.push('build.json is missing or invalid'); }
  return { problems, indexSha256: sha256(index) };
}

/** True when `live` is a newer commit than `sha` on this repository (GitHub's compare API says `ahead`): a legitimate later deployment. */
export async function isNewer(sha, live, run = promisify(execFile)) {
  if (!/^[0-9a-f]{40}$/.test(live)) return false;
  try { return (await run('gh', ['api', `repos/${process.env.GITHUB_REPOSITORY}/compare/${sha}...${live}`, '--jq', '.status'])).stdout.trim() === 'ahead'; } catch { return false; }
}

/**
 * Succeeds when the live site serves build `sha`: build.json, the root document, index.html and every asset. Retries a bounded number of times.
 * A newer deployment replacing this one is not a failure ({ superseded }); a different commit that is not newer is retried, then fails.
 */
export async function checkLive(url, sha, indexSha256, { fetch: get = fetch, newer = isNewer, attempts = 12, delayMs = 10_000, sleep = (ms) => new Promise((r) => setTimeout(r, ms)) } = {}) {
  const root = url.endsWith('/') ? url : `${url}/`;
  const base = new URL(root).pathname;
  const fetchOk = async (path) => {
    const res = await get(`${root}${path}${path.includes('?') ? '&' : '?'}cb=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`${path || 'site root'}: HTTP ${res.status}`);
    return res;
  };
  let last;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const live = await (await fetchOk('build.json')).json();
      if (live.sha !== sha) {
        if (await newer(sha, live.sha)) return { attempt, superseded: live.sha };
        throw new Error(`build.json serves ${live.sha}, expected ${sha}`);
      }
      const docs = {};
      for (const page of ['', 'index.html']) { // the canonical root and the explicit file must both be the built document
        docs[page] = Buffer.from(await (await fetchOk(page)).arrayBuffer());
        if (sha256(docs[page]) !== indexSha256) throw new Error(`${page || 'site root'} is not the document that was built`);
      }
      const index = docs['index.html'];
      for (const asset of urlsIn(index.toString('utf8'))) {
        if (!asset.startsWith(base)) throw new Error(`${asset} is outside ${base}`);
        const res = await fetchOk(asset.slice(base.length));
        const type = res.headers.get('content-type') ?? '';
        if (!(asset.endsWith('.js') ? /javascript/ : /css/).test(type)) throw new Error(`${asset}: content-type ${type}`);
        if ((await res.arrayBuffer()).byteLength === 0) throw new Error(`${asset} is empty`);
      }
      return { attempt };
    } catch (e) {
      last = e;
      if (attempt < attempts) await sleep(delayMs);
    }
  }
  throw new Error(`live site not verified after ${attempts} attempts: ${last.message}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [mode, a, b, c] = process.argv.slice(2);
  if (mode === 'build') {
    const { problems, indexSha256 } = checkBuild(a, b);
    if (problems.length) { console.error(problems.map((p) => `FAIL ${p}`).join('\n')); process.exit(1); }
    console.log(`index_sha256=${indexSha256}`);
  } else if (mode === 'live') {
    checkLive(a, b, c).then((r) => console.log(r.superseded ? `::notice::${b} was superseded by newer deployment ${r.superseded}; that deployment is live` : `live site verified on attempt ${r.attempt}`), (e) => { console.error(`FAIL ${e.message}`); process.exit(1); });
  } else {
    console.error('usage: check-pages.mjs build <dir> <base> | live <url> <sha> <index-sha256>');
    process.exit(2);
  }
}
