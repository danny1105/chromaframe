import { StrictMode, useState } from 'react';
import { Button, Dialog, DialogTrigger, Modal, ModalOverlay, Popover } from 'react-aria-components';
import { createRoot, type Root } from 'react-dom/client';
import { CinemaProvider, type ThemeManifest } from '../src/index.js';
import { LayerPortal } from '../src/runtime/LayerPortal.js';

// TEMPORARY layer lab for browser verification (ADR 0005 section 7). Plain overlays, no React Aria yet. Open with #lab,
// #lab-strict (StrictMode), #lab-roots (a second React root) or #lab-rac (React Aria Modal and Popover through the provider layers).
const warm: ThemeManifest = { id: 'demo-warm', modes: ['light', 'dark'], defaultMode: 'light' };
const cool: ThemeManifest = { id: 'demo-cool', modes: ['dark'], defaultMode: 'dark' };

function Box({ id, top, left, abs }: { id: string; top: number; left: number; abs?: boolean }) {
  const style = { position: abs ? 'absolute' : 'fixed', top, left, width: 220, height: 90, zIndex: 1000, background: 'var(--cin-color-surface-overlay)', color: 'var(--cin-color-text-primary)', border: '2px solid var(--cin-color-border-strong)' } as const;
  return <LayerPortal><div data-testid={id} style={style}>{id}</div></LayerPortal>;
}

function Lab() {
  const [open, setOpen] = useState<string[]>([]);
  const [override, setOverride] = useState(false);
  const [showC, setShowC] = useState(true);
  const [aWarm, setAWarm] = useState(true);
  const [aDark, setADark] = useState(false);
  const toggle = (id: string) => setOpen((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));
  const box = (id: string, top: number, left: number, abs?: boolean) => open.includes(id) && <Box id={id} top={top} left={left} abs={abs} />;
  return (
    <>
      <div>
        {['a1', 'a2', 'abs', 'b1', 'c1'].map((id) => <button key={id} type="button" onClick={() => toggle(id)}>{`toggle ${id}`}</button>)}
        <button type="button" onClick={() => setOverride(!override)}>toggle override</button>
        <button type="button" onClick={() => setShowC(false)}>unmount C</button>
        <button type="button" onClick={() => setAWarm(!aWarm)}>switch A theme</button>
        <button type="button" onClick={() => setADark(!aDark)}>toggle A dark</button>
      </div>
      <div data-testid="hostile" style={{ transform: 'translate(40px, 40px)', overflow: 'hidden', width: 260, height: 120, position: 'relative' }}>
        <CinemaProvider theme={aWarm ? warm : cool} mode={aDark ? 'dark' : undefined} tokens={override ? { 'color-surface-overlay': 'rgb(255, 0, 0)' } : undefined}>
          {box('a1', 20, 20)}
          {box('a2', 50, 60)}
          {box('abs', 300, 40, true)}
          <CinemaProvider theme={cool}>{box('b1', 80, 100)}</CinemaProvider>
        </CinemaProvider>
      </div>
      {showC && <CinemaProvider theme={warm} mode="dark">{box('c1', 100, 120)}</CinemaProvider>}
    </>
  );
}

// Open state is controlled and ignores light dismiss, so the check can force overlays open in any order.
const racPopover = (id: string, open: string[]) => (
  <DialogTrigger isOpen={open.includes(id)} onOpenChange={() => {}}>
    <Button>{`anchor ${id}`}</Button>
    <Popover><Dialog aria-label={id}><div data-testid={id} style={{ padding: 12, background: 'var(--cin-color-surface-overlay)', color: 'var(--cin-color-text-primary)' }}>{id}</div></Dialog></Popover>
  </DialogTrigger>
);

function RacLab() {
  const [open, setOpen] = useState<string[]>([]);
  const toggle = (id: string) => setOpen((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));
  (window as unknown as { racToggle: typeof toggle }).racToggle = toggle; // React Aria makes outside content inert while an overlay is open
  return (
    <>
      <div>{['modalA', 'popoverA', 'popoverB'].map((id) => <button key={id} type="button" onClick={() => toggle(id)}>{`force ${id}`}</button>)}</div>
      <div data-testid="hostile" style={{ transform: 'translate(40px, 40px)', overflow: 'hidden', width: 360, height: 160, position: 'relative' }}>
        <CinemaProvider theme={warm}>
          <DialogTrigger isOpen={open.includes('modalA')} onOpenChange={() => {}}>
            <Button>anchor modalA</Button>
            <ModalOverlay style={{ background: 'rgba(0, 0, 0, 0.4)', position: 'fixed', inset: 0 }}>
              <Modal><Dialog aria-label="modalA"><div data-testid="modalA" style={{ padding: 24, background: 'var(--cin-color-surface-overlay)', color: 'var(--cin-color-text-primary)' }}>modalA</div></Dialog></Modal>
            </ModalOverlay>
          </DialogTrigger>
          {racPopover('popoverA', open)}
          <CinemaProvider theme={cool}>{racPopover('popoverB', open)}</CinemaProvider>
        </CinemaProvider>
      </div>
    </>
  );
}

export function mountLab(root: Root, hash: string) {
  const app = hash.includes('rac') ? <RacLab /> : <Lab />;
  root.render(hash.includes('strict') ? <StrictMode>{app}</StrictMode> : app);
  if (hash.includes('roots')) {
    const host = document.body.appendChild(document.createElement('div'));
    createRoot(host).render(<CinemaProvider theme={cool}><Box id="r1" top={200} left={20} /></CinemaProvider>);
  }
}
