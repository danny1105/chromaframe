'use client';
import { useCallback, useContext, useEffect, useInsertionEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { TokenName } from '../tokens/contract.js';
import { PortalHost } from '../internal/portal-host.js';
import { CinemaContext, LayerContext } from './context.js';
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
  /** Inline overrides of semantic tokens, applied to the scope and its overlay layer. Not validated or contrast-checked. */
  tokens?: Partial<Record<TokenName, string | undefined>>;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

// Layout effects do not run on the server and React 18 warns about them there.
const useIsoLayoutEffect = typeof document === 'undefined' ? useEffect : useLayoutEffect;

const isMode = (value: unknown): value is Mode => value === 'light' || value === 'dark' || value === 'system';

export function CinemaProvider({ theme, mode, preferredMode, onModeChange, tokens, className, style, children }: CinemaProviderProps) {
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

  // The scope's overlay layer (ADR 0005 section 5, amendment 1): always a child of the body. A nested provider waits for its
  // parent's layer, so its own is appended after it and its overlays stack above every ancestor scope's, in any open order.
  const scope = useRef<HTMLDivElement>(null);
  const parentLayer = useContext(LayerContext);
  const [layer, setLayer] = useState<HTMLElement | null>(null);
  const overrides = Object.entries(tokens ?? {}).filter((entry): entry is [string, string] => typeof entry[1] === 'string');
  // Mirrors the scope onto the layer: at creation (so first-mounted portal content sees a configured layer) and on every update.
  const mirror = (el: HTMLElement) => {
    el.dataset.cinTheme = theme.id;
    el.dataset.cinMode = effective;
    el.style.cssText = '';
    for (const [name, value] of overrides) el.style.setProperty(`--cin-${name}`, value);
  };
  useIsoLayoutEffect(() => {
    if (parentLayer === null) return; // the parent provider has not created its layer yet
    const doc = scope.current!.ownerDocument;
    const el = doc.createElement('div');
    el.setAttribute('data-cin-layer', '');
    el.className = 'cin-layer';
    mirror(el); // before setLayer: the layer is configured before any portal child can mount into it
    doc.body.append(el);
    setLayer(el);
    return () => {
      el.remove();
      setLayer(null);
    };
  }, [parentLayer]);
  // Insertion effects run in the mutation phase, before any layout effect of the same commit. So content portaled into an existing
  // layer in a commit that also changes theme, mode or overrides sees the new values in its own layout effect. Updates in place only.
  useInsertionEffect(() => {
    if (layer !== null) mirror(layer);
  });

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
      <LayerContext.Provider value={layer}>
        <div
          ref={scope}
          className={className ? `cin-scope ${className}` : 'cin-scope'}
          style={{ ...style, ...Object.fromEntries(overrides.map(([name, v]) => [`--cin-${name}`, v])) } as CSSProperties}
          data-cin-theme={theme.id}
          data-cin-mode={effective}
        >
          <PortalHost layer={layer}>{children}</PortalHost>
        </div>
      </LayerContext.Provider>
    </CinemaContext.Provider>
  );
}
