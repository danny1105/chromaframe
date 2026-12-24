import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode } from 'react';
import { hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CinemaProvider, useCinema, type Mode, type ThemeManifest } from '../src/index.js';

const both: ThemeManifest = { id: 'both', modes: ['light', 'dark'], defaultMode: 'light' };
const darkOnly: ThemeManifest = { id: 'dark-only', modes: ['dark'], defaultMode: 'dark' };
const lightOnly: ThemeManifest = { id: 'light-only', modes: ['light'], defaultMode: 'light' };

function Probe({ id = 'probe' }: { id?: string }) {
  const { theme, mode, setMode } = useCinema();
  return (
    <div data-testid={id}>
      <output>{`${theme.id}:${mode}`}</output>
      {(['light', 'dark', 'system'] as const).map((m) => (
        <button key={m} type="button" onClick={() => setMode(m)}>{`set ${m}`}</button>
      ))}
      <button type="button" onClick={() => setMode('nope' as Mode)}>set invalid</button>
    </div>
  );
}

const scope = (container: HTMLElement) => container.querySelector<HTMLElement>('[data-cin-theme]')!;
const click = (name: string) => userEvent.click(screen.getByRole('button', { name }));
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe('CinemaProvider', () => {
  it('renders one scope with the theme id, the resolved mode, the scope class, className and style', () => {
    const { container } = render(<CinemaProvider theme={both} className="app" style={{ padding: 4 }}><Probe /></CinemaProvider>);
    const el = scope(container);
    expect([el.dataset.cinTheme, el.dataset.cinMode, el.className, el.style.padding]).toEqual(['both', 'light', 'cin-scope app', '4px']);
    expect(screen.getByRole('status').textContent).toBe('both:light');
  });

  it('uncontrolled: setMode changes the mode and calls onModeChange once with the requested value', async () => {
    const onModeChange = vi.fn();
    const { container } = render(<CinemaProvider theme={both} onModeChange={onModeChange}><Probe /></CinemaProvider>);
    await click('set dark');
    expect(scope(container).dataset.cinMode).toBe('dark');
    expect(onModeChange.mock.calls).toEqual([['dark']]);
  });

  it('controlled: setMode only calls onModeChange; the mode prop decides', async () => {
    const onModeChange = vi.fn();
    const ui = (mode: Mode) => <CinemaProvider theme={both} mode={mode} onModeChange={onModeChange}><Probe /></CinemaProvider>;
    const { container, rerender } = render(ui('light'));
    await click('set dark');
    expect(scope(container).dataset.cinMode).toBe('light');
    expect(onModeChange.mock.calls).toEqual([['dark']]);
    rerender(ui('dark'));
    expect(scope(container).dataset.cinMode).toBe('dark');
    rerender(<CinemaProvider theme={both} onModeChange={onModeChange}><Probe /></CinemaProvider>);
    expect(scope(container).dataset.cinMode).toBe('light'); // the selection was not stored while controlled
  });

  it('preferredMode is reactive, and a user selection outranks later preferredMode changes', async () => {
    const ui = (preferredMode: Mode) => <CinemaProvider theme={both} preferredMode={preferredMode}><Probe /></CinemaProvider>;
    const { container, rerender } = render(ui('dark'));
    expect(scope(container).dataset.cinMode).toBe('dark');
    rerender(ui('light'));
    expect(scope(container).dataset.cinMode).toBe('light');
    await click('set dark');
    rerender(ui('light'));
    expect(scope(container).dataset.cinMode).toBe('dark');
  });

  it('a theme change re-resolves, keeps the selection, and never calls onModeChange', async () => {
    const onModeChange = vi.fn();
    const ui = (theme: ThemeManifest) => <CinemaProvider theme={theme} onModeChange={onModeChange}><Probe /></CinemaProvider>;
    const { container, rerender } = render(ui(both));
    await click('set dark');
    onModeChange.mockClear();
    const seen: string[] = [];
    for (const theme of [lightOnly, darkOnly, both]) {
      rerender(ui(theme));
      seen.push(`${scope(container).dataset.cinTheme}:${scope(container).dataset.cinMode}`);
      expect(screen.getByRole('status').textContent).toBe(seen.at(-1)); // useCinema reports the effective mode
    }
    expect(seen).toEqual(['light-only:light', 'dark-only:dark', 'both:dark']);
    expect(onModeChange).not.toHaveBeenCalled();
  });

  it('system stays system on a two-mode theme and becomes the theme mode on a one-mode theme', async () => {
    const { container, rerender } = render(<CinemaProvider theme={both}><Probe /></CinemaProvider>);
    await click('set system');
    expect([scope(container).dataset.cinMode, screen.getByRole('status').textContent]).toEqual(['system', 'both:system']);
    rerender(<CinemaProvider theme={darkOnly}><Probe /></CinemaProvider>);
    expect(scope(container).dataset.cinMode).toBe('dark');
  });

  it('an invalid setMode value is ignored with a warning and does not call onModeChange', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const onModeChange = vi.fn();
    const { container } = render(<CinemaProvider theme={both} onModeChange={onModeChange}><Probe /></CinemaProvider>);
    await click('set invalid');
    expect(scope(container).dataset.cinMode).toBe('light');
    expect(onModeChange).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('warns once when an explicit mode is unsupported by the theme, then falls back', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const theme: ThemeManifest = { id: 'warn-theme', modes: ['dark'], defaultMode: 'dark' };
    const ui = (mode: Mode) => <CinemaProvider theme={theme} mode={mode}><Probe /></CinemaProvider>;
    const { container, rerender } = render(ui('light'));
    rerender(ui('dark'));
    rerender(ui('light'));
    expect(scope(container).dataset.cinMode).toBe('dark');
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it.each<[string, unknown, string]>([
    ['an invalid id', { id: 'Bad Id', modes: ['light'], defaultMode: 'light' }, 'id must match'],
    ['an empty id', { id: '', modes: ['light'], defaultMode: 'light' }, 'id must match'],
    ['empty modes', { id: 'x', modes: [], defaultMode: 'light' }, 'non-empty array'],
    ['modes that are not an array', { id: 'x', modes: 'light', defaultMode: 'light' }, 'non-empty array'],
    ['duplicate modes', { id: 'x', modes: ['dark', 'dark'], defaultMode: 'dark' }, 'duplicates'],
    ['an unsupported mode declaration', { id: 'x', modes: ['light', 'system'], defaultMode: 'light' }, 'only "light" and "dark"'],
    ['a defaultMode outside modes', { id: 'x', modes: ['light'], defaultMode: 'dark' }, 'defaultMode must be one of modes'],
    ['a missing manifest', null, 'must be an object'],
  ])('rejects a manifest with %s', (_name, manifest, message) => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<CinemaProvider theme={manifest as ThemeManifest}>x</CinemaProvider>)).toThrow(message);
  });

  it('reports every manifest problem together', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<CinemaProvider theme={{ id: '', modes: [], defaultMode: 'x' } as unknown as ThemeManifest}>x</CinemaProvider>)).toThrow(/id must match.*non-empty.*defaultMode/);
  });

  const circular: Record<string, unknown> = {};
  circular.self = circular;
  const malformed: [string, unknown][] = [['a BigInt', 10n], ['a circular object', circular], ['a null-prototype object', Object.create(null)], ['a symbol', Symbol('x')]];

  it.each(malformed)('a malformed mode value (%s) falls back and warns without throwing, in development and production', async (_name, bad) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { container, unmount } = render(<CinemaProvider theme={both} mode={bad as Mode}><Probe /></CinemaProvider>);
    expect(scope(container).dataset.cinMode).toBe('light');
    expect(warn).toHaveBeenCalledTimes(1);
    unmount();
    vi.stubEnv('NODE_ENV', 'production');
    const prod = render(<CinemaProvider theme={both}><Probe /></CinemaProvider>);
    await click('set light'); // a valid call still works
    (screen.getByRole('button', { name: 'set invalid' }) as HTMLButtonElement).click(); // 'nope' is invalid
    prod.rerender(<CinemaProvider theme={both} mode={bad as Mode}><Probe /></CinemaProvider>);
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('deduplicates warnings per provider, not across providers', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const theme: ThemeManifest = { id: 'per-provider', modes: ['dark'], defaultMode: 'dark' };
    const ui = (mode: Mode) => <><CinemaProvider theme={theme} mode={mode}>a</CinemaProvider><CinemaProvider theme={theme} mode={mode}>b</CinemaProvider></>;
    const { rerender, unmount } = render(ui('light'));
    expect(warn).toHaveBeenCalledTimes(2);
    rerender(ui('dark'));
    rerender(ui('light'));
    expect(warn).toHaveBeenCalledTimes(2);
    unmount();
    render(ui('light'));
    expect(warn).toHaveBeenCalledTimes(4); // new providers warn again
  });

  it('nested providers resolve their own theme and mode', async () => {
    const { container } = render(
      <CinemaProvider theme={both} mode="dark">
        <Probe id="outer" />
        <CinemaProvider theme={lightOnly}><Probe id="inner" /></CinemaProvider>
      </CinemaProvider>,
    );
    const scopes = container.querySelectorAll<HTMLElement>('[data-cin-theme]');
    expect([...scopes].map((s) => `${s.dataset.cinTheme}:${s.dataset.cinMode}`)).toEqual(['both:dark', 'light-only:light']);
  });

  it('StrictMode: onModeChange is called once per setMode call', async () => {
    const onModeChange = vi.fn();
    const { container } = render(<StrictMode><CinemaProvider theme={both} onModeChange={onModeChange}><Probe /></CinemaProvider></StrictMode>);
    await click('set dark');
    expect(scope(container).dataset.cinMode).toBe('dark');
    expect(onModeChange).toHaveBeenCalledTimes(1);
  });

  it('useCinema throws outside a provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Probe />)).toThrow('useCinema must be used inside a CinemaProvider');
  });
});

describe('SSR and hydration (jsdom, not a browser)', () => {
  it('server HTML carries the attributes and no layer; hydration reports no errors and keeps the attributes', async () => {
    const ui = <CinemaProvider theme={both} preferredMode="dark"><Probe /></CinemaProvider>;
    const html = renderToString(ui);
    expect(html).toContain('data-cin-theme="both"');
    expect(html).toContain('data-cin-mode="dark"');
    expect(html).not.toContain('data-cin-layer');
    const container = document.createElement('div');
    container.innerHTML = html;
    document.body.append(container);
    const errors: unknown[] = [];
    const consoleError = vi.spyOn(console, 'error').mockImplementation((...args) => void errors.push(args));
    let root: Root | undefined;
    try {
      await act(async () => {
        root = hydrateRoot(container, ui, { onRecoverableError: (e) => void errors.push(e) });
      });
      expect(errors).toEqual([]);
      expect(consoleError).not.toHaveBeenCalled();
      expect(scope(container).dataset.cinMode).toBe('dark');
    } finally {
      await act(async () => root?.unmount());
      container.remove();
    }
  });
});
