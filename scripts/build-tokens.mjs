// Generates dist/themes/<id>.css from the compiled token contract and the production theme modules (E02-S02b).
// Defaults (package-relative; overridable for tests): --contract dist/tokens/contract.js (exports `contract`),
// --themes dist/tokens/themes (one `<id>.js` per theme, default export), --out dist/themes.
// With no themes it generates nothing and succeeds. It never overwrites an existing file.
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { generate } from './lib/tokens-css.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const fail = (message) => {
  console.error(`build-tokens: ${message}`);
  process.exit(1);
};
const args = { contract: 'dist/tokens/contract.js', themes: 'dist/tokens/themes', out: 'dist/themes' };
for (let i = 2; i < process.argv.length; i += 2) {
  const key = process.argv[i].replace(/^--/, '');
  if (!(key in args) || process.argv[i + 1] === undefined) fail(`bad argument ${process.argv[i]}`);
  args[key] = process.argv[i + 1];
}
const rel = (p) => relative(root, p);
const load = (file) => import(pathToFileURL(file).href);

const contractFile = resolve(root, args.contract);
if (!existsSync(contractFile)) fail(`missing ${rel(contractFile)}; compile the sources first`);
const { contract } = await load(contractFile);
if (!contract) fail(`${rel(contractFile)} does not export "contract"`);

const themesDir = resolve(root, args.themes);
const files = existsSync(themesDir) ? readdirSync(themesDir).filter((f) => f.endsWith('.js')).sort() : [];
const themes = [];
for (const f of files) {
  const { default: theme } = await load(join(themesDir, f));
  if (!theme) fail(`${f} has no default export`);
  if (theme.id !== basename(f, '.js')) fail(`${f}: theme id "${theme.id}" must match the file name`);
  themes.push(theme);
}

let outputs = [];
try {
  outputs = generate(contract, themes);
} catch (e) {
  fail(e.message);
}
const outDir = resolve(root, args.out);
for (const o of outputs) if (existsSync(join(outDir, o.file))) fail(`${rel(join(outDir, o.file))} already exists (a hand-written theme file?)`);
if (outputs.length) mkdirSync(outDir, { recursive: true });
for (const o of outputs) writeFileSync(join(outDir, o.file), o.css);
console.log(outputs.length ? `build-tokens: generated ${outputs.length} theme file(s) in ${rel(outDir)}` : `build-tokens: no themes in ${rel(themesDir)}; nothing generated`);
