import { render } from '@testing-library/react';
import { useLayoutEffect, useState } from 'react';
import { renderToString } from 'react-dom/server';
import { Button, Dialog, DialogTrigger, Modal, Popover } from 'react-aria-components';
import { describe, expect, it } from 'vitest';
import { CinemaProvider, type ThemeManifest } from '../src/index.js';

const warm: ThemeManifest = { id: 'warm', modes: ['light', 'dark'], defaultMode: 'light' };
const cool: ThemeManifest = { id: 'cool', modes: ['dark'], defaultMode: 'dark' };
const layers = () => [...document.querySelectorAll<HTMLElement>('[data-cin-layer]')];

type Seen = { layer: Element | null; connected: boolean; theme?: string; mode?: string; color?: string; inBody: boolean };
// Records where the element is, and what its layer says, in the first layout effect after it mounts.
function Probe({ id, seen }: { id: string; seen: Record<string, Seen[]> }) {
  const [mounts] = useState(() => ({ n: 0 }));
  useLayoutEffect(() => {
    mounts.n += 1;
    const el = document.querySelector<HTMLElement>(`[data-testid="${id}"]`)!;
    const layer = el.closest<HTMLElement>('[data-cin-layer]');
    (seen[id] ??= []).push({ layer, connected: el.isConnected, theme: layer?.dataset.cinTheme, mode: layer?.dataset.cinMode, color: layer?.style.getPropertyValue('--cin-color-text-primary'), inBody: el.parentElement === document.body });
  }, [mounts]);
  return <span data-testid={id}>{id}</span>;
}

describe.each([
  ['Modal', (id: string, seen: Record<string, Seen[]>) => <Modal><Dialog aria-label={id}><Probe id={id} seen={seen} /></Dialog></Modal>],
  ['Popover', (id: string, seen: Record<string, Seen[]>) => <Popover><Dialog aria-label={id}><Probe id={id} seen={seen} /></Dialog></Popover>],
] as const)('initially open React Aria %s', (_name, overlay) => {
  it('mounts once, inside its own configured layer, in the root and a nested provider', () => {
    const seen: Record<string, Seen[]> = {};
    render(
      <CinemaProvider theme={warm} mode="dark" tokens={{ 'color-text-primary': 'red' }}>
        <DialogTrigger isOpen><Button>a</Button>{overlay('outer', seen)}</DialogTrigger>
        <CinemaProvider theme={cool} tokens={{ 'color-text-primary': 'blue' }}>
          <DialogTrigger isOpen><Button>b</Button>{overlay('inner', seen)}</DialogTrigger>
        </CinemaProvider>
      </CinemaProvider>,
    );
    const [outer, inner] = layers();
    expect(Object.fromEntries(Object.entries(seen).map(([k, v]) => [k, v.length]))).toEqual({ outer: 1, inner: 1 }); // never remounted
    expect(seen.outer![0]).toMatchObject({ layer: outer, connected: true, theme: 'warm', mode: 'dark', color: 'red', inBody: false });
    expect(seen.inner![0]).toMatchObject({ layer: inner, connected: true, theme: 'cool', mode: 'dark', color: 'blue', inBody: false });
  });

  it('server HTML has the ordinary children and no overlay content', () => {
    const html = renderToString(
      <CinemaProvider theme={warm}>
        <p>ordinary child</p>
        <DialogTrigger isOpen><Button>a</Button>{overlay('ssr', {})}</DialogTrigger>
      </CinemaProvider>,
    );
    expect(html).toContain('ordinary child');
    expect(html).not.toContain('data-testid="ssr"');
  });
});

it('ordinary provider children are not remounted when the layer appears', () => {
  const mounts: string[] = [];
  function Child() {
    useLayoutEffect(() => { mounts.push('child'); }, []);
    return <p>child</p>;
  }
  const { rerender } = render(<CinemaProvider theme={warm}><Child /></CinemaProvider>);
  rerender(<CinemaProvider theme={cool}><Child /></CinemaProvider>);
  expect(mounts).toEqual(['child']);
});
