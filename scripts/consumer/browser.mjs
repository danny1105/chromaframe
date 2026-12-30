// E04-S11b-2a: the `--browser` step of `npm run test:consumer`. Runs inside the SAME temporary consumer and the SAME installed tarball:
// writes the coexistence fixture, builds it with the consumer's own Vite, checks the PRODUCTION CSS, serves only the build and runs
// the owner-supplied Chromium checker as a child process. The browser package never enters the consumer's module resolution.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAGES, builtPageProblems, fixtureFiles, linkedCss, viteConfig, withoutToken, dropTokenProblem } from './coexistence.mjs';
import { INTERACTION_PAGE, interactionFiles } from './interactions.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.map': 'application/json' };

// `--browser` needs Playwright from NODE_PATH-style directories (CIN_BROWSER_NODE_PATH); it is never installed into the repository or the consumer.
export function browserToolingProblem(nodePath) {
  if (!nodePath) return 'CIN_BROWSER_NODE_PATH is not set. Point it at a node_modules directory that contains the playwright package (and its Chromium), then run again.';
  return nodePath.split(':').some((d) => d && existsSync(join(d, 'playwright', 'package.json'))) ? null : `CIN_BROWSER_NODE_PATH (${nodePath}) has no playwright package.`;
}

// A static server for ONE directory: GET and HEAD of regular files below it, nothing else. Traversal, encoded traversal and NUL bytes are 404.
// The response for one request: { status, type?, body? }. `base` is the real path of the served directory.
export function respond(base, method, url) {
  if (method !== 'GET' && method !== 'HEAD') return { status: 405 };
  let path; try { path = decodeURIComponent(new URL(url, 'http://x').pathname); } catch { return { status: 400 }; }
  if (path.includes('\0')) return { status: 404 };
  let real; try { real = realpathSync(resolve(base, `.${path.endsWith('/') ? `${path}index.html` : path}`)); } catch { return { status: 404 }; }
  if (real !== base && !real.startsWith(base + sep)) return { status: 404 };
  let body; try { body = readFileSync(real); } catch { return { status: 404 }; }
  return { status: 200, type: TYPES[extname(real)] ?? 'application/octet-stream', body: method === 'HEAD' ? undefined : body };
}
export function staticServer(root) {
  const base = realpathSync(root);
  return createServer((req, res) => {
    const r = respond(base, req.method, req.url);
    res.writeHead(r.status, { 'content-type': r.type ?? 'text/plain', 'cache-control': 'no-store' }); res.end(r.body ?? (r.status === 200 ? undefined : String(r.status)));
  });
}

// Bounded shutdown of a child THIS process started: SIGTERM, then SIGKILL after graceMs. Resolves once it has exited; a child that never
// started or has already exited needs nothing. Nothing else is ever signalled.
export async function stopChild(child, graceMs = 6000) {
  if (!child || child.pid === undefined || child.exitCode !== null || child.signalCode !== null) return;
  const exited = new Promise((resolve) => child.once('exit', resolve)); child.kill('SIGTERM');
  const timer = setTimeout(() => child.kill('SIGKILL'), graceMs); await exited; clearTimeout(timer);
}

// Runs a checker script as a child and resolves with { code, output } (stdout is echoed). Rejects on a timeout. Whatever happens, the child is stopped
// (bounded) before this settles; while it runs, `cleanups` holds a function that stops it for an interruption.
export async function runChecker(script, args, { cwd, env, timeoutMs, cleanups, graceMs }) {
  const child = spawn(process.execPath, [script, ...args], { cwd, env, stdio: ['ignore', 'pipe', 'inherit'] });
  const stop = () => stopChild(child, graceMs); cleanups.push(stop); let output = ''; let timer;
  child.stdout.on('data', (d) => { output += d; process.stdout.write(d); });
  try {
    const code = await new Promise((resolve, reject) => {
      timer = setTimeout(() => reject(new Error(`the browser checker timed out after ${timeoutMs / 1000} s`)), timeoutMs);
      child.on('error', reject); child.on('close', (c, s) => resolve(c ?? (s ? 1 : 0)));
    });
    return { code, output };
  } finally { clearTimeout(timer); await stop(); cleanups.splice(cleanups.indexOf(stop), 1); }
}

