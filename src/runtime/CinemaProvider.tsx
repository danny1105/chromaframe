'use client';
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { CinemaContext } from './context.js';
import { describeValue, useWarnOnce } from './dev.js';
import { manifestProblems, type Mode, type ThemeManifest } from './manifest.js';
import { candidateMode, resolveMode } from './resolve-mode.js';

export interface CinemaProviderProps {
  theme: ThemeManifest;
  /** Controlled mode. While defined, `setMode` only calls `onModeChange`. */
  mode?: Mode;
  /** A consumer-restored value (cookie, storage). Reactive: re-read on every render, never copied into state. */
  preferredMode?: Mode;
  /** Called by `setMode` with the requested mode, so the consumer can persist it. */
  onModeChange?: (mode: Mode) => void;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

const isMode = (value: unknown): value is Mode => value === 'light' || value === 'dark' || value === 'system';

export function CinemaProvider({ theme, mode, preferredMode, onModeChange, className, style, children }: CinemaProviderProps) {
  const problems = manifestProblems(theme);
  if (problems.length > 0) throw new Error(`CinemaProvider: invalid theme manifest: ${problems.join('; ')}`);
  const warnOnce = useWarnOnce();
  const [selected, setSelected] = useState<Mode | undefined>(undefined);
  const controlled = mode !== undefined;
  const requested = controlled ? mode : selected;
  const effective = resolveMode(theme, { mode: requested, preferredMode });

  const setMode = useCallback(
    (next: Mode) => {
      if (!isMode(next)) {
        warnOnce(`invalid:${describeValue(next)}`, () => `setMode ignored an invalid mode: ${describeValue(next)}`);
        return;
      }
      if (!controlled) setSelected(next);
      onModeChange?.(next);
    },
    [controlled, onModeChange, warnOnce],
  );

  const value = useMemo(() => ({ theme, mode: effective, setMode }), [theme, effective, setMode]);

  const wasControlled = useRef(controlled);
  useEffect(() => {
    if (wasControlled.current !== controlled) {
      wasControlled.current = controlled;
      warnOnce('controlled-switch', () => 'CinemaProvider switched between controlled and uncontrolled mode');
    }
    if (requested !== undefined && candidateMode(theme, requested) === undefined) {
      warnOnce(`skipped:${theme.id}:${describeValue(requested)}`, () => `mode ${describeValue(requested)} is not supported by theme "${theme.id}"; falling back`);
    }
  }, [controlled, requested, theme, warnOnce]);

  return (
    <CinemaContext.Provider value={value}>
      <div className={className ? `cin-scope ${className}` : 'cin-scope'} style={style} data-cin-theme={theme.id} data-cin-mode={effective}>
        {children}
      </div>
    </CinemaContext.Provider>
  );
}
