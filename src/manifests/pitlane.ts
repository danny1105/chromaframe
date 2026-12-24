import type { ThemeManifest } from '../runtime/manifest.js';

/**
 * Pitlane, the Rush-inspired theme (dark only). The manifest is the only part the main entry exports; the palette lives in
 * `src/tokens/themes/pitlane.ts` and ships as `chromaframe/themes/pitlane.css`. The name is provisional and uncleared (E03-S09).
 */
export const pitlane: ThemeManifest = { id: 'pitlane', modes: ['dark'], defaultMode: 'dark' };
