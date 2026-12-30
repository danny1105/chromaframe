// E04-S11b-1: run inside the consumer app by `npm run test:consumer` (explicit file; deliberately not named *.test.mjs so repository test globs never pick it up).
import { dom } from './dom-setup.mjs'; // first: the DOM must exist before React Aria and ChromaFrame load
import assert from 'node:assert/strict';
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { after, afterEach, test } from 'node:test';
import { act, createElement as h, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, CinemaProvider, Dialog, DialogTrigger, Heading, Input, Select, SelectItem, Text, TextField, Tooltip, TooltipTrigger, meadowlight, pitlane, useCinema } from 'chromaframe';

const roots = [];
after(() => dom.window.close());
test('every module resolves from the installed consumer, not the repository', () => {
  const app = realpathSync(process.cwd());
  for (const spec of ['react', 'react-dom', 'chromaframe', 'jsdom', 'react-aria-components']) assert.ok(realpathSync(fileURLToPath(import.meta.resolve(spec))).startsWith(`${app}/node_modules/`), spec);
});
const layers = () => [...document.querySelectorAll('[data-cin-layer]')];
const tag = (el) => (el === null ? 'null' : `<${el.localName}${el.className ? `.${String(el.className).split(' ')[0]}` : ''}>${(el.textContent ?? '').slice(0, 20)}`);
// Reference identity: strictEqual on the references, with a short message first so a failure is readable.
const same = (actual, expected, message) => { if (actual !== expected) assert.fail(`${message}: got ${tag(actual)}, expected ${tag(expected)}`); assert.strictEqual(actual, expected, message); };
const mount = async (node) => {
  const host = document.body.appendChild(document.createElement('div')); const root = createRoot(host); const entry = { root, host, layersAtMount: [] };
  roots.push(entry); await act(async () => root.render(node));
  entry.layersAtMount = layers(); assert.ok(entry.layersAtMount.length > 0, 'the provider created its overlay layer');
  return { host, root, entry, update: (next) => act(async () => root.render(next)) };
};
// Unmounts one tracked root and asserts its layers are gone IMMEDIATELY: before the host is removed and before the root leaves the tracked list.
const unmount = async (entry) => {
  assert.ok(entry.layersAtMount.every((el) => el.isConnected), 'the layers must still be attached before unmount (the test never removes them by hand)');
  await act(async () => entry.root.unmount());
  assert.ok(entry.layersAtMount.every((el) => !el.isConnected), 'unmounting the provider removes its overlay layers');
  assert.equal(layers().length, 0, 'no overlay layer is left in the document');
  entry.host.remove(); roots.splice(roots.indexOf(entry), 1);
};
afterEach(async () => { for (const entry of [...roots]) await unmount(entry); assert.equal(roots.length, 0); document.body.replaceChildren(); });
const settle = (ms = 0) => act(async () => { await new Promise((r) => setTimeout(r, ms)); });
const click = (el) => act(async () => el.click());
const key = (el, k, type = 'keydown') => act(async () => el.dispatchEvent(new KeyboardEvent(type, { key: k, bubbles: true, cancelable: true })));
const type = (input, value) => act(async () => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, value); input.dispatchEvent(new Event('input', { bubbles: true })); });
const $ = (sel, root = document) => root.querySelector(sel);
const scope = (host) => $('.cin-scope', host);
const items = [h(SelectItem, { key: 'a', id: 'soft' }, 'Soft'), h(SelectItem, { key: 'b', id: 'hard' }, 'Hard')];
const page = (props = {}) => h(CinemaProvider, { theme: pitlane, ...props },
  h(Heading, { level: 1 }, 'Consumer'), h(Text, null, 'Body text'), h(Button, null, 'Press'),
  h(Input, { 'aria-label': 'Name', defaultValue: 'abc' }), h(TextField, { label: 'Project', name: 'project', defaultValue: 'xyz' }),
  h(Select, { label: 'Tyre', name: 'tyre', defaultValue: 'soft' }, items),
  h(TooltipTrigger, { delay: 0 }, h(Button, null, 'Hint'), h(Tooltip, null, 'Tip text')),
  h(DialogTrigger, null, h(Button, null, 'Open'), h(Dialog, { title: 'Dialog title' }, h(Input, { 'aria-label': 'Inside' }), h(Button, { slot: 'close' }, 'Close'))));

