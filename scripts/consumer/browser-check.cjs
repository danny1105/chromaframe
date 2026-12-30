// E04-S11b-2a, owner-run (Chromium via Playwright from NODE_PATH): CSS coexistence by COMPUTED styles on the consumer production build.
// Started by `npm run test:consumer -- --browser`, never directly. It loads pages by URL only and imports nothing from the consumer app.
// Output: `ok` / `FAIL <criterion>` (counted), `warn` (console warnings), `info` (measurements and legitimate differences). Exit 1 on any FAIL, 2 without tooling.
'use strict';
const { join } = require('node:path');
const { pathToFileURL } = require('node:url');
const base = process.argv[2];
let failed = 0; let browser = null;
const out = (kind, label, detail) => console.log(`${kind.padEnd(4)} ${label}${detail === undefined ? '' : ` ${JSON.stringify(detail)}`}`);
const check = (label, pass, detail) => { if (!pass) failed++; out(pass ? 'ok' : 'FAIL', label, pass ? undefined : detail); };
const finish = async (code) => { try { await Promise.race([browser?.close(), new Promise((r) => setTimeout(r, 5000))]); } catch { /* closing a dead browser */ } process.exit(code); };
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => finish(130));
const watchdog = setTimeout(() => { out('FAIL', 'checker timeout (200 s)'); finish(1); }, 200000); watchdog.unref();

// Runs in the page: current computed values, library probes, outside-element snapshots.
const inPage = ({ elements, outside, tokenNames = [] }) => {
  const probeHost = document.querySelector('#root .cin-scope'); const body = getComputedStyle(document.body);
  const probe = (css, expr) => { const el = document.createElement('div'); el.style.setProperty('border-style', 'solid'); el.style.setProperty(css, expr); probeHost.append(el); const v = getComputedStyle(el).getPropertyValue(css); el.remove(); return v; };
  const result = { elements: {}, outside: {}, body: { fontFamily: body.fontFamily, fontSize: body.fontSize }, tokens: {}, sheets: [...document.styleSheets].map((s) => (s.href || 'inline').split('/').pop()) };
  for (const [name, spec] of Object.entries(elements)) {
    const el = document.querySelector(spec.sel); if (!el) { result.elements[name] = null; continue; }
    const cs = getComputedStyle(el); result.elements[name] = { computed: Object.fromEntries(spec.props.map((p) => [p, cs[p]])), probes: Object.fromEntries(spec.probes.map(([p, css, expr]) => [p, probe(css, expr)])) };
  }
  for (const sel of outside) { const el = document.querySelector(sel); const cs = getComputedStyle(el); result.outside[sel] = Object.fromEntries([...cs].map((p) => [p, cs.getPropertyValue(p)])); }
  result.tokenValues = probeHost ? Object.fromEntries(tokenNames.map((n) => [n, getComputedStyle(probeHost).getPropertyValue(n)])) : {}; result.controlProbe = probeHost ? probe('padding-left', `var(${tokenNames.at(-1)})`) : ''; // the last name is the removed-token control
  for (const sel of ['html', 'body', '#outside h1', '#outside button']) result.tokens[sel] = getComputedStyle(document.querySelector(sel)).getPropertyValue('--cin-color-action-primary-bg');
  return result;
};

