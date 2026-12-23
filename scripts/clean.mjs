// Removes only <package root>/dist. Refuses to run if the resolved target is anything else.
import { rmSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const target = resolve(root, 'dist');
if (basename(target) !== 'dist' || dirname(target) !== root) {
  console.error(`clean: refusing to remove ${target}`);
  process.exit(1);
}
rmSync(target, { recursive: true, force: true });
