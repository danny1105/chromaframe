import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// React Aria keeps module-level contexts (the portal context among them). Two physical copies of these packages would split that state,
// so the lockfile must resolve each to exactly one copy. Reads the lockfile only; needs no install.
export const WATCHED = ['react-aria', 'react-aria-components', 'react-stately'];

export function findDuplicates(lock, watched = WATCHED) {
  const copies = new Map(watched.map((name) => [name, []]));
  for (const [path, entry] of Object.entries(lock.packages ?? {})) {
    const name = path.split('node_modules/').pop();
    if (copies.has(name) && !entry.link) copies.get(name).push(`${path} (${entry.version})`);
  }
  return [...copies].filter(([, paths]) => paths.length > 1).map(([name, paths]) => ({ name, paths }));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = process.argv[2] ?? 'package-lock.json';
  const duplicates = findDuplicates(JSON.parse(readFileSync(file, 'utf8')));
  for (const { name, paths } of duplicates) console.error(`${name} resolves to ${paths.length} copies:\n  ${paths.join('\n  ')}`);
  if (duplicates.length > 0) process.exit(1);
  console.log(`react-aria dedupe: one copy of each of ${WATCHED.join(', ')}`);
}
