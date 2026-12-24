import type { Mode as ConcreteMode } from '../tokens/contract.js';

/** A requested or effective mode. `system` is resolved by CSS (ADR 0003 section 5, ADR 0005 section 2). */
export type Mode = ConcreteMode | 'system';

/** The runtime facts about a theme. A theme module exports one next to its palette data; no palette data is included. */
export interface ThemeManifest {
  readonly id: string;
  readonly modes: readonly ConcreteMode[];
  readonly defaultMode: ConcreteMode;
}