const flush = async () => { for (let i = 0; i < 4; i++) await settle(5); };
const open = async (name) => { await click([...document.querySelectorAll('button')].find((b) => b.textContent === name)); await flush(); };

test('every component family renders from the installed package with its class, role and name', async () => {
  const { host } = await mount(page());
  assert.equal($('h1.cin-heading', host).textContent, 'Consumer'); assert.ok($('p.cin-text, .cin-text', host));
  for (const sel of ['button.cin-button', 'input.cin-input', '.cin-text-field', '.cin-select', '.cin-select__trigger']) assert.ok($(sel, host), sel);
  assert.equal($('input[aria-label="Name"]', host).value, 'abc');
  assert.equal($('.cin-select__trigger', host).getAttribute('aria-haspopup'), 'listbox');
  assert.equal($('.cin-text-field input', host).labels[0].textContent.replace('*', '').trim(), 'Project');
  assert.equal(layers().length, 1);
});

test('theme and mode resolve to the attributes the CSS keys on (attributes only: not evidence of visual rendering)', async () => {
  const cases = [[pitlane, undefined, 'dark'], [pitlane, 'light', 'dark'], [pitlane, 'system', 'dark'], [meadowlight, undefined, 'light'], [meadowlight, 'dark', 'dark'], [meadowlight, 'system', 'system']];
  for (const [theme, mode, expected] of cases) {
    const { host, entry } = await mount(h(CinemaProvider, { theme, mode }, h(Button, null, 'x')));
    assert.deepEqual([scope(host).dataset.cinTheme, scope(host).dataset.cinMode], [theme.id, expected], `${theme.id} ${mode}`);
    assert.deepEqual([layers().at(-1).dataset.cinTheme, layers().at(-1).dataset.cinMode], [theme.id, expected], 'the overlay layer mirrors the scope');
    await unmount(entry);
  }
});

function Controlled({ theme, mode }) {
  const [value, setValue] = useState('start');
  return h(CinemaProvider, { theme, mode },
    h(TextField, { label: 'Controlled', name: 'c', value, onChange: setValue }), h(Input, { 'aria-label': 'Free', defaultValue: '' }),
    h(Select, { label: 'Tyre', name: 'tyre', defaultValue: 'hard' }, items));
}

test('switching theme and mode keeps DOM identity, controlled and uncontrolled values, and focus', async () => {
  const { host, update } = await mount(h(Controlled, { theme: pitlane }));
  const live = () => ({ scope: scope(host), controlled: $('.cin-text-field input', host), free: $('input[aria-label="Free"]', host), trigger: $('.cin-select__trigger', host), native: $('select', host) });
  const before = live();
  await type(before.controlled, 'typed controlled'); await type(before.free, 'typed free'); await act(async () => before.free.focus());
  for (const [theme, mode, expected] of [[meadowlight, 'light', 'light'], [meadowlight, 'dark', 'dark'], [pitlane, undefined, 'dark'], [meadowlight, 'system', 'system']]) {
    await update(h(Controlled, { theme, mode }));
    const now = live(); // queried from the live DOM after the change, then compared by reference
    for (const name of Object.keys(before)) same(now[name], before[name], `${name} is the same element after ${theme.id}/${mode}`);
    assert.strictEqual(now.scope.dataset.cinTheme, theme.id); assert.strictEqual(now.scope.dataset.cinMode, expected, `mode after ${theme.id}/${mode}`);
    assert.strictEqual(layers()[0].dataset.cinMode, expected);
    assert.strictEqual(now.controlled.value, 'typed controlled'); assert.strictEqual(now.free.value, 'typed free'); assert.strictEqual(now.native.value, 'hard');
    same(document.activeElement, now.free, 'focus stays on the active control');
  }
});

