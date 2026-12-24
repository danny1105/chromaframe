'use client';
import { useCallback, type ReactNode } from 'react';
import { UNSAFE_PortalProvider } from 'react-aria';

/**
 * The only module that imports `UNSAFE_PortalProvider` (ADR 0005, D31). Never exported from the package and carries no stability
 * claim. React Aria overlays rendered below a provider portal into its layer; until the layer exists they use React Aria's default.
 */
export function PortalHost({ layer, children }: { layer: HTMLElement | null; children: ReactNode }) {
  const getContainer = useCallback(() => layer, [layer]);
  return <UNSAFE_PortalProvider getContainer={getContainer}>{children}</UNSAFE_PortalProvider>;
}
