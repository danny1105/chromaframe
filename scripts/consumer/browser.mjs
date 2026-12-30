// E04-S11b-2a: the `--browser` step of `npm run test:consumer`. Runs inside the SAME temporary consumer and the SAME installed tarball:
// writes the coexistence fixture, builds it with the consumer's own Vite, checks the PRODUCTION CSS, serves only the build and runs
// the owner-supplied Chromium checker as a child process. The browser package never enters the consumer's module resolution.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAGES, builtPageProblems, fixtureFiles, linkedCss, viteConfig } from './coexistence.mjs';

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

// Builds the fixture, verifies the built stylesheets, serves them and runs the checker. `env` is the consumer's hermetic environment;
// only the checker child gets NODE_PATH. `cleanups` receives a function that stops everything this step started (signals, failures, timeouts).
export async function runBrowser({ app, nm, env, nodePath, cleanups, ok, timeoutMs = 240000 }) {
  const dir = join(app, 'browser'); mkdirSync(dir);
  for (const [name, text] of Object.entries(fixtureFiles())) writeFileSync(join(dir, name), text);
  const dist = join(app, 'dist-browser'); const problems = [];
  for (const page of PAGES) {
    writeFileSync(join(app, 'vite.browser.config.mjs'), viteConfig(page));
    const build = spawnSync(join(nm, '.bin/vite'), ['build', '--config', 'vite.browser.config.mjs'], { cwd: app, env, encoding: 'utf8' });
    if (build.status !== 0) throw new Error(`browser fixture build of ${page.name} failed\n${(build.stdout + build.stderr).split('\n').slice(-20).join('\n')}`);
    const css = linkedCss(readFileSync(join(dist, page.name, `${page.name}.html`), 'utf8'), (href) => readFileSync(join(dist, page.name, href), 'utf8'));
    problems.push(...builtPageProblems(page, css).map((p) => `${page.name}: ${p}`));
  }
  if (problems.length) throw new Error(`the production build does not preserve the intended stylesheet order:\n${problems.join('\n')}`);
  ok(`production build of ${PAGES.length} fixture pages: layer order, library and consumer stylesheets and their import order verified in the built CSS`);
  const server = staticServer(dist); await new Promise((resolveListen, reject) => { server.once('error', (e) => reject(new Error(`cannot start the static server: ${e.message}`))); server.listen(0, '127.0.0.1', resolveListen); });
  const base = `http://127.0.0.1:${server.address().port}/`; let child = null;
  const stop = () => { child?.kill('SIGTERM'); server.close(); server.closeAllConnections?.(); };
  cleanups.push(stop);
  try {
    child = spawn(process.execPath, [join(HERE, 'browser-check.cjs'), base], { cwd: dirname(app), env: { ...env, NODE_PATH: nodePath }, stdio: 'inherit' });
    const code = await new Promise((resolveExit, reject) => {
      const timer = setTimeout(() => { child.kill('SIGTERM'); reject(new Error(`the browser checker timed out after ${timeoutMs / 1000} s`)); }, timeoutMs);
      child.on('error', reject); child.on('exit', (c, s) => { clearTimeout(timer); resolveExit(c ?? (s ? 1 : 0)); });
    });
    if (code !== 0) throw new Error(`the browser checker failed (exit ${code}); see the FAIL lines above`);
    ok('browser checker passed (owner-run Chromium results; see the lines above)');
  } finally { stop(); cleanups.splice(cleanups.indexOf(stop), 1); }
}
