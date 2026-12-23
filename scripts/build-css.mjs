// Deterministic CSS assembly. Not a bundler: no @import resolution, transforms or minification.
// Inputs (all under the package root; sorted by relative path):
//   styles/layers.css      required; holds the one `@layer a, b;` order statement
//   styles/tokens/*.css    optional; token files
//   styles/themes/*.css    optional; copied unchanged to dist/themes/
//   src/**/*.css           optional; component styles
// Outputs: dist/tokens.css (layers + tokens), dist/styles.css (layers + component CSS), dist/themes/*.css.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync, copyFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const orderStatement = /@layer\s+[^{};]+;/;

function fail(message) {
  console.error(`build-css: ${message}`);
  process.exit(1);
}

function list(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith('.css'))
    .map((e) => join(e.parentPath, e.name))
    .sort();
}

const layersPath = join(root, 'styles/layers.css');
if (!existsSync(layersPath)) fail('missing required input styles/layers.css');
const layers = readFileSync(layersPath, 'utf8').trim();
if (!/^@layer\s+[^{};]+;$/.test(layers)) fail('styles/layers.css must contain exactly one `@layer a, b;` statement');

function read(file) {
  const css = readFileSync(file, 'utf8');
  if (orderStatement.test(css)) fail(`${file.slice(root.length + 1)} declares a layer order; it belongs only in styles/layers.css`);
  return css.trim();
}

const assemble = (files) => [layers, ...files.map(read)].join('\n\n') + '\n';

mkdirSync(join(dist, 'themes'), { recursive: true });
writeFileSync(join(dist, 'tokens.css'), assemble(list(join(root, 'styles/tokens'))));
writeFileSync(join(dist, 'styles.css'), assemble(list(join(root, 'src'))));
for (const file of list(join(root, 'styles/themes'))) copyFileSync(file, join(dist, 'themes', file.slice(file.lastIndexOf('/') + 1)));