(async () => {
  const lib = await import(pathToFileURL(join(__dirname, 'coexistence.mjs')).href);
  let chromium; try { ({ chromium } = require('playwright')); } catch (e) { out('FAIL', 'tooling: the playwright package cannot be loaded from NODE_PATH', String(e.message).split('\n')[0]); process.exit(2); }
  try { browser = await chromium.launch(); } catch (e) { out('FAIL', 'tooling: Chromium cannot be launched', String(e.message).split('\n')[0]); process.exit(2); }
  out('info', `chromium ${browser.version()}`);
  const results = {};
  const NAMES = [...new Set(Object.values(lib.ELEMENTS).flatMap((e) => Object.values(e.library).flatMap(([, expr]) => lib.tokenNames(expr)))), lib.CONTROL_TOKEN];
  for (const page of lib.PAGES) {
    const context = await browser.newContext({ viewport: { width: 1000, height: 800 }, deviceScaleFactor: 1 }); const tab = await context.newPage();
    const errors = []; const warnings = [];
    tab.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`)); tab.on('requestfailed', (r) => errors.push(`request failed: ${r.url()}`));
    tab.on('response', (r) => { if (r.status() >= 400) errors.push(`HTTP ${r.status()}: ${r.url()}`); });
    tab.on('console', (m) => { if (m.type() === 'error') errors.push(`console.error: ${m.text()}`); else if (m.type() === 'warning') warnings.push(m.text()); });
    await tab.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
    await tab.goto(`${base}${page.name}/${page.name}.html`, { waitUntil: 'load' });
    if (lib.hasLibrary(page)) await tab.waitForSelector('#root .cin-button', { timeout: 10000 }).catch(() => errors.push('the provider tree did not render'));
    const specs = { elements: Object.fromEntries(Object.entries(lib.ELEMENTS).map(([n, e]) => { const ex = lib.expectations(e, page.winner ?? 'library', lib.hasConsumer(page)); return [n, { sel: e.sel, props: ex.map((x) => x[0]), probes: ex.filter((x) => x[1] === 'probe').map((x) => [x[0], x[2], x[3]]) }]; })), outside: lib.OUTSIDE, tokenNames: NAMES };
    results[page.name] = await tab.evaluate(inPage, lib.hasLibrary(page) ? specs : { elements: {}, outside: lib.OUTSIDE }).catch((e) => ({ failed: e.message }));
    check(`${page.name}: no page errors or failed requests`, errors.length === 0, errors);
    for (const w of warnings) out('warn', `${page.name}: console warning`, w);
    await context.close();
  }
  for (const page of lib.PAGES.filter((p) => lib.hasLibrary(p))) {
    const r = results[page.name]; if (!r || r.failed) { check(`${page.name}: measured`, false, r?.failed); continue; }
    out('info', `${page.name}: stylesheets in document order`, r.sheets);
    for (const [name, el] of Object.entries(lib.ELEMENTS)) {
      const got = r.elements[name]; if (!got) { check(`${page.name}: ${name} rendered`, false); continue; }
      let held = 0; const hold = (pass, label, detail) => { if (pass) held++; else check(label, false, detail); }; // failures are named one by one, passes are counted
      for (const [prop, kind, a, b] of lib.expectations(el, page.winner, lib.hasConsumer(page))) {
        const expected = kind === 'probe' ? got.probes[prop] : String(a).startsWith('=body.') ? r.body[a.slice(6)] : a;
        hold(got.computed[prop] === expected, `${page.name}: ${name}.${prop} is the ${kind === 'probe' ? 'library' : b} value (${expected})`, { got: got.computed[prop], expected });
        // A discriminating expectation needs a consumer value to differ from: only pages that carry consumer CSS can tell the two apart.
        if (kind === 'probe' && lib.hasConsumer(page) && el.consumer[prop] !== undefined) { const own = String(el.consumer[prop]).startsWith('=body.') ? r.body[el.consumer[prop].slice(6)] : el.consumer[prop]; hold(own !== expected, `${page.name}: ${name}.${prop} expectation discriminates library from consumer`, { library: expected, consumer: own }); }
        if (kind === 'probe') hold(lib.missingTokens(lib.tokenNames(b), r.tokenValues).length === 0, `${page.name}: ${name}.${prop} the referenced token ${b} exists and is non-empty in the provider scope`, { missing: lib.missingTokens(lib.tokenNames(b), r.tokenValues) });
      }
      out('ok', `${page.name}: ${name}: ${held} criteria hold (computed values, discrimination, token resolution)`);
    }
    // Outside the provider: identical consumer CSS, no ChromaFrame CSS (separate page, consumer styles kept).
    const baseline = results[page.baseline]; if (!baseline || baseline.failed) { check(`${page.name}: baseline ${page.baseline} measured`, false, baseline?.failed); continue; }
    let unexpected = 0; const scale = new Set();
    for (const sel of lib.OUTSIDE) {
      const [a, b] = [r.outside[sel], baseline.outside[sel]]; const names = new Set([...Object.keys(a), ...Object.keys(b)]);
      for (const prop of names) {
        if (a[prop] === b[prop]) continue;
        if (prop.startsWith('--') && lib.SCALE_TOKEN.test(prop)) { scale.add(prop); continue; } // documented global :root scale tokens, judged below
        if (lib.LAYOUT_PROPS.has(prop) && (sel === 'html' || sel === 'body')) out('info', `${page.name}: ${sel} ${prop} differs only because the page holds the provider tree (layout-dependent)`, { with: a[prop], baseline: b[prop] });
        else { unexpected++; out('FAIL', `${page.name}: ${sel} ${prop} differs from the consumer-only baseline ${page.baseline}`, { with: a[prop], baseline: b[prop] }); }
      }
    }
    if (scale.size) out('info', `${page.name}: ${scale.size} global scale tokens (space, text, size, weight, z, border width) are declared on :root and inherited everywhere; by design (ADR 0006 section 4), no standard property outside the provider changes because of them`);
    failed += unexpected; if (unexpected === 0) out('ok', `${page.name}: ${lib.OUTSIDE.length} outside-provider elements match ${page.baseline} (${Object.keys(r.outside.body).length} computed properties each)`);
    check(`${page.name}: no ChromaFrame theme token (colour, radius, font, shadow) is defined outside a provider`, Object.values(r.tokens).every((v) => v === ''), r.tokens);
  }
  const control = results['lib-only']; // a probe cannot see a missing token (it computes an inherited or initial value); the explicit check must
  check('negative control: a removed token is reported missing although a probe that uses it still computes a value', !!control && !control.failed && lib.missingTokens([lib.CONTROL_TOKEN], control.tokenValues).length === 1 && control.controlProbe !== '', control && { controlProbe: control.controlProbe });
  await require('./scenarios.cjs')({ browser, base, inter: await import(pathToFileURL(join(__dirname, 'interactions.mjs')).href), check, out }); // S11b-2b: themes and interactions
  out('info', 'late-reset-layer demonstrates the hazard: a reset layer declared after ChromaFrame outranks it');
  out(failed ? 'FAIL' : 'ok', failed ? `${failed} criteria failed` : 'all coexistence criteria passed (Chromium only; Firefox, WebKit, forced colours and screen readers are not covered)');
  await finish(failed ? 1 : 0);
})().catch(async (e) => { out('FAIL', 'checker crashed', e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : String(e)); await finish(1); });
