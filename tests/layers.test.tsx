import { act, render } from '@testing-library/react';
import { StrictMode, useLayoutEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CinemaProvider, type ThemeManifest } from '../src/index.js';
import { LayerPortal } from '../src/runtime/LayerPortal.js';

const warm: ThemeManifest = { id: 'warm', modes: ['light', 'dark'], defaultMode: 'light' };
const cool: ThemeManifest = { id: 'cool', modes: ['dark'], defaultMode: 'dark' };

const layers = () => [...document.querySelectorAll<HTMLElement>('[data-cin-layer]')];
const scopeOf = (container: HTMLElement) => container.querySelector<HTMLElement>('[data-cin-theme]')!;
const Overlay = ({ id }: { id: string }) => <LayerPortal><div data-testid={id}>overlay {id}</div></LayerPortal>;
const follows = (a: Element, b: Element) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING); // b comes after a
const find = (id: string) => document.querySelector<HTMLElement>(`[data-testid="${id}"]`);

describe('overlay layers (jsdom: DOM structure only; layout and stacking are browser checks)', () => {
  it('a root provider owns one body-level layer that mirrors the scope, and removes it on unmount', () => {
    const { unmount, rerender } = render(<CinemaProvider theme={warm}>x</CinemaProvider>);
    expect(layers()).toHaveLength(1);
    const layer = layers()[0]!;
    expect([layer.parentElement, layer.className, layer.dataset.cinTheme, layer.dataset.cinMode]).toEqual([document.body, 'cin-layer', 'warm', 'light']);
    rerender(<CinemaProvider theme={cool} mode="dark">x</CinemaProvider>);
    expect([layers()[0], layer.dataset.cinTheme, layer.dataset.cinMode]).toEqual([layer, 'cool', 'dark']); // same element, updated
    unmount();
    expect(layers()).toHaveLength(0);
  });

  it('a nested provider attaches its layer to the body after its parent layer; each unmounts independently', () => {
    const ui = (inner: boolean) => <CinemaProvider theme={warm}>{inner && <CinemaProvider theme={cool}>x</CinemaProvider>}</CinemaProvider>;
    const watcher = new MutationObserver(() => {});
    watcher.observe(document.body, { childList: true, subtree: true });
    const { rerender, unmount } = render(ui(true));
    const attached = watcher.takeRecords().flatMap((r) => [...r.addedNodes]).filter((n) => n instanceof HTMLElement && n.hasAttribute('data-cin-layer'));
    watcher.disconnect();
    expect(attached).toHaveLength(2); // the nested layer waits for its parent's layer; it is never attached elsewhere first
    const [outer, inner] = layers();
    expect([layers(), inner!.parentElement, outer!.parentElement]).toEqual([[outer, inner], document.body, document.body]);
    expect([inner!.dataset.cinTheme, outer!.dataset.cinTheme]).toEqual(['cool', 'warm']);
    rerender(ui(false));
    expect(layers()).toEqual([outer]);
    unmount();
    expect(layers()).toHaveLength(0);
  });

  it('rule 3: nested scopes stack above their ancestors whichever overlay opened last (ADR 0005 amendment 1)', async () => {
    let open!: () => void;
    function Ancestor() {
      const [opened, setOpened] = useState(false);
      open = () => setOpened(true);
      return (
        <>
          {opened && <Overlay id="ancestor" />}
          <CinemaProvider theme={cool}>
            <Overlay id="nested" />
            <CinemaProvider theme={warm}><Overlay id="grandchild" /></CinemaProvider>
          </CinemaProvider>
        </>
      );
    }
    render(<CinemaProvider theme={warm}><Ancestor /></CinemaProvider>);
    await act(async () => open()); // the ancestor overlay opens after both nested providers mounted
    const order = ['ancestor', 'nested', 'grandchild'].map((id) => find(id)!);
    expect([follows(order[0]!, order[1]!), follows(order[1]!, order[2]!)]).toEqual([true, true]); // painted later, so above at equal z-index
    expect(layers().map((l) => l.dataset.cinTheme)).toEqual(['warm', 'cool', 'warm']);
  });

  it('providers mounted together get layers ordered by depth, then tree order', () => {
    render(
      <>
        <CinemaProvider theme={warm}><CinemaProvider theme={cool}>x</CinemaProvider></CinemaProvider>
        <CinemaProvider theme={warm} mode="dark">y</CinemaProvider>
      </>,
    );
    expect(layers().map((l) => `${l.dataset.cinTheme}/${l.dataset.cinMode}`)).toEqual(['warm/light', 'warm/dark', 'cool/dark']); // parent, sibling, then the nested layer
  });

  it('overlay content renders into the layer, not the scope, and follows theme changes', () => {
    const ui = (theme: ThemeManifest) => <CinemaProvider theme={theme}><Overlay id="o" /></CinemaProvider>;
    const { container, rerender } = render(ui(warm));
    expect([find('o')!.parentElement, scopeOf(container).contains(find('o'))]).toEqual([layers()[0], false]);
    expect(find('o')!.closest<HTMLElement>('[data-cin-theme]')!.dataset.cinTheme).toBe('warm');
    rerender(ui(cool));
    expect(find('o')!.closest<HTMLElement>('[data-cin-theme]')!.dataset.cinTheme).toBe('cool');
  });

  it('overlay content is not rendered on the server or before the layer exists', () => {
    const html = renderToString(<CinemaProvider theme={warm}><Overlay id="ssr" /></CinemaProvider>);
    expect([html.includes('overlay ssr'), html.includes('data-cin-layer')]).toEqual([false, false]);
  });

  it('LayerPortal throws outside a provider', () => {
    const consoleError = console.error;
    console.error = () => {};
    try {
      expect(() => render(<Overlay id="x" />)).toThrow('inside a CinemaProvider');
    } finally {
      console.error = consoleError;
    }
  });

  it('unmounting a provider with an open overlay removes the layer and the overlay', () => {
    const { unmount } = render(<CinemaProvider theme={warm}><Overlay id="open" /></CinemaProvider>);
    expect(find('open')).not.toBeNull();
    unmount();
    expect([layers().length, find('open'), document.body.textContent]).toEqual([0, null, '']);
  });

  it('StrictMode leaves exactly one layer, and none after unmount', () => {
    const { unmount } = render(<StrictMode><CinemaProvider theme={warm}><CinemaProvider theme={cool}><Overlay id="s" /></CinemaProvider></CinemaProvider></StrictMode>);
    expect(layers()).toHaveLength(2);
    expect(find('s')!.parentElement).toBe(layers()[1]);
    unmount();
    expect(layers()).toHaveLength(0);
  });

  it('two React roots own independent layers', async () => {
    const hosts = [document.createElement('div'), document.createElement('div')];
    const roots = hosts.map((host) => (document.body.append(host), createRoot(host)));
    await act(async () => {
      roots[0]!.render(<CinemaProvider theme={warm}>a</CinemaProvider>);
      roots[1]!.render(<CinemaProvider theme={cool}>b</CinemaProvider>);
    });
    expect(layers().map((l) => l.dataset.cinTheme)).toEqual(['warm', 'cool']);
    await act(async () => roots[0]!.unmount());
    expect(layers().map((l) => l.dataset.cinTheme)).toEqual(['cool']);
    await act(async () => roots[1]!.unmount());
    expect(layers()).toHaveLength(0);
    hosts.forEach((h) => h.remove());
  });
});

