import { makeTheme } from '../theme-kit.js';

// TEMPORARY DEVELOPMENT THEME (one mode, dark only). Replaced by real themes in E03.
export default makeTheme({ id: 'demo-cool', label: 'cool, dark only', hue: 250, modes: ['dark'], defaultMode: 'dark' });
