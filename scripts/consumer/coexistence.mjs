// E04-S11b-2a: the CSS coexistence fixture and its expectations. Pure data and string builders: no browser, no app imports.
// Used by scripts/consumer/browser.mjs (generation and production-build checks) and by browser-check.cjs (the computed-style checks).
export const LIB_CSS = ['chromaframe/tokens.css', 'chromaframe/themes/pitlane.css', 'chromaframe/themes/meadowlight.css', 'chromaframe/styles.css'];

// A typical application's global rules. Values are chosen so that the library's value and the consumer's value always differ.
const RULES = `:root { --consumer-marker: 1; }
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; padding: 8px; font-family: Georgia, serif; font-size: 15px; line-height: 1.7; color: rgb(10, 20, 30); background: rgb(250, 245, 235); }
h1, p { margin: 0 0 1rem; }
h1 { font-family: "Courier New", monospace; font-size: 2.2rem; font-weight: 400; letter-spacing: 1px; }
p { font-size: 13px; }
button, input { font: inherit; }
button { appearance: none; background: none; border: 0; padding: 0; border-radius: 0; min-height: 0; box-sizing: content-box; }
a { color: rgb(1, 2, 3); }
`;
export const CSS_FILES = {
  'consumer.css': RULES, // unlayered
  'reset.css': `@layer reset {\n${RULES}}\n`, // the same rules in a layer
};

// layers: the page declares the intended layer order in an inline <style> BEFORE any stylesheet loads (an `@layer a, b;` statement inside an imported CSS file is not reliable under Vite's minifier).
// winner: who must win the properties both sides set. order: the layer order the PRODUCTION build must contain. library/consumer: what the page links.
export const PAGES = [
  { name: 'lib-only', css: [...LIB_CSS], winner: 'library', order: ['cin.tokens', 'cin.components'], baseline: 'baseline-none' },
  { name: 'unlayered-lib-first', css: [...LIB_CSS, './consumer.css'], winner: 'consumer', order: ['cin.tokens', 'cin.components'], baseline: 'baseline-unlayered' },
  { name: 'unlayered-app-first', css: ['./consumer.css', ...LIB_CSS], winner: 'consumer', order: ['cin.tokens', 'cin.components'], baseline: 'baseline-unlayered' },
  { name: 'layered-lib-first', layers: true, css: [...LIB_CSS, './reset.css'], winner: 'library', order: ['reset', 'cin.tokens', 'cin.components'], baseline: 'baseline-layered' },
  { name: 'layered-app-first', layers: true, css: ['./reset.css', ...LIB_CSS], winner: 'library', order: ['reset', 'cin.tokens', 'cin.components'], baseline: 'baseline-layered' },
  // The hazard: the reset layer is declared AFTER the library's layers, so it outranks them even though it is layered.
  { name: 'late-reset-layer', css: [...LIB_CSS, './reset.css'], winner: 'consumer', order: ['cin.tokens', 'cin.components', 'reset'], baseline: 'baseline-layered' },
  { name: 'baseline-none', css: [], baseline: null, order: [] },
  { name: 'baseline-unlayered', css: ['./consumer.css'], baseline: null, order: [] },
  { name: 'baseline-layered', layers: true, css: ['./reset.css'], baseline: null, order: ['reset', 'cin.tokens', 'cin.components'] },
];
export const hasLibrary = (page) => page.css.some((c) => c.startsWith('chromaframe/'));
const isConsumer = (c) => c === './consumer.css' || c === './reset.css';
export const hasConsumer = (page) => page.css.some(isConsumer);

