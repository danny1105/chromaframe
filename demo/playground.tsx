import { useEffect, useState } from 'react';
import { CinemaProvider, useCinema, type Mode } from '../src/index.js';
import { sections } from './sections.js';
import { playgroundThemes } from './themes.js';

// The development playground (D43 follow-up, E06-S02a). It consumes the library's public entry point only; a test enforces that.
function Toolbar({ themeId, onTheme }: { themeId: string; onTheme: (id: string) => void }) {
  const { theme, mode, setMode } = useCinema();
  const both = theme.modes.length === 2;
  return (
    <header className="pg-toolbar">
      <strong>ChromaFrame playground</strong>
      <small className="pg-notice">Development preview — not production-ready</small>
      <label>
        Theme{' '}
        <select value={themeId} onChange={(e) => onTheme(e.target.value)}>
          {playgroundThemes.map((t) => <option key={t.manifest.id} value={t.manifest.id}>{t.label}</option>)}
        </select>
      </label>
      <span role="group" aria-label="Mode">
        {(['light', 'dark', 'system'] as Mode[]).map((m) => (
          <button key={m} type="button" aria-pressed={mode === m} disabled={m === 'system' ? !both : !theme.modes.includes(m)} onClick={() => setMode(m)}>
            {m}
          </button>
        ))}
      </span>
      <small data-testid="effective">{theme.id} / {mode}</small>
    </header>
  );
}

const fromHash = () => sections.find((s) => s.id === location.hash.slice(1))?.id ?? sections[0]!.id;

export function Playground() {
  const [themeId, setThemeId] = useState(playgroundThemes[0]!.manifest.id);
  const [active, setActive] = useState(fromHash);
  useEffect(() => {
    const onHash = () => setActive(fromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const theme = playgroundThemes.find((t) => t.manifest.id === themeId)!;
  const section = sections.find((s) => s.id === active)!;
  return (
    <CinemaProvider theme={theme.manifest} className="pg-root">
      <Toolbar themeId={themeId} onTheme={setThemeId} />
      <div className="pg-body">
        <nav aria-label="Sections">
          {sections.map((s) => <a key={s.id} href={`#${s.id}`} aria-current={s.id === active ? 'page' : undefined}>{s.title}</a>)}
        </nav>
        <main>
          <h2>{section.title}</h2>
          {section.render()}
        </main>
      </div>
    </CinemaProvider>
  );
}
