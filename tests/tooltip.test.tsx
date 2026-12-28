import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { TooltipContext } from 'react-aria-components';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Button, CinemaProvider, pitlane, Tooltip, TooltipTrigger, type ThemeManifest } from '../src/index.js';

// jsdom verifies the DOM, ARIA associations, timing and the inline style. It does not verify paint order, real placement or
// pointer/touch behaviour; the owner-run Chromium check covers stacking and placement.
const tip = () => screen.queryByRole('tooltip');
// React Aria opens a tooltip on hover only after it has seen a real pointer move (its interaction modality); a browser always has, jsdom has not.
const hover = (user: ReturnType<typeof userEvent.setup>, el: HTMLElement) => { fireEvent.pointerMove(document.body, { pointerType: 'mouse' }); return user.hover(el); };
const inProvider = (ui: React.ReactElement) => render(<CinemaProvider theme={pitlane}>{ui}</CinemaProvider>);

afterEach(() => vi.useRealTimers());

describe('Tooltip', () => {
  it('opens on hover, describes its trigger, and closes on leave', async () => {
    const user = userEvent.setup();
    inProvider(<TooltipTrigger delay={0} closeDelay={0}><Button>Save</Button><Tooltip>Saves the draft</Tooltip></TooltipTrigger>);
    expect(tip()).toBeNull();
    await hover(user, screen.getByRole('button', { name: 'Save' }));
    expect((await screen.findByRole('tooltip')).textContent).toBe('Saves the draft');
    expect(screen.getByRole('button', { name: 'Save' }).getAttribute('aria-describedby')).toBe(tip()!.id);
    await user.unhover(screen.getByRole('button', { name: 'Save' }));
    expect(tip()).toBeNull();
  });

  it('opens on keyboard focus and closes on Escape and on blur', async () => {
    const user = userEvent.setup();
    inProvider(<><TooltipTrigger delay={0} closeDelay={0}><Button>Save</Button><Tooltip>Saves</Tooltip></TooltipTrigger><Button>Other</Button></>);
    await user.tab();
    expect(tip()!.textContent).toBe('Saves');
    await user.keyboard('{Escape}');
    expect(tip()).toBeNull();
    await user.tab({ shift: true });
    await user.tab();
    expect(tip()).not.toBeNull();
    await user.tab();
    expect(tip()).toBeNull();
  });

  it('moving focus between triggers by keyboard leaves exactly one tooltip', async () => {
    const user = userEvent.setup();
    inProvider(
      <>
        <TooltipTrigger delay={0} closeDelay={0}><Button>One</Button><Tooltip>First tip</Tooltip></TooltipTrigger>
        <TooltipTrigger delay={0} closeDelay={0}><Button>Two</Button><Tooltip>Second tip</Tooltip></TooltipTrigger>
      </>,
    );
    await user.tab();
    await user.tab();
    expect(screen.getAllByRole('tooltip').map((t) => t.textContent)).toEqual(['Second tip']);
  });

  it('names an icon-only trigger by aria-label; the tooltip describes it and is not its name', async () => {
    const user = userEvent.setup();
    inProvider(<TooltipTrigger delay={0}><Button aria-label="Settings">⚙</Button><Tooltip>Open settings</Tooltip></TooltipTrigger>);
    await user.tab();
    expect(screen.getByRole('button', { name: 'Settings', description: 'Open settings' })).toBeTruthy();
    expect(screen.getByRole('button').getAttribute('aria-labelledby')).toBeNull();
  });

  it('a disabled trigger opens no tooltip, and isDisabled on the trigger prevents it', async () => {
    const user = userEvent.setup();
    inProvider(<><TooltipTrigger delay={0}><Button isDisabled>Off</Button><Tooltip>x</Tooltip></TooltipTrigger><TooltipTrigger delay={0} isDisabled><Button>On</Button><Tooltip>y</Tooltip></TooltipTrigger></>);
    await hover(user, screen.getByRole('button', { name: 'Off' }));
    await hover(user, screen.getByRole('button', { name: 'On' }));
    await user.tab();
    expect(tip()).toBeNull();
  });

  it('controlled: Escape reports onOpenChange(false) once and the parent keeps ownership of the state', async () => {
    const onOpenChange = vi.fn();
    const user = userEvent.setup();
    const { rerender } = inProvider(<TooltipTrigger isOpen onOpenChange={onOpenChange}><Button>Save</Button><Tooltip>Pinned</Tooltip></TooltipTrigger>);
    expect(tip()!.textContent).toBe('Pinned');
    await user.tab();
    await user.keyboard('{Escape}');
    expect([onOpenChange.mock.calls, tip()!.textContent]).toEqual([[[false]], 'Pinned']); // still open until the parent says otherwise
    rerender(<CinemaProvider theme={pitlane}><TooltipTrigger isOpen={false} onOpenChange={onOpenChange}><Button>Save</Button><Tooltip>Pinned</Tooltip></TooltipTrigger></CinemaProvider>);
    expect(tip()).toBeNull();
  });

  it('defaultOpen: starts open, then Escape closes it and reports onOpenChange(false)', async () => {
    const onOpenChange = vi.fn();
    const user = userEvent.setup();
    inProvider(<TooltipTrigger defaultOpen onOpenChange={onOpenChange}><Button>Save</Button><Tooltip>Initial</Tooltip></TooltipTrigger>);
    expect(tip()!.textContent).toBe('Initial');
    await user.tab();
    await user.keyboard('{Escape}');
    expect([tip(), onOpenChange.mock.calls]).toEqual([null, [[false]]]);
  });

  it('trigger="focus": hover does not open the tooltip, keyboard focus does', async () => {
    const user = userEvent.setup();
    inProvider(<TooltipTrigger delay={0} closeDelay={0} trigger="focus"><Button>Save</Button><Tooltip>Focus only</Tooltip></TooltipTrigger>);
    await hover(user, screen.getByRole('button', { name: 'Save' }));
    await new Promise((r) => setTimeout(r, 50));
    expect(tip()).toBeNull();
    await user.unhover(screen.getByRole('button', { name: 'Save' }));
    await user.tab();
    expect(tip()!.textContent).toBe('Focus only');
  });

  it.each(['top', 'bottom', 'left', 'right'] as const)('takes the %s placement', (placement) => {
    inProvider(<TooltipTrigger isOpen><Button>Save</Button><Tooltip placement={placement}>x</Tooltip></TooltipTrigger>);
    expect(tip()!.dataset.placement).toBe(placement);
  });

  describe('theming and stacking', () => {
    it('portals into the enclosing provider layer, which carries its theme', () => {
      inProvider(<TooltipTrigger isOpen><Button>Save</Button><Tooltip>x</Tooltip></TooltipTrigger>);
      const layer = document.querySelector<HTMLElement>('[data-cin-layer]')!;
      expect([layer.contains(tip()), layer.dataset.cinTheme]).toEqual([true, 'pitlane']);
    });

    it('in nested scopes, each tooltip is in its own scope layer and the inner layer has the inner theme', () => {
      const inner: ThemeManifest = { id: 'inner-theme', modes: ['dark'], defaultMode: 'dark' };
      inProvider(
        <>
          <TooltipTrigger isOpen><Button>Outer</Button><Tooltip>outer tip</Tooltip></TooltipTrigger>
          <CinemaProvider theme={inner}><TooltipTrigger isOpen><Button>Inner</Button><Tooltip>inner tip</Tooltip></TooltipTrigger></CinemaProvider>
        </>,
      );
      const layers = [...document.querySelectorAll<HTMLElement>('[data-cin-layer]')];
      const where = (text: string) => layers.find((l) => within(l).queryByText(text))!.dataset.cinTheme;
      expect([layers.length, where('outer tip'), where('inner tip')]).toEqual([2, 'pitlane', 'inner-theme']);
    });

    it('outside a provider the tooltip still renders, in the body and unthemed (no layer exists)', () => {
      render(<TooltipTrigger isOpen><Button>Save</Button><Tooltip>x</Tooltip></TooltipTrigger>);
      expect(document.querySelector('[data-cin-layer]')).toBeNull();
      expect(tip()!.closest('body')).not.toBeNull();
    });

    it('sets the tooltip z-index from the stacking token through the supported style prop, above the popover value React Aria writes', () => {
      inProvider(<TooltipTrigger isOpen><Button>Save</Button><Tooltip>x</Tooltip></TooltipTrigger>);
      expect(tip()!.style.zIndex).toBe('var(--cin-z-tooltip)');
    });

    it('lets a consumer style override and extend it, as an object or a function', () => {
      inProvider(<><TooltipTrigger isOpen><Button>A</Button><Tooltip style={{ letterSpacing: '2px', zIndex: 5 }}>a</Tooltip></TooltipTrigger><TooltipTrigger isOpen><Button>B</Button><Tooltip style={() => ({ letterSpacing: '3px' })}>b</Tooltip></TooltipTrigger></>);
      const [a, b] = screen.getAllByRole('tooltip');
      expect([a!.style.zIndex, a!.style.letterSpacing, b!.style.zIndex, b!.style.letterSpacing]).toEqual(['5', '2px', 'var(--cin-z-tooltip)', '3px']);
    });
  });

  describe('composition', () => {
    it('adds the component class and takes string and function classNames, a ref and render-prop children', () => {
      const ref = createRef<HTMLDivElement>();
      inProvider(<><TooltipTrigger isOpen><Button>A</Button><Tooltip ref={ref} className="mine">{({ placement }) => `tip ${placement === null ? 'none' : 'placed'}`}</Tooltip></TooltipTrigger><TooltipTrigger isOpen><Button>B</Button><Tooltip className={({ isEntering }) => (isEntering ? 'in' : 'idle')}>b</Tooltip></TooltipTrigger></>);
      const [a, b] = screen.getAllByRole('tooltip');
      expect([ref.current, a!.className.split(' ')[0], a!.classList.contains('mine'), b!.classList.contains('cin-tooltip')]).toEqual([a, 'cin-tooltip', true, true]);
    });

    it('TooltipContext set above a TooltipTrigger never reaches the tooltip: the trigger provides its own value', () => {
      render(<CinemaProvider theme={pitlane}><TooltipContext.Provider value={{ className: 'ctx', style: { letterSpacing: '4px' } }}><TooltipTrigger isOpen><Button>A</Button><Tooltip>a</Tooltip></TooltipTrigger></TooltipContext.Provider></CinemaProvider>);
      expect([tip()!.className, tip()!.style.letterSpacing]).toEqual(['cin-tooltip', '']);
      expect(screen.getByRole('button').getAttribute('aria-describedby')).toBe(tip()!.id);
    });
  });
});