// What each provider element must compute. `library`: [css property, token expression] resolved by a probe inside the scope, so the
// expected value is derived from the tokens and never from another page. `consumer`: literal values from RULES ('=body.x': inherited).
// A consumer's `font: inherit` resolves from .cin-scope (library body font family), so button and input keep the library family. `additive`: set only by the consumer; the library does not touch it, so every consumer scenario shows it.
export const ELEMENTS = {
  button: { sel: '#root .cin-button',
    library: { paddingLeft: ['padding-left', 'var(--cin-space-4)'], minHeight: ['min-height', 'var(--cin-size-control-md)'], borderTopWidth: ['border-top-width', 'var(--cin-border-width)'],
      borderTopLeftRadius: ['border-top-left-radius', 'var(--cin-radius-control)'], backgroundColor: ['background-color', 'var(--cin-color-action-primary-bg)'],
      color: ['color', 'var(--cin-color-text-on-action)'], columnGap: ['column-gap', 'var(--cin-space-2)'],
      fontFamily: ['font-family', 'var(--cin-font-family-body)'], fontSize: ['font-size', 'var(--cin-text-md)'] },
    libraryFixed: { boxSizing: 'border-box', display: 'inline-flex' },
    consumer: { paddingLeft: '0px', minHeight: '0px', borderTopWidth: '0px', borderTopLeftRadius: '0px', backgroundColor: 'rgba(0, 0, 0, 0)', boxSizing: 'content-box', fontSize: '=body.fontSize' }, additive: {} },
  heading: { sel: '#root h1.cin-heading',
    library: { fontFamily: ['font-family', 'var(--cin-font-family-heading)'], fontSize: ['font-size', 'var(--cin-text-xl)'], fontWeight: ['font-weight', 'var(--cin-weight-semibold)'], color: ['color', 'var(--cin-color-text-primary)'] },
    libraryFixed: { marginBottom: '0px' },
    consumer: { fontFamily: '"Courier New", monospace', fontSize: '35.2px', fontWeight: '400', marginBottom: '16px' }, additive: { letterSpacing: '1px' } },
  text: { sel: '#root p.cin-text',
    library: { fontFamily: ['font-family', 'var(--cin-font-family-body)'], fontSize: ['font-size', 'var(--cin-text-md)'], color: ['color', 'var(--cin-color-text-primary)'] },
    libraryFixed: { marginBottom: '0px' },
    consumer: { fontSize: '13px', marginBottom: '16px' }, additive: {} },
  input: { sel: '#root input.cin-input',
    library: { paddingLeft: ['padding-left', 'var(--cin-space-3)'], minHeight: ['min-height', 'var(--cin-size-control-md)'], borderTopWidth: ['border-top-width', 'var(--cin-border-width)'],
      borderTopLeftRadius: ['border-top-left-radius', 'var(--cin-radius-control)'], fontFamily: ['font-family', 'var(--cin-font-family-body)'], fontSize: ['font-size', 'var(--cin-text-md)'] },
    libraryFixed: { boxSizing: 'border-box' },
    consumer: { fontSize: '=body.fontSize' }, additive: {} },
};
// The library's documented global tokens (ADR 0006 section 4): fixed scales declared on :root, not theme tokens.
export const SCALE_TOKEN = /^--cin-(?:space-|text-|leading-|weight-|size-control-|border-width$|z-)/;
export const OUTSIDE = ['html', 'body', '#outside h1', '#outside p', '#outside a', '#outside button', '#outside input'];
// Computed properties that legitimately differ between two pages because the page holds different content (the provider tree); only html and body may differ in them.
export const LAYOUT_PROPS = new Set(['width', 'height', 'inline-size', 'block-size', 'perspective-origin', 'transform-origin']);

export const LAYER_STATEMENT = '@layer reset, cin.tokens, cin.components;';
const html = (page) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${page.name}</title>${page.layers ? `<style>${LAYER_STATEMENT}</style>` : ''}</head><body>
<div id="outside"><h1>Outside heading</h1><p>Outside paragraph <a href="#x">link</a></p><button type="button">Outside button</button> <input aria-label="Outside input" value="x"></div>
<div id="root"></div><script type="module" src="./${page.name}.js"></script></body></html>\n`;
const entry = (page) => `${page.css.map((c) => `import '${c}';`).join('\n')}\n${page.app ? `import './${page.app}';\n` : hasLibrary(page) ? "import { mount } from './app.js';\nmount(document.getElementById('root'));\n" : ''}`;
export const APP = `import { createElement as h } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, CinemaProvider, Heading, Input, Text, meadowlight } from 'chromaframe';
export const mount = (el) => createRoot(el).render(h(CinemaProvider, { theme: meadowlight },
  h(Heading, { level: 1, size: 'xl' }, 'Heading'), h(Text, { elementType: 'p' }, 'Body text'), h(Button, null, 'Press'), h(Input, { 'aria-label': 'Field', defaultValue: 'abc' })));
