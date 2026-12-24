import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// React Aria keeps module-level contexts (the portal context among them). Two physical copies of these packages would split that state,
// so the lockfile must resolve each to exactly one copy; a missing package is also a failure (a renamed or dropped dependency would
// otherwise leave the check passing vacuously). Reads the lockfile only; needs no install.
export const WATCHED = ['react-aria', 'react-aria-components', 'react-stately'];

// Returns one problem per watched package that is missing from the lockfile or resolved to more than one copy.
export function findProblems(lock, watched = WATCHED) {
  const copies = new Map(watched.map((name) => [name, []]));
  for (const [path, entry] of Object.entries(lock.packages ?? {})) {
    const name = path.split('node_modules/').pop();
    if (copies.has(name) && !entry.link) copies.get(name).push(`${path} (${entry.version})`);
  }
  return [...copies].filter(([, paths]) => paths.length !== 1).map(([name, paths]) => ({ name, paths }));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = process.argv[2] ?? 'package-lock.json';
  const problems = findProblems(JSON.parse(readFileSync(file, 'utf8')));
  for (const { name, paths } of problems) console.error(paths.length === 0 ? `${name} is missing from the lockfile` : `${name} resolves to ${paths.length} copies:\n  ${paths.join('\n  ')}`);
  if (problems.length > 0) process.exit(1);
  console.log(`react-aria dedupe: one copy of each of ${WATCHED.join(', ')}`);
}