describe('token overrides', () => {
  const both = (el: HTMLElement, name: string) => [el.style.getPropertyValue(name)];
  it('apply to the scope and the layer, win over style, and are removed when dropped', () => {
    const ui = (tokens?: { 'color-surface-page'?: string; 'radius-control'?: string }) => (
      <CinemaProvider theme={warm} tokens={tokens} style={{ '--cin-color-surface-page': 'black', color: 'red' } as never}>x</CinemaProvider>
    );
    const { container, rerender } = render(ui({ 'color-surface-page': 'white', 'radius-control': undefined }));
    const scope = scopeOf(container);
    expect([both(scope, '--cin-color-surface-page'), both(layers()[0]!, '--cin-color-surface-page'), scope.style.color]).toEqual([['white'], ['white'], 'red']);
    expect([scope.style.getPropertyValue('--cin-radius-control'), layers()[0]!.style.getPropertyValue('--cin-radius-control')]).toEqual(['', '']); // undefined is not applied
    rerender(ui({ 'radius-control': '2px' }));
    expect([both(scope, '--cin-radius-control'), both(layers()[0]!, '--cin-radius-control'), layers()[0]!.style.getPropertyValue('--cin-color-surface-page')]).toEqual([['2px'], ['2px'], '']);
    expect(scope.style.getPropertyValue('--cin-color-surface-page')).toBe('black'); // back to the style value
    rerender(ui());
    expect([scope.style.getPropertyValue('--cin-radius-control'), layers()[0]!.style.cssText]).toEqual(['', '']);
  });

  it('are per scope: a nested scope and its layer do not receive the parent overrides', () => {
    render(<CinemaProvider theme={warm} tokens={{ 'radius-control': '9px' }}><CinemaProvider theme={cool}>x</CinemaProvider></CinemaProvider>);
    const [outer, inner] = layers();
    expect([outer!.style.getPropertyValue('--cin-radius-control'), inner!.style.getPropertyValue('--cin-radius-control')]).toEqual(['9px', '']);
  });
});

