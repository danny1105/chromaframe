#!/usr/bin/env node
// E04-S11a: packed-package consumer smoke test (ADR 0004 section 4, "Packed-package consumers"). Run with `npm run test:consumer`.
// Builds the library, packs a real tarball and installs it into a throwaway React + TypeScript + Vite app OUTSIDE the repository. Every
// check then reads the installed copy: no alias, symlink, workspace or repository-relative path. Not part of `test:scripts` or CI.
// Network: `npm install` of the pinned react, react-dom, typescript, vite and type packages (npm cache is used when it has them).
import { spawnSync } from 'node:child_process';
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { browserToolingProblem, runBrowser } from './consumer/browser.mjs';
import { findProblems } from './check-react-aria-dedupe.mjs';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const PUBLIC_EXPORTS = ['Button', 'CinemaProvider', 'Dialog', 'DialogTrigger', 'Heading', 'Input', 'Select', 'SelectItem', 'Text', 'TextField', 'Tooltip', 'TooltipTrigger', 'meadowlight', 'pitlane', 'useCinema'];
export const CSS_SUBPATHS = ['styles.css', 'tokens.css', 'themes/pitlane.css', 'themes/meadowlight.css'];
export const BLOCKED = ['dist/index.js', 'dist/tokens/contract.js', 'dist/tokens/contrast.js', 'dist/tokens/themes/pitlane.js', 'dist/tokens/themes/meadowlight.js', 'dist/components/button/index.js', 'src/index.ts', 'themes/pitlane.js'];
const PRIVATE = [[/sourceMappingURL/, 'a source map reference'], [/\/(Users|home)\/[\w.-]+\//, 'a local path'], [/[\w.+-]+@[\w-]+\.(com|org|net|io|dev)\b/, 'an email address'], [/-----BEGIN [A-Z ]*PRIVATE KEY/, 'a private key'], [/\bgh[pousr]_[A-Za-z0-9]{20,}/, 'a token']];
// The environment is an allowlist: nothing from the outer npm run (npm_config_*, NODE_PATH) can steer the consumer's resolution.
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => /^(HOME|TMPDIR|npm_config_cache|SSL_CERT_FILE|NODE_EXTRA_CA_CERTS|(HTTPS?|NO)_PROXY|(https?|no)_proxy)$/.test(k)));
env.PATH = `${dirname(process.execPath)}:/usr/bin:/bin:/usr/sbin:/sbin`;

