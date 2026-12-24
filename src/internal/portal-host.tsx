'use client';
import { useCallback, type ReactNode } from 'react';
import { UNSAFE_PortalProvider } from 'react-aria';

/**
 * The only module that imports `UNSAFE_PortalProvider` (ADR 0005, D31). Never exported from the package and carries no stability
 * claim. React Aria overlays rendered below a provider portal into its layer. Until the layer exists `getContainer` returns null, and
 * React Aria's `Overlay` then renders nothing (SOURCE-READ, react-aria 3.54.0; pinned by tests/react-aria-initial.test.tsx), so an
 * initially open overlay first mounts inside its own configured layer, never in the body.
 */
export function PortalHost({ layer, children }: { layer: HTMLElement | null; children: ReactNode }) {
  const getContainer = useCallback(() => layer, [layer]);
  return <UNSAFE_PortalProvider getContainer={getContainer}>{children}</UNSAFE_PortalProvider>;
}
