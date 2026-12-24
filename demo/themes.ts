import type { ThemeManifest } from '../src/index.js';

// The playground's theme registry. Temporary neutral themes are for comparing theme switching and are never shipped (D43 era
// demo/themes). Production themes (Pitlane, E03-S03b) are added here from the public entry point.
export interface PlaygroundTheme {
  readonly manifest: ThemeManifest;
  readonly label: string;
  readonly temporary: boolean;
}

export const playgroundThemes: readonly PlaygroundTheme[] = [
  { manifest: { id: 'demo-warm', modes: ['light', 'dark'], defaultMode: 'light' }, label: 'Demo warm (temporary)', temporary: true },
  { manifest: { id: 'demo-cool', modes: ['dark'], defaultMode: 'dark' }, label: 'Demo cool, dark only (temporary)', temporary: true },
];