`;
// Every file of the fixture, by path inside the browser directory.
export const pageFiles = (page) => ({ [`${page.name}.html`]: html(page), [`${page.name}.js`]: entry(page) }); // a page with `app` loads that self-mounting module
export const fixtureFiles = () => ({ 'app.js': APP, ...CSS_FILES, ...Object.assign({}, ...PAGES.map(pageFiles)) });
// One build per page: pages must not share chunks, or the bundler could reorder or merge their CSS.
export const viteConfig = (page) => `import { defineConfig } from 'vite';
export default defineConfig({ root: 'browser', base: './', build: { outDir: '../dist-browser/${page.name}', emptyOutDir: true, rollupOptions: { input: 'browser/${page.name}.html' } } });
`;

// The effective cascade-layer order of CSS text: the first mention of each name, in an explicit statement or a block.
export function layerOrder(css) {
  const order = [];
  for (const m of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/@layer\s+([^{;]+?)\s*[{;]/g)) for (const n of m[1].split(',')) if (!order.includes(n.trim())) order.push(n.trim());
  return order;
}
// The CSS a built page applies, in document order: inline <style> blocks and linked stylesheets. `read(href)` returns the file text.
export const linkedCss = (pageHtml, read) => [...pageHtml.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>|<link\b[^>]*rel="stylesheet"[^>]*>/g)].map((m) => m[1] ?? read(/href="([^"]+)"/.exec(m[0])[1])).join('\n');
// Problems with a PRODUCTION-built page: what it really links, not what the sources intended.
export function builtPageProblems(page, css) {
  const found = layerOrder(css); const problems = [];
  if (JSON.stringify(found) !== JSON.stringify(page.order)) problems.push(`layer order is [${found.join(' > ')}], expected [${page.order.join(' > ')}]`);
  if (/\.cin-button/.test(css) !== hasLibrary(page)) problems.push(hasLibrary(page) ? 'the library CSS is missing' : 'the library CSS is present in a baseline');
  if (/--consumer-marker/.test(css) !== hasConsumer(page)) problems.push(hasConsumer(page) ? 'the consumer CSS is missing' : 'the consumer CSS is present');
  if (hasLibrary(page) && hasConsumer(page)) { // physical order of the built sheets, judged apart from layer precedence (layered pages too)
    const [lib, own] = [css.indexOf('.cin-button'), css.indexOf('--consumer-marker')]; const wantLibFirst = page.css.findIndex((c) => c.startsWith('chromaframe/')) < page.css.findIndex(isConsumer);
    if ((lib < own) !== wantLibFirst) problems.push('the library and consumer stylesheets are in the other import order');
  }
  return problems;
}

// Custom properties an expression references, and those of them that do not resolve to a non-empty value in the provider scope (`values`: name -> computed value).
// An unresolved var() makes a probe and the component agree on an inherited or initial value, so a probe alone cannot show that a token exists.
export const CONTROL_TOKEN = '--cin-control-removed-token';
// The CSS text without any declaration of one custom property (the negative test removes a required token from a temporary installed copy).
export const withoutToken = (css, name) => css.replace(new RegExp(`${name}\\s*:[^;}]*;?`, 'g'), '');
// --drop-token (negative test): the tokens the checker's FAIL lines name as missing (JSON detail { missing: [...] }), matched by exact name, and the verdict.
export const missingTokenReports = (output) => output.split('\n').filter((l) => l.startsWith('FAIL ') && l.includes(' exists and is non-empty in the provider scope ')).flatMap((l) => { try { return JSON.parse(l.slice(l.indexOf(' {"missing"'))).missing; } catch { return []; } });
export const dropTokenProblem = (output, code, token) => code !== 1 ? `the checker exited ${code}, expected 1 (a coexistence FAIL)` : missingTokenReports(output).includes(token) ? null : `no FAIL line reports ${token} as missing (reported: ${[...new Set(missingTokenReports(output))].join(', ') || 'nothing'})`;
export const tokenNames = (expr) => expr.match(/--[\w-]+/g) ?? [];
export const missingTokens = (names, values) => [...new Set(names)].filter((n) => !(values[n] ?? '').trim());

// The expected computed value of each property of one element: [prop, 'probe', cssProp, tokenExpr] or [prop, 'literal', value, 'library' | 'consumer' | 'additive'].
export function expectations(el, winner, withConsumer) {
  const out = []; const consumerWins = winner === 'consumer';
  for (const [prop, [css, token]] of Object.entries(el.library)) out.push(consumerWins && prop in el.consumer ? [prop, 'literal', el.consumer[prop], 'consumer'] : [prop, 'probe', css, token]);
  for (const [prop, value] of Object.entries(el.libraryFixed)) out.push(consumerWins && prop in el.consumer ? [prop, 'literal', el.consumer[prop], 'consumer'] : [prop, 'literal', value, 'library']);
  for (const [prop, value] of Object.entries(el.consumer)) if (consumerWins && !out.some((o) => o[0] === prop)) out.push([prop, 'literal', value, 'consumer']);
  for (const [prop, value] of Object.entries(el.additive)) out.push([prop, 'literal', withConsumer ? value : 'normal', withConsumer ? 'additive' : 'library']);
  return out;
}
