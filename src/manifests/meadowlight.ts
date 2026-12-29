import type { ThemeManifest } from '../runtime/manifest.js';

/**
 * Meadowlight, the Midsommar-inspired theme (light and dark; light is the default). The manifest is the only part the main entry exports; the palette
 * lives in `src/tokens/themes/meadowlight.ts` and ships as `chromaframe/themes/meadowlight.css`. The name is provisional and uncleared (E03-S09).
 */
export const meadowlight: ThemeManifest = { id: 'meadowlight', modes: ['light', 'dark'], defaultMode: 'light' };
