import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button, Dialog, DialogTrigger, Modal, Popover } from 'react-aria-components';
import { describe, expect, it } from 'vitest';
import { CinemaProvider, type ThemeManifest } from '../src/index.js';

const warm: ThemeManifest = { id: 'warm', modes: ['light', 'dark'], defaultMode: 'light' };
const cool: ThemeManifest = { id: 'cool', modes: ['dark'], defaultMode: 'dark' };

const layers = () => [...document.querySelectorAll<HTMLElement>('[data-cin-layer]')];
const find = (id: string) => document.querySelector<HTMLElement>(`[data-testid="${id}"]`);
const ModalDialog = ({ id }: { id: string }) => (
  <DialogTrigger isOpen>
    <Button>open {id}</Button>
    <Modal><Dialog aria-label={id}><span data-testid={id}>{id}</span></Dialog></Modal>
  </DialogTrigger>
);
const PopoverBox = ({ id }: { id: string }) => (
  <DialogTrigger isOpen>
    <Button>open {id}</Button>
    <Popover><Dialog aria-label={id}><span data-testid={id}>{id}</span></Dialog></Popover>
  </DialogTrigger>
);

// jsdom proves which element React Aria portals into. Stacking, the modal underlay and popover positioning are browser checks.
describe.each([['Modal', ModalDialog], ['Popover', PopoverBox]] as const)('React Aria %s inside a CinemaProvider', (_name, Overlay) => {
  it('portals into the scope layer, not the body or the scope', () => {
    const { container } = render(<CinemaProvider theme={warm}><Overlay id="o" /></CinemaProvider>);
    const [layer] = layers();
    expect(layer!.contains(find('o'))).toBe(true);
    expect(container.querySelector('[data-cin-theme]')!.contains(find('o'))).toBe(false);
  });

  it('a nested scope portals into the nested layer', () => {
    render(<CinemaProvider theme={warm}><CinemaProvider theme={cool}><Overlay id="n" /></CinemaProvider></CinemaProvider>);
    const [outer, inner] = layers();
    expect([outer!.contains(find('n')), inner!.contains(find('n'))]).toEqual([false, true]);
  });

  it('a theme and mode change while open restyles the same layer and keeps the overlay', () => {
    const ui = (theme: ThemeManifest, mode: 'light' | 'dark') => <CinemaProvider theme={theme} mode={mode}><Overlay id="o" /></CinemaProvider>;
    const { rerender } = render(ui(warm, 'light'));
    const [layer] = layers();
    const el = find('o');
    rerender(ui(cool, 'dark'));
    expect([layers(), layer!.dataset.cinTheme, layer!.dataset.cinMode, find('o')]).toEqual([[layer], 'cool', 'dark', el]);
  });

  it('unmounting the provider while open leaves no layer and no overlay', () => {
    const { unmount } = render(<CinemaProvider theme={warm}><Overlay id="o" /></CinemaProvider>);
    expect(find('o')).not.toBeNull();
    unmount();
    expect([layers().length, find('o')]).toEqual([0, null]);
  });
});

describe('modal focus inside a provider layer (jsdom; focus behaviour in real browsers and screen readers is a later check)', () => {
  it('moves focus into the dialog in the layer, and Escape returns it to the trigger', async () => {
    const user = userEvent.setup();
    render(
      <CinemaProvider theme={warm}>
        <DialogTrigger>
          <Button>Open</Button>
          <Modal><Dialog aria-label="Settings"><Button>Inside</Button></Dialog></Modal>
        </DialogTrigger>
      </CinemaProvider>,
    );
    const trigger = screen.getByRole('button', { name: 'Open' });
    await user.click(trigger);
    const dialog = await screen.findByRole('dialog', { name: 'Settings' });
    expect(layers()[0]!.contains(dialog)).toBe(true);
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(trigger)); // React Aria restores focus in a requestAnimationFrame
  });
});