describe('layer initialisation before portal content mounts (P1-1)', () => {
  type Seen = { theme?: string; mode?: string; red?: string; layer: HTMLElement | null };
  // A portaled child's layout effect runs in the commit that first attaches it, before the provider's own layout effects.
  function Inner({ seen }: { seen: Seen[] }) {
    useLayoutEffect(() => {
      const found = layers();
      const layer = found[found.length - 1] ?? null; // the innermost provider's layer is the last one created
      seen.push({ theme: layer?.dataset.cinTheme, mode: layer?.dataset.cinMode, red: layer?.style.getPropertyValue('--cin-color-text-primary'), layer });
    }, []);
    return null;
  }
  const probe = (seen: Seen[]) => () => <LayerPortal><Inner seen={seen} /></LayerPortal>;

  it('a portaled child already sees the layer theme, mode and token overrides in its first layout effect', () => {
    const seen: Seen[] = [];
    const Probe = probe(seen);
    render(<CinemaProvider theme={warm} mode="dark" tokens={{ 'color-text-primary': 'red' }}><Probe /></CinemaProvider>);
    expect(seen).toHaveLength(1);
    expect([seen[0]!.theme, seen[0]!.mode, seen[0]!.red]).toEqual(['warm', 'dark', 'red']);
  });

  it('a nested provider’s portaled child sees its own layer fully initialised', () => {
    const seen: Seen[] = [];
    const Probe = probe(seen);
    render(<CinemaProvider theme={warm}><CinemaProvider theme={cool} tokens={{ 'color-text-primary': 'red' }}><Probe /></CinemaProvider></CinemaProvider>);
    expect(seen).toHaveLength(1);
    expect(seen[0]!.layer).toBe(layers()[1]); // the nested provider's layer
    expect([seen[0]!.theme, seen[0]!.mode, seen[0]!.red]).toEqual(['cool', 'dark', 'red']);
  });

  it('an overlay opened in the same render as a theme, mode and token change sees the new layer values, on the same layer', () => {
    const seen: Seen[] = [];
    const ui = (open: boolean, theme: ThemeManifest, mode: 'light' | 'dark', color: string) => (
      <CinemaProvider theme={theme} mode={mode} tokens={{ 'color-text-primary': color }}>
        {open && <LayerPortal><Inner seen={seen} /></LayerPortal>}
      </CinemaProvider>
    );
    const { rerender } = render(ui(false, warm, 'light', 'blue'));
    const first = layers()[0]!;
    rerender(ui(true, cool, 'dark', 'red')); // opens the overlay and changes theme, mode and override in one commit
    expect(seen).toHaveLength(1);
    expect([seen[0]!.layer, seen[0]!.theme, seen[0]!.mode, seen[0]!.red]).toEqual([first, 'cool', 'dark', 'red']);
    expect(layers()).toEqual([first]);
  });

  it('a theme change updates the same layer element and does not recreate it', () => {
    const seen: Seen[] = [];
    const Probe = probe(seen);
    const ui = (theme: ThemeManifest) => <CinemaProvider theme={theme}><Probe /></CinemaProvider>;
    const { rerender } = render(ui(warm));
    const first = layers()[0]!;
    rerender(ui(cool));
    expect([layers(), first.dataset.cinTheme]).toEqual([[first], 'cool']);
    expect(seen).toHaveLength(1); // the overlay content was not remounted either
  });
});
