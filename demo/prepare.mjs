// Generates demo/generated/*.css from demo/themes with the real contract, gamut check and contrast pairs.
// Needs a build first (`npm run build`). Removes only demo/generated, which build-tokens would not overwrite.
import { existsSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
if (!existsSync(resolve(root, 'dist/tokens/contrast.js'))) {
  console.error('demo: run `npm run build` first');
  process.exit(1);
}
rmSync(resolve(root, 'demo/generated'), { recursive: true, force: true });
const run = spawnSync(process.execPath, ['scripts/build-tokens.mjs', '--themes', 'demo/themes', '--out', 'demo/generated'], { cwd: root, stdio: 'inherit' });
process.exit(run.status ?? 1);
