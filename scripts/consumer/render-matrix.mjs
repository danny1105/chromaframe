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
const mount = async (node) => { const host = document.body.appendChild(document.createElement('div')); const root = createRoot(host); roots.push({ root, host }); await act(async () => root.render(node)); return { host, root, update: (next) => act(async () => root.render(next)) }; };
afterEach(async () => {
  for (const { root, host } of roots.splice(0)) { await act(async () => root.unmount()); host.remove(); }
  assert.equal(document.querySelectorAll('[data-cin-layer]').length, 0, 'every overlay layer is removed with its provider');
  document.body.replaceChildren();
});
const settle = (ms = 0) => act(async () => { await new Promise((r) => setTimeout(r, ms)); });
const click = (el) => act(async () => el.click());
const key = (el, k, type = 'keydown') => act(async () => el.dispatchEvent(new KeyboardEvent(type, { key: k, bubbles: true, cancelable: true })));
const type = (input, value) => act(async () => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, value); input.dispatchEvent(new Event('input', { bubbles: true })); });
const $ = (sel, root = document) => root.querySelector(sel);
const scope = (host) => $('.cin-scope', host);
const layers = () => [...document.querySelectorAll('[data-cin-layer]')];
const items = [h(SelectItem, { key: 'a', id: 'soft' }, 'Soft'), h(SelectItem, { key: 'b', id: 'hard' }, 'Hard')];
const page = (props = {}) => h(CinemaProvider, { theme: pitlane, ...props },
  h(Heading, { level: 1 }, 'Consumer'), h(Text, null, 'Body text'), h(Button, null, 'Press'),
  h(Input, { 'aria-label': 'Name', defaultValue: 'abc' }), h(TextField, { label: 'Project', name: 'project', defaultValue: 'xyz' }),
  h(Select, { label: 'Tyre', name: 'tyre', defaultSelectedKey: 'soft' }, items),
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
    const { host, root } = await mount(h(CinemaProvider, { theme, mode }, h(Button, null, 'x')));
    assert.deepEqual([scope(host).dataset.cinTheme, scope(host).dataset.cinMode], [theme.id, expected], `${theme.id} ${mode}`);
    assert.deepEqual([layers().at(-1).dataset.cinTheme, layers().at(-1).dataset.cinMode], [theme.id, expected], 'the overlay layer mirrors the scope');
    await act(async () => root.unmount()); roots.length = 0; document.body.replaceChildren();
  }
});

function Controlled({ theme, mode }) {
  const [value, setValue] = useState('start');
  return h(CinemaProvider, { theme, mode },
    h(TextField, { label: 'Controlled', name: 'c', value, onChange: setValue }), h(Input, { 'aria-label': 'Free', defaultValue: '' }),
    h(Select, { label: 'Tyre', name: 'tyre', defaultSelectedKey: 'hard' }, items));
}

test('switching theme and mode keeps DOM identity, controlled and uncontrolled values, and focus', async () => {
  const { host, update } = await mount(h(Controlled, { theme: pitlane }));
  const [controlled, free] = [$('.cin-text-field input', host), $('input[aria-label="Free"]', host)]; const trigger = $('.cin-select__trigger', host); const native = $('select', host);
  await type(controlled, 'typed controlled'); await type(free, 'typed free'); await act(async () => free.focus());
  const before = [scope(host), controlled, free, trigger, native];
  for (const [theme, mode] of [[meadowlight, 'light'], [meadowlight, 'dark'], [pitlane, undefined], [meadowlight, 'system']]) {
    await update(h(Controlled, { theme, mode }));
    assert.deepEqual([scope(host), $('.cin-text-field input', host), $('input[aria-label="Free"]', host), $('.cin-select__trigger', host), $('select', host)], before, `same elements after ${theme.id}/${mode}`);
    assert.equal(scope(host).dataset.cinTheme, theme.id);
    assert.equal(controlled.value, 'typed controlled'); assert.equal(free.value, 'typed free'); assert.equal(native.value, 'hard');
    assert.equal(document.activeElement, free, 'focus stays on the active control');
  }
});

test('mode changes made through useCinema keep identity and focus', async () => {
  const Mode = () => { const { mode, setMode } = useCinema(); return h(Button, { onPress: () => setMode('dark') }, `mode ${mode}`); };
  const { host } = await mount(h(CinemaProvider, { theme: meadowlight }, h(Mode), h(Input, { 'aria-label': 'Free' })));
  const [button, input] = [$('button', host), $('input', host)]; await act(async () => input.focus());
  await click(button); await flush();
  assert.equal(scope(host).dataset.cinMode, 'dark'); assert.equal(layers()[0].dataset.cinMode, 'dark');
  assert.deepEqual([$('button', host), $('input', host), document.activeElement], [button, input, input]);
});

