import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Button, CinemaProvider, Dialog, DialogTrigger, meadowlight, pitlane, Select, SelectItem, TextField, Tooltip, TooltipTrigger, useCinema, type Mode } from '../src/index.js';

const scopes = (container: HTMLElement) => [...container.querySelectorAll<HTMLElement>('[data-cin-theme]')].map((el) => `${el.dataset.cinTheme}/${el.dataset.cinMode}`);
const layer = () => document.querySelector<HTMLElement>('[data-cin-layer]')!;
function Modes() {
  const { mode, setMode } = useCinema();
  return <>{(['light', 'dark', 'system'] as const).map((m) => <button key={m} type="button" onClick={() => setMode(m)}>{m}</button>)}<output>{mode}</output></>;
}

describe('Meadowlight through the provider', () => {
  it('declares light and dark and defaults to light', () => {
    const { container } = render(<CinemaProvider theme={meadowlight}><Modes /></CinemaProvider>);
    expect([meadowlight.modes, meadowlight.defaultMode, scopes(container), layer().dataset.cinTheme, layer().dataset.cinMode]).toEqual([['light', 'dark'], 'light', ['meadowlight/light'], 'meadowlight', 'light']);
  });

  it('switches mode through setMode, including system, which the generated CSS resolves from the operating system', async () => {
    const user = userEvent.setup();
    const { container } = render(<CinemaProvider theme={meadowlight}><Modes /></CinemaProvider>);
    const seen: string[] = [];
    for (const m of ['dark', 'system', 'light']) {
      await user.click(screen.getByRole('button', { name: m }));
      seen.push(`${scopes(container)[0]}|${layer().dataset.cinMode}`);
    }
    expect(seen).toEqual(['meadowlight/dark|dark', 'meadowlight/system|system', 'meadowlight/light|light']);
  });

  it('switching between Pitlane and Meadowlight keeps one layer and updates it, with no component change', () => {
    const { container, rerender } = render(<CinemaProvider theme={pitlane}><Button>Go</Button></CinemaProvider>);
    const first = layer();
    rerender(<CinemaProvider theme={meadowlight}><Button>Go</Button></CinemaProvider>);
    expect([document.querySelectorAll('[data-cin-layer]').length, layer(), layer().dataset.cinTheme, layer().dataset.cinMode, scopes(container)]).toEqual([1, first, 'meadowlight', 'light', ['meadowlight/light']]);
    rerender(<CinemaProvider theme={pitlane}><Button>Go</Button></CinemaProvider>);
    expect([layer().dataset.cinTheme, layer().dataset.cinMode]).toEqual(['pitlane', 'dark']);
  });

  it('nested scopes keep their own theme and mode in both directions', () => {
    const { container } = render(
      <CinemaProvider theme={pitlane}>
        <CinemaProvider theme={meadowlight} mode="dark"><span>a</span></CinemaProvider>
        <CinemaProvider theme={meadowlight}><CinemaProvider theme={pitlane}><span>b</span></CinemaProvider></CinemaProvider>
      </CinemaProvider>,
    );
    expect(scopes(container)).toEqual(['pitlane/dark', 'meadowlight/dark', 'meadowlight/light', 'pitlane/dark']);
  });
});

describe.each(['light', 'dark'] as const)('Meadowlight %s: overlays, focus, selected and invalid states', (mode: Mode) => {
  const ui = (children: React.ReactNode) => <CinemaProvider theme={meadowlight} mode={mode}>{children}</CinemaProvider>;

  it('a Dialog, a Select popover and a Tooltip render in the provider layer carrying the theme and mode', async () => {
    const user = userEvent.setup();
    render(ui(
      <>
        <DialogTrigger><Button>Open</Button><Dialog title="Plan"><Select label="Tyre" defaultValue="soft"><SelectItem id="soft">Soft</SelectItem><SelectItem id="hard">Hard</SelectItem></Select></Dialog></DialogTrigger>
        <TooltipTrigger delay={0}><Button variant="neutral">Info</Button><Tooltip>Hint</Tooltip></TooltipTrigger>
      </>,
    ));
    const expected = ['meadowlight', mode];
    await user.click(screen.getByRole('button', { name: 'Open' }));
    const dialog = await screen.findByRole('dialog', { name: 'Plan' });
    expect([layer().contains(dialog), layer().dataset.cinTheme, layer().dataset.cinMode]).toEqual([true, ...expected]);
    const trigger = within(dialog).getByRole('button', { name: /Tyre/ });
    await user.click(trigger);
    const list = await screen.findByRole('listbox', { name: 'Tyre' });
    expect(layer().contains(list)).toBe(true);
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(trigger));
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    fireEvent.pointerMove(document.body, { pointerType: 'mouse' }); // React Aria opens a tooltip on hover only after a real pointer move; jsdom has none
    await user.hover(screen.getByRole('button', { name: 'Info' }));
    const tip = await screen.findByRole('tooltip');
    expect(layer().contains(tip)).toBe(true);
  });

  it('keyboard focus shows the focus-visible state on a Button and on a Select trigger', async () => {
    const user = userEvent.setup();
    render(ui(<><Button>Go</Button><Select aria-label="Tyre"><SelectItem id="a">A</SelectItem></Select></>));
    await user.tab();
    expect(screen.getByRole('button', { name: 'Go' }).hasAttribute('data-focus-visible')).toBe(true);
    await user.tab();
    expect(document.activeElement!.matches('.cin-select__trigger[data-focus-visible]')).toBe(true);
  });

  it('a selected option and an invalid field expose their states', async () => {
    const user = userEvent.setup();
    render(ui(
      <>
        <Select label="Tyre" defaultValue="hard"><SelectItem id="soft">Soft</SelectItem><SelectItem id="hard">Hard</SelectItem></Select>
        <TextField label="Driver" isInvalid errorMessage="Enter a driver." />
      </>,
    ));
    const input = screen.getByRole('textbox', { name: 'Driver' });
    expect([input.hasAttribute('data-invalid'), input.getAttribute('aria-invalid'), screen.getByText('Enter a driver.') !== null]).toEqual([true, 'true', true]);
    await user.click(screen.getByRole('button', { name: /Tyre/ }));
    const selected = await screen.findByRole('option', { name: 'Hard' });
    expect([selected.getAttribute('aria-selected'), selected.hasAttribute('data-selected')]).toEqual(['true', true]);
  });
});