// Tarball entries (paths without the leading "package/"): only LICENSE, README, package.json and dist JS, declarations and CSS ship.
export const REQUIRED = ['LICENSE', 'README.md', 'package.json'];
const DEV_IN_DIST = /^dist\/(?:.*\/)?(?:__tests__|tests?|demo|playground|scripts?|stories)\/|\.(?:test|spec|stories)\.(?:js|d\.ts)$/;
export const inventoryProblems = (paths) => [...REQUIRED.filter((p) => !paths.includes(p)).map((p) => `${p}: required file is missing`), ...paths.flatMap((p) => /\.map$|\.tsbuildinfo$/.test(p) ? [`${p}: a source map or build info file`] : DEV_IN_DIST.test(p) ? [`${p}: a compiled test, playground or development script`] : REQUIRED.includes(p) || /^dist\/.+\.(js|d\.ts|css)$/.test(p) ? [] : [`${p}: not an allowed package file`])];
// Effective cascade-layer order of the two library layers: the first mention of each name, in an explicit `@layer a, b;` statement or a block.
export function layerOrderProblems(css, first = 'cin.tokens', second = 'cin.components') {
  const order = [];
  for (const m of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/@layer\s+([^{;]+?)\s*[{;]/g)) for (const name of m[1].split(',')) if (!order.includes(name.trim())) order.push(name.trim());
  const [a, b] = [order.indexOf(first), order.indexOf(second)];
  return a < 0 || b < 0 ? [`missing layer: ${[[first, a], [second, b]].filter(([, i]) => i < 0).map(([n]) => n).join(', ')}`] : a > b ? [`${second} is ordered before ${first} (${order.join(' > ')})`] : [];
}
export const privateFindings = (text) => PRIVATE.filter(([re]) => re.test(text)).map(([, what]) => what);
// Peer ranges of the form "^18.2 || ^19".
export const satisfiesPeer = (range, version) => { const [maj, min] = version.split('.').map(Number); return range.split('||').some((r) => { const [a, b = '0'] = r.trim().replace('^', '').split('.'); return maj === Number(a) && min >= Number(b); }); };
export const exportProblems = (names) => [...PUBLIC_EXPORTS.filter((n) => !names.includes(n)).map((n) => `missing export ${n}`), ...names.filter((n) => !PUBLIC_EXPORTS.includes(n)).map((n) => `unexpected export ${n}`)];
// The jsdom render matrix needs the Node range jsdom declares ("^22.22.2 || ^24.15.0 || >=26.0.0"); an older Node fails deep inside undici with an unreadable stack.
export function nodeProblem(version, range, nvmrc) {
  const [maj, min, pat] = version.split('.').map(Number);
  const fits = range.split('||').some((clause) => { const m = /^\s*(\^|>=)(\d+)\.(\d+)\.(\d+)\s*$/.exec(clause); if (!m) return false; const [a, b, c] = m.slice(2).map(Number); return (maj > a || (maj === a && (min > b || (min === b && pat >= c)))) && (m[1] === '>=' || maj === a); });
  return fits ? null : `Node ${version} cannot run the jsdom render matrix (jsdom requires ${range}). Run \`nvm use\` (the repository's .nvmrc is ${nvmrc}) and try again.`;
}
// Removes the directory when `fn` returns, throws, or (for an async fn) settles.
export function withTemp(fn) {
  const dir = mkdtempSync(join(tmpdir(), 'cin-consumer-')); const clean = () => rmSync(dir, { recursive: true, force: true });
  let result; try { result = fn(dir); } catch (error) { clean(); throw error; }
  return typeof result?.then === 'function' ? result.finally(clean) : (clean(), result);
}

const run = (cmd, args, cwd) => spawnSync(cmd, args, { cwd, env, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const must = (what, cmd, args, cwd) => { const r = run(cmd, args, cwd); if (r.status !== 0) throw new Error(`${what} failed (exit ${r.status})\n${(r.stdout + r.stderr).split('\n').slice(-25).join('\n')}`); return r; };
const ok = (msg) => console.log(`  ok  ${msg}`);
const assert = (cond, msg) => { if (!cond) throw new Error(msg); };
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]);
// Every physical copy of a package under the consumer's node_modules, nested ones included.
const copies = (nm, name) => existsSync(nm) ? readdirSync(nm).flatMap((entry) => (entry.startsWith('@') ? readdirSync(join(nm, entry)).map((s) => `${entry}/${s}`) : [entry]).flatMap((id) => [...(id === name ? [join(nm, id)] : []), ...copies(join(nm, id, 'node_modules'), name)])) : [];

// Compile-only negative probe: never imported by the application and never rendered.
const NEGATIVE = `import { Button } from 'chromaframe';\n// @ts-expect-error the declarations reject an unknown variant\nexport const rejected = <Button variant="nope">x</Button>;\n`;
const MAIN = `import { createRoot } from 'react-dom/client';
import { Button, CinemaProvider, Dialog, DialogTrigger, Heading, Input, Select, SelectItem, Text, TextField, Tooltip, TooltipTrigger, meadowlight, pitlane, useCinema, type ButtonProps, type Mode, type ThemeManifest } from 'chromaframe';
// styles.css first on purpose: the layer order must not depend on the import order.
import 'chromaframe/styles.css';
import 'chromaframe/tokens.css';
import 'chromaframe/themes/pitlane.css';
import 'chromaframe/themes/meadowlight.css';

const themes: Record<string, ThemeManifest> = { pitlane, meadowlight };
const label: ButtonProps['variant'] = 'neutral';
function Modes() { const { theme, mode, setMode } = useCinema(); const next: Mode = 'system'; return <Button variant={label} onPress={() => setMode(next)}>{theme.id}:{mode}</Button>; }
createRoot(document.getElementById('root')!).render(
  <CinemaProvider theme={themes.meadowlight ?? pitlane}>
    <Heading level={1}>Consumer</Heading><Text>body</Text><Modes />
    <Input aria-label="Name" /><TextField label="Project" isRequired />
    <Select label="Tyre"><SelectItem id="soft">Soft</SelectItem></Select>
    <TooltipTrigger><Button>Hint</Button><Tooltip>Tip</Tooltip></TooltipTrigger>
    <DialogTrigger><Button>Open</Button><Dialog title="Dialog">Hello</Dialog></DialogTrigger>
  </CinemaProvider>,
);
`;
const PROBE = `const mod = await import('chromaframe');
const code = (spec) => { try { import.meta.resolve(spec); return null; } catch (e) { return e.code ?? String(e); } };
console.log(JSON.stringify({ names: Object.keys(mod), entry: import.meta.resolve('chromaframe'), css: ${JSON.stringify(CSS_SUBPATHS)}.map((s) => import.meta.resolve('chromaframe/' + s)),
  blocked: Object.fromEntries(${JSON.stringify(BLOCKED)}.map((s) => [s, code('chromaframe/' + s)])), pkg: import.meta.resolve('chromaframe/package.json') }));
`;

async function main() {
  const lib = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
  const dev = lib.devDependencies; const npm = join(dirname(process.execPath), 'npm');
  // --browser needs external Chromium tooling: refuse before the long build, never skip the browser assertions silently.
  const browser = process.argv.includes('--browser'); const nodePath = process.env.CIN_BROWSER_NODE_PATH;
  const at = process.argv.indexOf('--drop-token'); const dropToken = at > 0 ? process.argv[at + 1] : undefined; // negative test: needs --browser
  if (at > 0 && (!browser || !/^--cin-[\w-]+$/.test(dropToken ?? ''))) throw new Error('--drop-token <--cin-token-name> must be used together with --browser');
  if (browser) { const problem = browserToolingProblem(nodePath); if (problem) throw new Error(problem); }
  // Usage and tooling errors come first, so they are reported identically on every Node; only then is the Node version checked, before the long build.
  const nodeIssue = nodeProblem(process.versions.node, JSON.parse(readFileSync(join(ROOT, 'node_modules/jsdom/package.json'), 'utf8')).engines.node, readFileSync(join(ROOT, '.nvmrc'), 'utf8').trim()); if (nodeIssue) throw new Error(nodeIssue);
  if (!process.argv.includes('--skip-build')) { must('build', npm, ['run', 'build'], ROOT); ok('built the library'); }
  const cleanups = [];
  await withTemp(async (tmp) => {
    // One handler: stop the static server and the checker child (bounded: SIGTERM, then SIGKILL) and only then remove the temporary consumer.
    for (const sig of ['SIGINT', 'SIGTERM']) process.once(sig, async () => { for (const stop of cleanups.splice(0)) try { await stop(); } catch { /* best effort */ } rmSync(tmp, { recursive: true, force: true }); process.exit(130); });
    assert(!realpathSync(tmp).startsWith(ROOT + sep), 'the consumer must live outside the repository');
    const pack = join(tmp, 'pack'); const app = join(tmp, 'app'); mkdirSync(pack); mkdirSync(join(app, 'src'), { recursive: true });
    // 1. A real tarball and its inventory.
    const packed = JSON.parse(must('npm pack', npm, ['pack', '--ignore-scripts', '--json', '--pack-destination', pack], ROOT).stdout)[0];
    const tgz = join(pack, packed.filename);
    const listed = must('tar -t', 'tar', ['-tzf', tgz], ROOT).stdout.split('\n').filter((l) => l && !l.endsWith('/')).map((l) => l.replace(/^package\//, '')).sort();
    const problems = inventoryProblems(listed); assert(problems.length === 0, `tarball inventory:\n${problems.join('\n')}`);
    mkdirSync(join(tmp, 'x')); must('tar -x', 'tar', ['-xzf', tgz, '-C', join(tmp, 'x')], ROOT);
    const leaks = walk(join(tmp, 'x')).flatMap((f) => privateFindings(readFileSync(f, 'utf8')).map((w) => `${f.split(`${sep}package${sep}`)[1]}: ${w}`));
    assert(leaks.length === 0, `private material in the tarball:\n${leaks.join('\n')}`);
    ok(`tarball ${packed.filename}: ${listed.length} files, ${packed.size} bytes; only dist JS, declarations and CSS plus LICENSE, README and package.json; no source maps or private material`);
    if (process.env.CIN_VERBOSE) console.log(listed.map((p) => `        ${p}`).join('\n'));
    // 2. Install the tarball into a clean app with the already approved versions.
    const pins = { react: dev.react, 'react-dom': dev['react-dom'], '@types/react': dev['@types/react'], '@types/react-dom': dev['@types/react-dom'], typescript: dev.typescript, vite: dev.vite, jsdom: dev.jsdom }; // jsdom: the version the repository already uses, for the render matrix in step 6
    writeFileSync(join(app, 'package.json'), JSON.stringify({ name: 'consumer', private: true, type: 'module', dependencies: { ...pins, chromaframe: `file:${tgz}` } }, null, 2));
    const install = must('npm install', npm, ['install', '--ignore-scripts', '--no-audit', '--no-fund', '--prefer-offline', '--strict-peer-deps', '--no-legacy-peer-deps', '--no-force'], app);
    assert(!/ERESOLVE|peer dep|unmet peer/i.test(install.stdout + install.stderr), `peer dependency warnings:\n${install.stderr}`);
    // Command-line flags beat any inherited .npmrc, so peer validation cannot be weakened; `npm ls` then validates the whole installed graph.
    const graph = run(npm, ['ls', '--all', '--json', '--no-legacy-peer-deps'], app); const graphJson = JSON.parse(graph.stdout || '{}');
    assert(graph.status === 0 && !graphJson.problems, `npm ls reports an invalid dependency graph:\n${(graphJson.problems ?? [graph.stderr]).join('\n')}`);
    const nm = join(app, 'node_modules'); const installed = join(nm, 'chromaframe');
    assert(lstatSync(installed).isDirectory() && !lstatSync(installed).isSymbolicLink(), 'chromaframe must be a real directory, not a symlink');
    assert(realpathSync(installed) === join(realpathSync(app), 'node_modules', 'chromaframe'), 'chromaframe must resolve inside the consumer');
    const lock = JSON.parse(readFileSync(join(app, 'package-lock.json'), 'utf8')); const entry = lock.packages['node_modules/chromaframe'];
    assert(entry && !entry.link && /\.tgz$/.test(entry.resolved) && entry.integrity, 'the lockfile must record an installed tarball, not a link');
    const version = (name) => JSON.parse(readFileSync(join(nm, name, 'package.json'), 'utf8')).version;
    const versions = Object.fromEntries(['chromaframe', 'react', 'react-dom', 'react-aria', 'react-aria-components', 'react-stately', 'typescript', 'vite', '@types/react', '@types/react-dom'].map((n) => [n, version(n)]));
    assert(versions['react-aria'] === lib.dependencies['react-aria'] && versions['react-aria-components'] === lib.dependencies['react-aria-components'], 'React Aria resolved to a different version than the library pins');
    const peers = JSON.parse(readFileSync(join(installed, 'package.json'), 'utf8')).peerDependencies;
    for (const [name, range] of Object.entries(peers)) assert(satisfiesPeer(range, versions[name]), `${name}@${versions[name]} does not satisfy the peer range ${range}`);
    for (const name of ['react', 'react-dom', 'react-aria', 'react-aria-components', 'react-stately']) assert(copies(nm, name).length === 1, `${name}: ${copies(nm, name).length} physical copies`);
    assert(findProblems(lock).length === 0, 'the consumer lockfile has duplicate React Aria packages');
    ok(`installed as a real directory from the tarball; peers satisfied; one copy each of react, react-dom, react-aria, react-aria-components, react-stately (${Object.entries(versions).map(([n, v]) => `${n} ${v}`).join(', ')})`);
    // 3. Runtime resolution: exports, CSS subpaths, blocked deep imports (Node ESM, from the installed copy).
    writeFileSync(join(app, 'probe.mjs'), PROBE);
    const probe = JSON.parse(must('probe', process.execPath, ['probe.mjs'], app).stdout);
    const inside = (url) => fileURLToPath(url).startsWith(`${join(realpathSync(app), 'node_modules', 'chromaframe')}${sep}`);
    const names = probe.names.sort(); const bad = exportProblems(names); assert(bad.length === 0, bad.join('; '));
    assert([probe.entry, probe.pkg, ...probe.css].every(inside), 'a public specifier resolved outside the installed package');
    for (const [spec, c] of Object.entries(probe.blocked)) assert(c === 'ERR_PACKAGE_PATH_NOT_EXPORTED', `chromaframe/${spec} was not blocked (${c})`);
    for (const [i, s] of CSS_SUBPATHS.entries()) assert(readFileSync(fileURLToPath(probe.css[i])).equals(readFileSync(join(tmp, 'x/package/dist', s))), `chromaframe/${s} differs from the tarball`);
    ok(`all ${names.length} public exports (${names.join(', ')}), ${CSS_SUBPATHS.length} CSS subpaths (${CSS_SUBPATHS.join(', ')}), package.json; ${BLOCKED.length} deep imports blocked`);
    // 4. Strict TypeScript against the packaged declarations, plus a negative probe through the type resolver.
    writeFileSync(join(app, 'src/main.tsx'), MAIN); writeFileSync(join(app, 'src/negative.tsx'), NEGATIVE);
    writeFileSync(join(app, 'src/env.d.ts'), '/// <reference types="vite/client" />\n'); // the standard Vite template file; it declares CSS side-effect imports, which TypeScript 7 otherwise reports (TS2882)
    writeFileSync(join(app, 'src/blocked.ts'), "import 'chromaframe/dist/tokens/contract.js';\n");
    const base = { target: 'ES2022', lib: ['ES2023', 'DOM', 'DOM.Iterable'], module: 'ESNext', moduleResolution: 'Bundler', jsx: 'react-jsx', strict: true, isolatedModules: true, verbatimModuleSyntax: true, skipLibCheck: false, types: [], noEmit: true };
    writeFileSync(join(app, 'tsconfig.json'), JSON.stringify({ compilerOptions: base, include: ['src/main.tsx', 'src/negative.tsx', 'src/env.d.ts'] }));
    writeFileSync(join(app, 'tsconfig.blocked.json'), JSON.stringify({ compilerOptions: base, include: ['src/blocked.ts'] }));
    const tsc = join(nm, '.bin/tsc');
    must('strict tsc', tsc, ['-p', 'tsconfig.json'], app);
    const blocked = run(tsc, ['-p', 'tsconfig.blocked.json'], app);
    assert(blocked.status !== 0 && /chromaframe\/dist\/tokens\/contract\.js/.test(blocked.stdout), 'TypeScript resolved an internal deep import');
    ok('strict TypeScript (skipLibCheck: false) compiles every public export, and a compile-only probe confirms an invalid prop is rejected; an internal deep import does not type-resolve');
    // 5. A production build with Vite, then the cascade layers and both production themes in the generated CSS.
    writeFileSync(join(app, 'index.html'), '<!doctype html><html><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>\n');
    must('vite build', join(nm, '.bin/vite'), ['build'], app);
    const css = walk(join(app, 'dist/assets')).filter((f) => f.endsWith('.css')).map((f) => readFileSync(f, 'utf8')).join('\n');
    const js = walk(join(app, 'dist/assets')).filter((f) => f.endsWith('.js')).map((f) => readFileSync(f, 'utf8')).join('\n');
    for (const [re, what] of [[/@layer\s+cin\.components\s*\{/, 'the components layer'], [/@layer\s+cin\.tokens\s*\{/, 'the tokens layer'], [/data-cin-theme=["']?pitlane/, 'the Pitlane theme'], [/data-cin-theme=["']?meadowlight/, 'the Meadowlight theme'], [/data-cin-mode=["']?dark/, 'the dark mode selector'], [/\.cin-button/, 'component rules']]) assert(re.test(css), `built CSS lacks ${what}; layer statements found: ${(css.match(/@layer[^{;]*[{;]/g) ?? []).slice(0, 12).join(" ")}`);
    // The order statement may be minified away; the effective order (explicit statement or first block) must still put tokens below components.
    const order = layerOrderProblems(css); assert(order.length === 0, `built CSS layer order: ${order.join('; ')}`);
    assert(privateFindings(css + js).length === 0, 'the built application carries private material');
    ok(`vite build: ${(css.length / 1024).toFixed(1)} kB CSS with cin.tokens and cin.components layers, Pitlane and Meadowlight themes and component rules`);
    // 6. E04-S11b-1: the render matrix, run by Node against the SAME installed tarball (jsdom; attributes, identity, focus, overlays, forms).
    mkdirSync(join(app, 'test')); for (const f of ['dom-setup.mjs', 'render-matrix.mjs']) writeFileSync(join(app, 'test', f), readFileSync(join(ROOT, 'scripts/consumer', f)));
    const matrix = must('render matrix', process.execPath, ['--test', 'test/render-matrix.mjs'], app);
    const counts = Object.fromEntries([...matrix.stdout.matchAll(/^ℹ (tests|pass|fail|skipped) (\d+)/gm)].map((m) => [m[1], Number(m[2])]));
    assert(counts.tests > 0 && counts.pass === counts.tests && !counts.fail && !counts.skipped, `render matrix counts: ${JSON.stringify(counts)}`);
    ok(`render matrix in jsdom against the installed package: ${counts.pass} of ${counts.tests} tests passed (components, theme and mode switching, identity, values, focus, open overlays, nested scopes, forms, Select in Dialog)`);
    // 7. (--browser) The same installed package in a production build, in real Chromium: CSS coexistence.
    if (browser) await runBrowser({ app, nm: join(app, 'node_modules'), env, nodePath, cleanups, ok, dropToken });
    console.log(`consumer smoke test passed${browser ? ' (including the Chromium checks)' : ''}; temporary files removed`);
  });
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  main().catch((error) => { console.error(`consumer smoke test FAILED: ${error.message}`); process.exitCode = 1; });
}