test('an open Dialog, Select list and Tooltip keep their elements, focus and state while the theme changes', async () => {
  const tokens = { 'color-surface-overlay': 'rgb(255, 0, 0)' };
  const { host, update } = await mount(page({ theme: meadowlight, mode: 'light' }));
  await open('Open');
  const dialog = $('[role=dialog]'); const inside = $('input[aria-label="Inside"]', dialog); await act(async () => inside.focus());
  assert.ok(layers()[0].contains(dialog), 'the dialog portals into the provider layer');
  await update(page({ theme: pitlane, tokens }));
  assert.equal($('[role=dialog]'), dialog, 'same dialog element'); assert.equal(document.activeElement, inside, 'focus stays in the dialog');
  assert.deepEqual([layers()[0].dataset.cinTheme, layers()[0].dataset.cinMode], ['pitlane', 'dark']);
  assert.equal(layers()[0].style.getPropertyValue('--cin-color-surface-overlay'), 'rgb(255, 0, 0)', 'token overrides reach the layer');
  await update(page({ theme: meadowlight, mode: 'dark' }));
  assert.equal(layers()[0].style.getPropertyValue('--cin-color-surface-overlay'), '', 'and are removed again');
  assert.equal($('[role=dialog]'), dialog); assert.deepEqual([layers()[0].dataset.cinTheme, layers()[0].dataset.cinMode], ['meadowlight', 'dark']);
  await key(document.activeElement, 'Escape'); await flush();
  assert.equal($('[role=dialog]'), null, 'it still closes');
  const trigger = $('.cin-select__trigger', host); await click(trigger); await flush();
  const list = $('[role=listbox]'); assert.ok(list && layers()[0].contains(list));
  await update(page({ theme: pitlane })); assert.equal($('[role=listbox]'), list, 'same list element');
  await key(document.activeElement, 'Escape'); await flush();
  const hint = [...document.querySelectorAll('button')].find((b) => b.textContent === 'Hint');
  await key(hint, 'Tab'); await act(async () => hint.focus()); await flush();
  const tip = $('[role=tooltip]'); assert.ok(tip && layers()[0].contains(tip));
  await update(page({ theme: meadowlight, mode: 'dark' })); assert.equal($('[role=tooltip]'), tip, 'same tooltip element');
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

test('form submission and validation work through the installed components', async () => {
  const { host } = await mount(h(CinemaProvider, { theme: meadowlight }, h('form', null,
    h(TextField, { label: 'Name', name: 'name', isRequired: true }), h(Select, { label: 'Tyre', name: 'tyre', isRequired: true }, items), h('button', { type: 'submit' }, 'Go'))));
  const form = $('form', host); const name = $('input[name=name]', host);
  assert.equal(form.checkValidity(), false); assert.equal(name.validity.valueMissing, true);
  await type(name, 'Ada'); assert.equal(name.validity.valid, true);
  assert.equal(form.checkValidity(), false, 'the required Select still blocks');
  await act(async () => { const s = $('select', host); s.value = 'hard'; s.dispatchEvent(new Event('change', { bubbles: true })); });
  const data = new FormData(form); assert.equal(data.get('name'), 'Ada'); assert.equal(data.get('tyre'), 'hard');
});

test('a Select inside a Dialog: Escape closes the list first, then the dialog, and focus returns to the trigger', async () => {
  const dialog = h(DialogTrigger, null, h(Button, null, 'Open dialog'), h(Dialog, { title: 'Pick' }, h(Select, { label: 'Tyre', name: 'tyre' }, items)));
  await mount(h(CinemaProvider, { theme: meadowlight }, dialog));
  await open('Open dialog'); assert.ok($('[role=dialog]'));
  await click($('[role=dialog] .cin-select__trigger')); await flush();
  const list = $('[role=listbox]'); assert.ok(list, 'the list opens'); assert.ok(layers()[0].contains(list));
  assert.ok(list.compareDocumentPosition($('[role=dialog]')) & Node.DOCUMENT_POSITION_PRECEDING, 'the list stacks after the dialog in the same layer');
  await key(document.activeElement, 'Escape'); await flush();
  assert.equal($('[role=listbox]'), null, 'first Escape closes only the list'); assert.ok($('[role=dialog]'), 'the dialog stays open');
  await key(document.activeElement, 'Escape'); await flush();
  assert.equal($('[role=dialog]'), null, 'second Escape closes the dialog');
  assert.equal(document.activeElement.textContent, 'Open dialog', 'focus returns to the trigger');
});
