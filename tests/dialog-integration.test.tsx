import { useState } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Button, CinemaProvider, Dialog, DialogTrigger, pitlane, Tooltip, TooltipTrigger, type ThemeManifest } from '../src/index.js';

// jsdom verifies structure, state, focus and ARIA. Paint order, hit-testing, clipping and the browser's computed accessible description are
// Chromium checks (dialog-integration-check.cjs); screen-reader announcements are not verified. A tooltip opened from a trigger inside a modal is
// aria-hidden (the modal hides everything outside itself, and in Chromium makes it inert), so these tests query tooltips with `hidden: true`. That is a
// KNOWN ACCESSIBILITY LIMITATION (tracked as E05-S09b), not just a test detail: see the Tooltip documentation.
const theme = (id: string): ThemeManifest => ({ id, modes: ['dark'], defaultMode: 'dark' });
const tips = () => screen.queryAllByRole('tooltip', { hidden: true });
const layers = () => [...document.querySelectorAll<HTMLElement>('[data-cin-layer]')];
const focus = () => document.activeElement?.textContent;
const Inside = () => <TooltipTrigger delay={0} closeDelay={0}><Button>Inner</Button><Tooltip>inner tip</Tooltip></TooltipTrigger>;
const App = ({ t = pitlane, extra }: { t?: ThemeManifest; extra?: React.ReactNode }) => (
  <CinemaProvider theme={t}>{extra}<DialogTrigger><Button>Open</Button><Dialog title="D"><Inside /><Button>Second</Button></Dialog></DialogTrigger></CinemaProvider>
);
const openWithTooltip = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByRole('button', { name: 'Open' }));
  const dialog = await screen.findByRole('dialog');
  await user.tab(); // from the dialog to Inner, which opens its tooltip
  await waitFor(() => expect(tips().length).toBe(1));
  return dialog;
};

describe('Tooltip inside a Dialog', () => {
  it('opens in the dialog layer on the tooltip stacking value, and the trigger\'s aria-describedby points at it (jsdom only: Chromium does not expose it as the description while the modal is open, a known limitation)', async () => {
    const user = userEvent.setup();
    render(<App />);
    await openWithTooltip(user);
    const [tip] = tips();
    expect([layers()[0]!.contains(tip!), tip!.style.zIndex, tip!.closest('[aria-hidden="true"]') !== null]).toEqual([true, 'var(--cin-z-tooltip)', true]);
    const inner = screen.getByRole('button', { name: 'Inner' });
    expect(document.getElementById(inner.getAttribute('aria-describedby')!)).toBe(tip);
  });

  it('Escape closes the tooltip first and leaves the dialog open; the second Escape closes the dialog and returns focus to its trigger', async () => {
    const user = userEvent.setup();
    render(<App />);
    await openWithTooltip(user);
    await user.keyboard('{Escape}');
    await waitFor(() => expect(tips().length).toBe(0));
    expect([screen.queryByRole('dialog') !== null, focus()]).toEqual([true, 'Inner']);
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Open' })));
  });
});

describe('A tooltip already open in the background', () => {
  // React Aria registers a capture-phase document keydown listener while any tooltip is open: Escape is stopped and the tooltip asked to
  // close. A parent that follows onOpenChange loses the tooltip on the first Escape; one that ignores it keeps swallowing Escape, and the
  // modal cannot be dismissed from the keyboard until it lets go. This is React Aria's behaviour, left unchanged and reported in the PR.
  const Held = ({ follow }: { follow: boolean }) => {
    const [open, setOpen] = useState(true);
    return <App extra={<TooltipTrigger isOpen={open} onOpenChange={(v) => follow && setOpen(v)}><Button>Bg</Button><Tooltip>bg tip</Tooltip></TooltipTrigger>} />;
  };

  it('a controlled tooltip that follows onOpenChange closes on the first Escape, then Escape closes the modal; focus never reaches the background', async () => {
    const user = userEvent.setup();
    render(<Held follow />);
    expect(tips().map((t) => t.textContent)).toEqual(['bg tip']);
    await user.click(screen.getByRole('button', { name: 'Open' }));
    await screen.findByRole('dialog');
    for (let i = 0; i < 6; i++) { await user.tab(); expect(screen.getByRole('dialog').contains(document.activeElement)).toBe(true); }
    await user.keyboard('{Escape}');
    await waitFor(() => expect(tips().length).toBe(0));
    expect(screen.queryByRole('dialog')).not.toBeNull();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('a controlled tooltip that ignores onOpenChange swallows Escape: the modal stays open (React Aria behaviour, reported)', async () => {
    const user = userEvent.setup();
    render(<Held follow={false} />);
    await user.click(screen.getByRole('button', { name: 'Open' }));
    await screen.findByRole('dialog');
    await user.keyboard('{Escape}{Escape}');
    await new Promise((r) => setTimeout(r, 100));
    expect([screen.queryByRole('dialog') !== null, tips().length]).toEqual([true, 1]);
  });
});

describe('theme isolation', () => {
  it('a dialog and its tooltip in a nested provider use the inner layer, and the outer dialog uses the outer layer', async () => {
    const user = userEvent.setup();
    render(<CinemaProvider theme={theme('outer')}><DialogTrigger><Button>Outer open</Button><Dialog title="Outer">o</Dialog></DialogTrigger><CinemaProvider theme={theme('inner')}><DialogTrigger><Button>Inner open</Button><Dialog title="Inner dialog"><Inside /></Dialog></DialogTrigger></CinemaProvider></CinemaProvider>);
    await user.click(screen.getByRole('button', { name: 'Inner open' }));
    const dialog = await screen.findByRole('dialog', { name: 'Inner dialog' });
    await user.tab();
    await waitFor(() => expect(tips().length).toBe(1));
    const themeOf = (el: Element) => (el.closest('[data-cin-layer]') as HTMLElement).dataset.cinTheme;
    expect([themeOf(dialog), themeOf(tips()[0]!)]).toEqual(['inner', 'inner']);
    await user.keyboard('{Escape}{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await user.click(screen.getByRole('button', { name: 'Outer open' }));
    expect(themeOf(await screen.findByRole('dialog', { name: 'Outer' }))).toBe('outer');
  });

  it('switching theme with a dialog and a tooltip open updates their layer without remounting or losing focus', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<App t={theme('first')} />);
    const dialog = await openWithTooltip(user);
    const tip = tips()[0]!;
    const inner = document.activeElement;
    rerender(<App t={theme('second')} />);
    await waitFor(() => expect(layers()[0]!.dataset.cinTheme).toBe('second'));
    expect([screen.getByRole('dialog') === dialog, tips()[0] === tip, document.activeElement === inner, dialog.isConnected, tip.isConnected]).toEqual([true, true, true, true, true]);
    expect(layers().length).toBe(1);
  });

  it('unmounting the provider while a dialog and its tooltip are open leaves no overlay, tooltip, layer or scroll lock', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    await openWithTooltip(user);
    unmount();
    await waitFor(() => expect([layers().length, tips().length, document.querySelector('.cin-dialog-overlay'), document.documentElement.style.overflow]).toEqual([0, 0, null, '']));
  });
});
