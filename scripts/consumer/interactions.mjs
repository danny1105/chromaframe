// E04-S11b-2b: the themes-and-interactions fixture (one more built page of the same consumer) and the pure helpers its Chromium scenarios use
// (scripts/consumer/scenarios.cjs). No browser here, so the helpers are unit-tested.
import { LIB_CSS, pageFiles } from './coexistence.mjs';

export const INTERACTION_PAGE = { name: 'interactions', css: [...LIB_CSS], winner: 'library', order: ['cin.tokens', 'cin.components'], baseline: null, app: 'interactions-app.js' };

// `window.__set(theme, mode)` changes the provider props programmatically: an external controller would move focus or sit behind a modal's inertness.
// #clip is the clipping ancestor: overflow hidden and a transform, with a trigger for each overlay near its edges so that part of the overlay lies outside it.
const APP = `import { createElement as h, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, CinemaProvider, Dialog, DialogTrigger, Heading, Input, Select, SelectItem, Text, TextField, Tooltip, TooltipTrigger, meadowlight, pitlane } from 'chromaframe';
const items = [h(SelectItem, { key: 'a', id: 'soft' }, 'Soft'), h(SelectItem, { key: 'b', id: 'hard' }, 'Hard')];
const clip = { position: 'relative', width: 260, height: 90, margin: '180px 20px 20px', overflow: 'hidden', transform: 'translateZ(0)', display: 'flex', gap: 8, alignItems: 'flex-start', padding: 4 };
window.__sent = [];
function App() {
  const [view, setView] = useState({ theme: meadowlight, mode: 'light' }); const [name, setName] = useState('start');
  // The mode prop stays defined: switching it to undefined makes the provider warn about moving from controlled to uncontrolled mode (a documented library behaviour).
  window.__set = (theme, mode) => setView({ theme: { meadowlight, pitlane }[theme], mode });
  return h(CinemaProvider, view,
    h(Heading, { level: 1, size: 'xl' }, 'Heading'), h(Text, { elementType: 'p' }, 'Body text'),
    h('form', { onSubmit: (e) => { e.preventDefault(); window.__sent.push(Object.fromEntries(new FormData(e.currentTarget))); } },
      h(TextField, { label: 'Name', name: 'name', isRequired: true, value: name, onChange: setName }), h(Input, { 'aria-label': 'Free', defaultValue: '' }),
      h(Select, { label: 'Tyre', name: 'tyre', isRequired: true }, items), h(Button, { type: 'submit' }, 'Go')),
    h(DialogTrigger, null, h(Button, null, 'Open dialog'), h(Dialog, { title: 'Dialog title' }, h(Select, { label: 'Compound', name: 'c' }, items), h(Button, { slot: 'close' }, 'Close'))),
    h(CinemaProvider, { theme: pitlane }, h(Button, null, 'Nested')),
    h('div', { id: 'clip', style: clip }, h(DialogTrigger, null, h(Button, null, 'Clip dialog'), h(Dialog, { title: 'Clipped dialog' }, 'Body')),
      h(Select, { label: 'Clip tyre' }, items), h(TooltipTrigger, { delay: 0 }, h(Button, null, 'Hint'), h(Tooltip, null, 'Tip text'))));
}
createRoot(document.getElementById('root')).render(h(App));
`;
export const interactionFiles = () => ({ [INTERACTION_PAGE.app]: APP, ...pageFiles(INTERACTION_PAGE) });

// The expected colour of a semantic token from the approved palette data (primitives and semantic mapping): independent of the built CSS and of the components.
export const expectedColour = (theme, mode, token) => { const { l, c, h } = theme.primitives[theme.semantic[mode][token].ref]; return `oklch(${l} ${c} ${h})`; };
export const near = (a, b, tolerance = 2) => !!a && !!b && a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) <= tolerance);

// The largest part of an overlay rectangle that lies outside the clipping ancestor, and safe sample points in it: 5px inside the overlay's own left and right
// edges (clear of text, rounded corners and shadow) at 35% and 65% of the exposed height. Rectangles are { x, y, right, bottom }.
export function exposed(overlay, clip) {
  const slabs = [{ ...overlay, bottom: Math.min(overlay.bottom, clip.y) }, { ...overlay, y: Math.max(overlay.y, clip.bottom) },
    { ...overlay, right: Math.min(overlay.right, clip.x) }, { ...overlay, x: Math.max(overlay.x, clip.right) }];
  const size = (s) => [s.right - s.x, s.bottom - s.y]; const area = (s) => Math.max(0, size(s)[0]) * Math.max(0, size(s)[1]);
  const slab = slabs.sort((a, b) => area(b) - area(a))[0]; const [w, hgt] = size(slab);
  if (w < 12 || hgt < 12) return null;
  const points = [overlay.x + 5, overlay.right - 5].filter((x) => x >= slab.x && x <= slab.right).flatMap((x) => [0.35, 0.65].map((f) => ({ x: Math.round(x), y: Math.round(slab.y + hgt * f) })));
  return { slab, points };
}
