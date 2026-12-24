'use client';
import { useContext, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { LayerContext } from './context.js';

/** Internal. Portals overlay content into the enclosing provider's layer; renders nothing until the layer exists. */
export function LayerPortal({ children }: { children: ReactNode }) {
  const layer = useContext(LayerContext);
  if (layer === undefined) throw new Error('Overlay content must be used inside a CinemaProvider');
  return layer === null ? null : createPortal(children, layer);
}