test('mode changes made through useCinema keep identity and focus', async () => {
  const Mode = () => { const { mode, setMode } = useCinema(); return h(Button, { onPress: () => setMode('dark') }, `mode ${mode}`); };
  const { host } = await mount(h(CinemaProvider, { theme: meadowlight }, h(Mode), h(Input, { 'aria-label': 'Free' })));
  const [button, input] = [$('button', host), $('input', host)]; await act(async () => input.focus());
  await click(button); await flush();
  assert.strictEqual(scope(host).dataset.cinMode, 'dark'); assert.strictEqual(layers()[0].dataset.cinMode, 'dark');
  same($('button', host), button, 'button'); same($('input', host), input, 'input'); same(document.activeElement, input, 'focus');
});

test('an open Dialog, Select list and Tooltip keep their elements, focus and state while the theme changes', async () => {
  const tokens = { 'color-surface-overlay': 'rgb(255, 0, 0)' };
  const { host, update } = await mount(page({ theme: meadowlight, mode: 'light' }));
  await open('Open');
  const dialog = $('[role=dialog]'); const inside = $('input[aria-label="Inside"]', dialog); await act(async () => inside.focus());
  assert.ok(layers()[0].contains(dialog), 'the dialog portals into the provider layer');
  await update(page({ theme: pitlane, tokens }));
  same($('[role=dialog]'), dialog, 'same dialog element'); same(document.activeElement, inside, 'focus stays in the dialog');
  assert.deepEqual([layers()[0].dataset.cinTheme, layers()[0].dataset.cinMode], ['pitlane', 'dark']);
  assert.equal(layers()[0].style.getPropertyValue('--cin-color-surface-overlay'), 'rgb(255, 0, 0)', 'token overrides reach the layer');
  await update(page({ theme: meadowlight, mode: 'dark' }));
  assert.equal(layers()[0].style.getPropertyValue('--cin-color-surface-overlay'), '', 'and are removed again');
  same($('[role=dialog]'), dialog, 'same dialog element'); assert.deepEqual([layers()[0].dataset.cinTheme, layers()[0].dataset.cinMode, scope(host).dataset.cinMode], ['meadowlight', 'dark', 'dark']);
  await key(document.activeElement, 'Escape'); await flush();
  assert.equal($('[role=dialog]'), null, 'it still closes');
  const trigger = $('.cin-select__trigger', host); await click(trigger); await flush();
  const list = $('[role=listbox]'); assert.ok(list && layers()[0].contains(list));
  await update(page({ theme: pitlane })); same($('[role=listbox]'), list, 'same list element');
  await key(document.activeElement, 'Escape'); await flush();
  const hint = [...document.querySelectorAll('button')].find((b) => b.textContent === 'Hint');
  await key(hint, 'Tab'); await act(async () => hint.focus()); await flush();
  const tip = $('[role=tooltip]'); assert.ok(tip && layers()[0].contains(tip));
  await update(page({ theme: meadowlight, mode: 'dark' })); same($('[role=tooltip]'), tip, 'same tooltip element');
});

test('nested providers stay isolated, in scope attributes, overlay layers and token overrides', async () => {
  const inner = h(CinemaProvider, { theme: pitlane, tokens: { 'color-surface-overlay': 'rgb(1, 2, 3)' } }, h(DialogTrigger, null, h(Button, null, 'Inner open'), h(Dialog, { title: 'Inner' }, 'inner body')));
  const tree = (theme, mode) => h(CinemaProvider, { theme, mode }, h(Button, null, 'Outer'), inner);
  const { host, update } = await mount(tree(meadowlight, 'light'));
  const [outer, nested] = [...host.querySelectorAll('.cin-scope')];
  assert.deepEqual([outer.dataset.cinTheme, outer.dataset.cinMode, nested.dataset.cinTheme, nested.dataset.cinMode], ['meadowlight', 'light', 'pitlane', 'dark']);
  assert.equal(layers().length, 2);
  await update(tree(meadowlight, 'dark'));
  assert.deepEqual([nested.dataset.cinTheme, nested.dataset.cinMode], ['pitlane', 'dark'], 'an outer mode change does not reach the inner scope');
  assert.deepEqual([layers()[0].dataset.cinTheme, layers()[0].dataset.cinMode, layers()[1].dataset.cinTheme], ['meadowlight', 'dark', 'pitlane']);
  assert.equal(layers()[0].style.getPropertyValue('--cin-color-surface-overlay'), '', 'inner token overrides do not leak to the outer layer');
  await open('Inner open');
  assert.ok(layers()[1].contains($('[role=dialog]')) && !layers()[0].contains($('[role=dialog]')), 'inner overlays use the inner layer');
  assert.equal(layers()[1].style.getPropertyValue('--cin-color-surface-overlay'), 'rgb(1, 2, 3)');
});

