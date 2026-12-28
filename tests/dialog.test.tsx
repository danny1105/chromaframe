import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Button, CinemaProvider, Dialog, DialogTrigger, pitlane } from '../src/index.js';

// jsdom verifies the DOM, ARIA, focus and state. Layout, scrolling, stacking and paint order are browser checks (dialog-check.cjs).
const layers = () => [...document.querySelectorAll<HTMLElement>('[data-cin-layer]')];
const inProvider = (ui: React.ReactElement) => render(<CinemaProvider theme={pitlane}>{ui}</CinemaProvider>);
const gone = () => waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
const Opener = ({ children, ...rest }: React.ComponentProps<typeof Dialog>) => (
  <DialogTrigger><Button>Open</Button><Dialog {...rest}>{children}</Dialog></DialogTrigger>
);

afterEach(() => vi.restoreAllMocks());

describe('Dialog', () => {
  describe('naming and description', () => {
    it('is a dialog named by its title, with the title as a heading and the description linked', async () => {
      const user = userEvent.setup();
      inProvider(<Opener title="Delete project" description="This cannot be undone.">Body</Opener>);
      await user.click(screen.getByRole('button', { name: 'Open' }));
      const dialog = await screen.findByRole('dialog', { name: 'Delete project', description: 'This cannot be undone.' });
      expect([dialog.tagName, screen.getByRole('heading', { name: 'Delete project' }).closest('.cin-dialog') === dialog]).toEqual(['SECTION', true]);
    });

    it('accepts aria-label or aria-labelledby instead of a visible title', async () => {
      const user = userEvent.setup();
      inProvider(<><span id="n">Named elsewhere</span><DialogTrigger><Button>A</Button><Dialog aria-labelledby="n">x</Dialog></DialogTrigger><DialogTrigger><Button>B</Button><Dialog aria-label="Labelled">y</Dialog></DialogTrigger></>);
      await user.click(screen.getByRole('button', { name: 'A' }));
      expect(await screen.findByRole('dialog', { name: 'Named elsewhere' })).toBeTruthy();
      await user.keyboard('{Escape}');
      await gone();
      await user.click(screen.getByRole('button', { name: 'B' }));
      expect(await screen.findByRole('dialog', { name: 'Labelled' })).toBeTruthy();
      expect(screen.queryByRole('heading')).toBeNull();
    });

    it('keeps a consumer aria-describedby alongside the generated description id', async () => {
      const user = userEvent.setup();
      inProvider(<><span id="extra">Extra help</span><Opener title="T" aria-describedby="extra" description="Main">x</Opener></>);
      await user.click(screen.getByRole('button', { name: 'Open' }));
      const dialog = await screen.findByRole('dialog');
      const ids = dialog.getAttribute('aria-describedby')!.split(' ');
      expect([ids.length, ids[0], document.getElementById(ids[1]!)!.textContent]).toEqual([2, 'extra', 'Main']);
    });

    it.each([['an empty title', { title: '' }], ['a null title', { title: null }], ['a false title', { title: false }], ['a whitespace-only title', { title: '  ' }], ['a blank aria-label', { 'aria-label': ' ' }], ['a blank aria-labelledby', { 'aria-labelledby': '' }], ['no name', {}]])('warns in development for %s and renders no heading', async (_n, naming) => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const user = userEvent.setup();
      inProvider(<Opener {...(naming as { title: string })}>x</Opener>);
      await user.click(screen.getByRole('button', { name: 'Open' }));
      await screen.findByRole('dialog');
      expect([/needs a title/.test(warn.mock.calls.flat().join(' ')), screen.queryByRole('heading')]).toEqual([true, null]);
    });
  });

  describe('open state', () => {
    it('uncontrolled: the trigger opens it, Escape closes it, and focus returns to the trigger', async () => {
      const user = userEvent.setup();
      inProvider(<Opener title="T"><Button>Inside</Button></Opener>);
      const trigger = screen.getByRole('button', { name: 'Open' });
      await user.click(trigger);
      const dialog = await screen.findByRole('dialog');
      await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
      await user.keyboard('{Escape}');
      await gone();
      await waitFor(() => expect(document.activeElement).toBe(trigger));
    });

    it('controlled through DialogTrigger: the parent owns the state and onOpenChange is reported', async () => {
      const user = userEvent.setup();
      const seen: boolean[] = [];
      function Host() {
        const [open, setOpen] = useState(false);
        return <DialogTrigger isOpen={open} onOpenChange={(v) => { seen.push(v); setOpen(v); }}><Button>Open</Button><Dialog title="T"><Button slot="close">Done</Button></Dialog></DialogTrigger>;
      }
      inProvider(<Host />);
      await user.click(screen.getByRole('button', { name: 'Open' }));
      await user.click(await screen.findByRole('button', { name: 'Done' }));
      await gone();
      expect(seen).toEqual([true, false]);
    });

    it('a controlled dialog stays open when the parent ignores the request to close', async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      inProvider(<Dialog title="Pinned" isOpen onOpenChange={onOpenChange}>x</Dialog>);
      await screen.findByRole('dialog');
      await user.keyboard('{Escape}');
      expect([onOpenChange.mock.calls, screen.queryByRole('dialog') !== null]).toEqual([[[false]], true]);
    });

    it('works on its own with defaultOpen, and the close function of render-prop children closes it', async () => {
      const user = userEvent.setup();
      inProvider(<Dialog title="Standalone" defaultOpen>{({ close }) => <Button onPress={close}>Close me</Button>}</Dialog>);
      await user.click(await screen.findByRole('button', { name: 'Close me' }));
      await gone();
    });
  });

  describe('dismissal', () => {
    it('does not close on an outside click by default, and does with isDismissable', async () => {
      const user = userEvent.setup();
      const { unmount } = inProvider(<Opener title="T">x</Opener>);
      await user.click(screen.getByRole('button', { name: 'Open' }));
      await user.click((await screen.findByRole('dialog')).closest('.cin-dialog-overlay')!);
      expect(screen.queryByRole('dialog')).not.toBeNull();
      unmount();
      inProvider(<Opener title="T" isDismissable>x</Opener>);
      await user.click(screen.getByRole('button', { name: 'Open' }));
      await user.click((await screen.findByRole('dialog')).closest('.cin-dialog-overlay')!);
      await gone();
    });

    it('isKeyboardDismissDisabled keeps Escape from closing it', async () => {
      const user = userEvent.setup();
      inProvider(<Opener title="T" isKeyboardDismissDisabled><Button>Inside</Button></Opener>);
      await user.click(screen.getByRole('button', { name: 'Open' }));
      await screen.findByRole('dialog');
      await user.keyboard('{Escape}');
      expect(screen.queryByRole('dialog')).not.toBeNull();
    });
  });

  describe('focus and modality', () => {
    it('traps Tab inside the dialog and hides the background from assistive technology', async () => {
      const user = userEvent.setup();
      inProvider(<><Button>Background</Button><Opener title="T"><Button>One</Button><Button>Two</Button></Opener></>);
      await user.click(screen.getByRole('button', { name: 'Open' }));
      const dialog = await screen.findByRole('dialog');
      const focused = () => document.activeElement?.textContent;
      await user.tab(); await user.tab(); // from the dialog itself to the first control, then the second
      expect(focused()).toBe('Two');
      await user.tab();
      expect(focused()).toBe('One'); // wraps inside the dialog; 'Background' and 'Open' are never reached
      await user.tab({ shift: true });
      expect(focused()).toBe('Two'); // reverse wraps the other way
      await user.tab({ shift: true });
      expect(focused()).toBe('One');
      expect(screen.queryByRole('button', { name: 'Background' })).toBeNull(); // aria-hidden while modal
    });
  });

  describe('composition and layering', () => {
    it('applies className, style and ref to the dialog element, and portals into the provider layer', async () => {
      const user = userEvent.setup();
      const ref = createRef<HTMLElement>();
      inProvider(<Opener title="T" ref={ref} className="mine" style={{ letterSpacing: '2px' }}>x</Opener>);
      await user.click(screen.getByRole('button', { name: 'Open' }));
      const dialog = await screen.findByRole('dialog');
      expect([ref.current, dialog.className, dialog.style.letterSpacing, layers()[0]!.contains(dialog), dialog.closest('.cin-dialog-overlay')!.parentElement === layers()[0]]).toEqual([dialog, 'cin-dialog mine', '2px', true, true]);
    });
  });

  describe('lifecycle', () => {
    it('closing removes the overlay and releases the scroll lock, and the layer stays for the next dialog', async () => {
      const user = userEvent.setup();
      inProvider(<Opener title="T">x</Opener>);
      const html = document.documentElement;
      const before = html.style.overflow;
      await user.click(screen.getByRole('button', { name: 'Open' }));
      await screen.findByRole('dialog');
      expect(html.style.overflow).toBe('hidden');
      await user.keyboard('{Escape}');
      await gone();
      await waitFor(() => expect(html.style.overflow).toBe(before));
      expect([layers().length, document.querySelector('.cin-dialog-overlay')]).toEqual([1, null]);
      await user.click(screen.getByRole('button', { name: 'Open' }));
      expect(await screen.findByRole('dialog')).toBeTruthy();
    });

    it('unmounting the provider while a dialog is open removes the overlay, the layer and the scroll lock', async () => {
      const user = userEvent.setup();
      const { unmount } = inProvider(<Opener title="T">x</Opener>);
      const before = document.documentElement.style.overflow;
      await user.click(screen.getByRole('button', { name: 'Open' }));
      await screen.findByRole('dialog');
      unmount();
      await waitFor(() => expect([layers().length, document.querySelector('.cin-dialog-overlay'), document.documentElement.style.overflow]).toEqual([0, null, before]));
      expect(document.body.querySelector('[aria-hidden="true"]')).toBeNull();
    });

    it('unmounting only the dialog while it is open leaves the provider layer, and another dialog can open', async () => {
      const user = userEvent.setup();
      const ui = (show: boolean) => (
        <CinemaProvider theme={pitlane}>
          {show ? <Dialog title="First" defaultOpen>x</Dialog> : <DialogTrigger><Button>Second trigger</Button><Dialog title="Second">y</Dialog></DialogTrigger>}
        </CinemaProvider>
      );
      const { rerender } = render(ui(true));
      await screen.findByRole('dialog', { name: 'First' });
      rerender(ui(false));
      await waitFor(() => expect([screen.queryByRole('dialog'), layers().length, document.documentElement.style.overflow]).toEqual([null, 1, '']));
      await user.click(screen.getByRole('button', { name: 'Second trigger' }));
      expect(await screen.findByRole('dialog', { name: 'Second' })).toBeTruthy();
    });
  });
});
