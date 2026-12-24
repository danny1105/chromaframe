import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { CinemaProvider, useCinema, type Mode } from '../src/index.js';
import { playgroundThemes } from './themes.js';

// One entry per playground section. Component PRs add theirs here, using only the public entry point.
export interface Section {
  readonly id: string; // a URL hash; ids starting with "lab" are reserved for the layer lab
  readonly title: string;
  readonly render: () => ReactNode;
}

const swatches = [
  'color-surface-page', 'color-surface-raised', 'color-surface-overlay', 'color-surface-field', 'color-surface-inverse',
  'color-text-primary', 'color-text-secondary', 'color-border-default', 'color-border-strong', 'color-action-primary-bg',
  'color-action-neutral-bg', 'color-status-danger-text', 'color-focus-ring', 'color-item-selected-bg',
];

function Tokens() {
  const { theme, mode } = useCinema();
  const ref = useRef<HTMLUListElement>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  // In "system" mode the provider leaves the choice to CSS, so the mode value never changes when the OS scheme does. Re-read the
  // computed values on that change. Playground only: the provider's CSS-based system mode is untouched.
  const [scheme, setScheme] = useState(0);
  useEffect(() => {
    if (mode !== 'system' || typeof matchMedia !== 'function') return;
    const query = matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => setScheme((n) => n + 1);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, [mode]);
  useLayoutEffect(() => {
    const style = getComputedStyle(ref.current!);
    setValues(Object.fromEntries(swatches.map((name) => [name, style.getPropertyValue(`--cin-${name}`).trim()])));
  }, [theme, mode, scheme]);
  return (
    <ul ref={ref} className="pg-swatches" data-testid="swatches">
      {swatches.map((name) => (
        <li key={name}>
          <span className="pg-swatch" style={{ background: `var(--cin-${name})` }} />
          <code>{name}</code>
          <small>{values[name]}</small>
        </li>
      ))}
    </ul>
  );
}

function Panel({ title }: { title: string }) {
  const { theme, mode, setMode } = useCinema();
  return (
    <section className="pg-panel">
      <h3>{title}</h3>
      <p>theme <b>{theme.id}</b>, effective mode <b data-testid={`mode-${theme.id}`}>{mode}</b> (supports {theme.modes.join(', ')})</p>
      {(['light', 'dark', 'system'] as Mode[]).map((m) => (
        <button key={m} type="button" onClick={() => setMode(m)}>{`mode: ${m}`}</button>
      ))}
    </section>
  );
}

function Scopes() {
  const { theme } = useCinema();
  const other = playgroundThemes.find((t) => t.manifest.id !== theme.id) ?? playgroundThemes[0]!;
  return (
    <>
      <Panel title="Outer scope" />
      <CinemaProvider theme={other.manifest} className="pg-nested">
        <Panel title={`Nested scope (${other.manifest.id})`} />
      </CinemaProvider>
    </>
  );
}

export const sections: readonly Section[] = [
  { id: 'tokens', title: 'Theme and tokens', render: () => <Tokens /> },
  { id: 'scopes', title: 'Nested scopes and modes', render: () => <Scopes /> },
];
