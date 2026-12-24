'use client';
import { createContext, useContext } from 'react';
import type { Mode, ThemeManifest } from './manifest.js';

export interface CinemaValue {
  readonly theme: ThemeManifest;
  /** The effective mode written to `data-cin-mode`; `system` is resolved by CSS, not by script. */
  readonly mode: Mode;
  setMode(mode: Mode): void;
}

export const CinemaContext = createContext<CinemaValue | null>(null);

/** The provider's overlay layer: undefined outside any provider, null until the layer exists, then the element. */
export const LayerContext = createContext<HTMLElement | null | undefined>(undefined);

export function useCinema(): CinemaValue {
  const value = useContext(CinemaContext);
  if (value === null) throw new Error('useCinema must be used inside a CinemaProvider');
  return value;
}
