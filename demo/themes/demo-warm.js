import { makeTheme } from '../theme-kit.js';

// TEMPORARY DEVELOPMENT THEME (two modes). Replaced by real themes in E03.
export default makeTheme({ id: 'demo-warm', label: 'warm, light and dark', hue: 60, modes: ['light', 'dark'], defaultMode: 'light' });