// Builds the fixture, verifies the built stylesheets, serves them and runs the checker. `env` is the consumer's hermetic environment;
// only the checker child gets NODE_PATH. `cleanups` receives functions that stop what this step started (signals, failures, timeouts).
// `dropToken` (negative test): removes that custom property from the temporary consumer's installed copy first; the checker must then FAIL naming it.
export async function runBrowser({ app, nm, env, nodePath, cleanups, ok, dropToken, timeoutMs = 300000 }) {
  const dir = join(app, 'browser'); mkdirSync(dir);
  for (const [name, text] of Object.entries({ ...fixtureFiles(), ...interactionFiles() })) writeFileSync(join(dir, name), text);
  if (dropToken) {
    const dist = join(nm, 'chromaframe', 'dist'); let n = 0;
    for (const f of readdirSync(dist, { recursive: true }).filter((f) => f.endsWith('.css'))) { const css = readFileSync(join(dist, f), 'utf8'); const cut = withoutToken(css, dropToken); if (cut !== css) { writeFileSync(join(dist, f), cut); n++; } }
    if (!n) throw new Error(`--drop-token: ${dropToken} is not declared in the installed package`);
    ok(`negative test: removed ${dropToken} from ${n} CSS file(s) of the temporary consumer's installed copy (the repository is untouched)`);
  }
  const dist = join(app, 'dist-browser'); const problems = [];
  const built = [...PAGES, INTERACTION_PAGE];
  for (const page of built) {
    writeFileSync(join(app, 'vite.browser.config.mjs'), viteConfig(page));
    const build = spawnSync(join(nm, '.bin/vite'), ['build', '--config', 'vite.browser.config.mjs'], { cwd: app, env, encoding: 'utf8' });
    if (build.status !== 0) throw new Error(`browser fixture build of ${page.name} failed\n${(build.stdout + build.stderr).split('\n').slice(-20).join('\n')}`);
    const css = linkedCss(readFileSync(join(dist, page.name, `${page.name}.html`), 'utf8'), (href) => readFileSync(join(dist, page.name, href), 'utf8'));
    problems.push(...builtPageProblems(page, css).map((p) => `${page.name}: ${p}`));
  }
  if (problems.length) throw new Error(`the production build does not preserve the intended stylesheet order:\n${problems.join('\n')}`);
  ok(`production build of ${built.length} fixture pages: layer order, library and consumer stylesheets and their import order verified in the built CSS`);
  const server = staticServer(dist); await new Promise((resolveListen, reject) => { server.once('error', (e) => reject(new Error(`cannot start the static server: ${e.message}`))); server.listen(0, '127.0.0.1', resolveListen); });
  const base = `http://127.0.0.1:${server.address().port}/`;
  const stopServer = () => { server.close(); server.closeAllConnections?.(); }; cleanups.push(stopServer);
  try {
    const { code, output } = await runChecker(join(HERE, 'browser-check.cjs'), [base], { cwd: dirname(app), env: { ...env, NODE_PATH: nodePath }, timeoutMs, cleanups });
    if (dropToken) {
      const problem = dropTokenProblem(output, code, dropToken); if (problem) throw new Error(`negative test failed: ${problem}`);
      return ok(`negative test: removing ${dropToken} was detected (the FAIL lines above are the expected result)`);
    }
    if (code !== 0) throw new Error(`the browser checker failed (exit ${code}); see the FAIL lines above`);
    ok('browser checker passed (owner-run Chromium results; see the lines above)');
  } finally { stopServer(); cleanups.splice(cleanups.indexOf(stopServer), 1); }
}
