import type { Mode as ConcreteMode } from '../tokens/contract.js';

/** A requested or effective mode. `system` is resolved by CSS (ADR 0003 section 5, ADR 0005 section 2). */
export type Mode = ConcreteMode | 'system';

/** The runtime facts about a theme. A theme module exports one next to its palette data; no palette data is included. */
export interface ThemeManifest {
  readonly id: string;
  readonly modes: readonly ConcreteMode[];
  readonly defaultMode: ConcreteMode;
}

const ID = /^[a-z][a-z0-9-]*$/;

/** Everything wrong with a manifest, or an empty list. Never throws, whatever the input. */
export function manifestProblems(manifest: unknown): string[] {
  if (typeof manifest !== 'object' || manifest === null) return ['manifest must be an object'];
  const { id, modes, defaultMode } = manifest as Record<string, unknown>;
  const problems: string[] = [];
  if (typeof id !== 'string' || !ID.test(id)) problems.push('id must match [a-z][a-z0-9-]*');
  if (!Array.isArray(modes) || modes.length === 0) problems.push('modes must be a non-empty array');
  else {
    if (modes.some((m) => m !== 'light' && m !== 'dark')) problems.push('modes may contain only "light" and "dark"');
    if (new Set(modes).size !== modes.length) problems.push('modes must not contain duplicates');
  }
  if (!Array.isArray(modes) || !modes.includes(defaultMode)) problems.push('defaultMode must be one of modes');
  return problems;
}
