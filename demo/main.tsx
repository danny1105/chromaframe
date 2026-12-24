import { useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../dist/styles.css';
import './generated/demo-cool.css';
import './generated/demo-warm.css';
import { CinemaProvider, useCinema, type Mode, type ThemeManifest } from '../src/index.js';
import { mountLab } from './lab.js';

// TEMPORARY DEVELOPMENT DEMO. Two temporary themes (demo/themes), generated CSS, no components.
const themes: Record<string, ThemeManifest> = {
  'demo-warm': { id: 'demo-warm', modes: ['light', 'dark'], defaultMode: 'light' },
  'demo-cool': { id: 'demo-cool', modes: ['dark'], defaultMode: 'dark' },
};
const watched = ['color-surface-page', 'color-text-primary', 'color-action-primary-bg', 'color-focus-ring'];

function Computed() {
  const { theme, mode } = useCinema();
  const ref = useRef<HTMLTableElement>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  useLayoutEffect(() => {
    const style = getComputedStyle(ref.current!);
    setValues(Object.fromEntries(watched.map((name) => [name, style.getPropertyValue(`--cin-${name}`).trim()])));
  }, [theme, mode]);
  return (
    <table ref={ref} data-testid={`computed-${theme.id}`}>
      <tbody>
        {watched.map((name) => (
          <tr key={name}><th align="left">{name}</th><td>{values[name]}</td></tr>
        ))}
      </tbody>
    </table>
  );
}

function Panel({ title }: { title: string }) {
  const { theme, mode, setMode } = useCinema();
  return (
    <section style={{ padding: 16, border: '1px solid var(--cin-color-border-default)', borderRadius: 'var(--cin-radius-container)' }}>
      <h2>{title}</h2>
      <p>theme <b>{theme.id}</b>, effective mode <b data-testid={`mode-${theme.id}`}>{mode}</b> (supports {theme.modes.join(', ')})</p>
      {(['light', 'dark', 'system'] as Mode[]).map((m) => (
        <button key={m} type="button" onClick={() => setMode(m)} style={{ marginRight: 8 }}>{`mode: ${m}`}</button>
      ))}
      <Computed />
    </section>
  );
}

function App() {
  const [outer, setOuter] = useState('demo-warm');
  const inner = outer === 'demo-warm' ? 'demo-cool' : 'demo-warm';
  return (
    <CinemaProvider theme={themes[outer]!} style={{ minHeight: '100vh', padding: 24 }}>
      <label>
        outer theme{' '}
        <select value={outer} onChange={(e) => setOuter(e.target.value)}>
          {Object.keys(themes).map((id) => <option key={id}>{id}</option>)}
        </select>
      </label>
      <Panel title="Outer scope" />
      <CinemaProvider theme={themes[inner]!} style={{ marginTop: 16, padding: 16 }}>
        <Panel title="Nested scope (the other theme)" />
      </CinemaProvider>
    </CinemaProvider>
  );
}

const root = createRoot(document.getElementById('root')!);
if (location.hash.startsWith('#lab')) mountLab(root, location.hash);
else root.render(<App />);