test('form submission: an invalid form does not submit; a form completed through the public components submits once with the right data', async () => {
  const sent = [];
  const { host } = await mount(h(CinemaProvider, { theme: meadowlight }, h('form', { onSubmit: (e) => { e.preventDefault(); sent.push(Object.fromEntries(new FormData(e.currentTarget))); } },
    h(TextField, { label: 'Name', name: 'name', isRequired: true }), h(Select, { label: 'Tyre', name: 'tyre', isRequired: true }, items), h('button', { type: 'submit' }, 'Go'))));
  const form = $('form', host); const go = $('button[type=submit]', host);
  await click(go); assert.strictEqual(sent.length, 0, 'an empty form does not submit'); assert.strictEqual(form.checkValidity(), false);
  await type($('input[name=name]', host), 'Ada'); assert.strictEqual($('input[name=name]', host).validity.valid, true);
  assert.strictEqual(form.checkValidity(), false, 'completing only the TextField leaves the form invalid');
  await click(go); assert.strictEqual(sent.length, 0, 'a partly completed form does not submit');
  await click($('.cin-select__trigger', host)); await flush();
  await click([...document.querySelectorAll('[role=option]')].find((o) => o.textContent === 'Hard')); await flush();
  assert.strictEqual($('.cin-select__value', host).textContent, 'Hard', 'the option was chosen through the Select'); assert.strictEqual(form.checkValidity(), true);
  await click(go); assert.deepEqual(sent, [{ name: 'Ada', tyre: 'hard' }], 'submitted exactly once with the expected data');
});

test('a Select inside a Dialog: Escape closes the list first and restores focus to the Select trigger, then closes the dialog and restores focus to its opener', async () => {
  const dialog = h(DialogTrigger, null, h(Button, null, 'Open dialog'), h(Dialog, { title: 'Pick' }, h(Select, { label: 'Tyre', name: 'tyre' }, items)));
  await mount(h(CinemaProvider, { theme: meadowlight }, dialog));
  const opener = [...document.querySelectorAll('button')].find((b) => b.textContent === 'Open dialog');
  await act(async () => opener.focus()); // a real press focuses the button first; focus restoration returns to the element focused when the dialog opened
  await click(opener); await flush(); assert.ok($('[role=dialog]'));
  const selectTrigger = $('[role=dialog] .cin-select__trigger'); await click(selectTrigger); await flush();
  const list = $('[role=listbox]'); assert.ok(list, 'the list opens'); assert.ok(layers()[0].contains(list));
  assert.ok(list.compareDocumentPosition($('[role=dialog]')) & Node.DOCUMENT_POSITION_PRECEDING, 'the list stacks after the dialog in the same layer');
  await key(document.activeElement, 'Escape'); await flush();
  assert.strictEqual($('[role=listbox]'), null, 'first Escape closes only the list'); assert.ok($('[role=dialog]'), 'the dialog stays open');
  same(document.activeElement, selectTrigger, 'the first Escape restores focus to the Select trigger');
  await key(document.activeElement, 'Escape'); await flush();
  assert.strictEqual($('[role=dialog]'), null, 'second Escape closes the dialog');
  same(document.activeElement, opener, 'the second Escape restores focus to the Dialog opener');
});
