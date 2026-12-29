import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button, CinemaProvider, Dialog, DialogTrigger, pitlane, Select, SelectItem } from '../src/index.js';

const items = (
  <>
    <SelectItem id="apple">Apple</SelectItem>
    <SelectItem id="banana">Banana</SelectItem>
    <SelectItem id="cherry" isDisabled>Cherry</SelectItem>
    <SelectItem id="date">Date</SelectItem>
  </>
);
const trigger = () => screen.getByRole('button', { name: /Fruit/ });
const rawTrigger = () => document.querySelector<HTMLElement>('.cin-select__trigger')!; // by class: with the list open the rest of the page is hidden from role queries

describe('Select advanced keyboard', () => {
  it('supports Home, End and type-ahead, and selects the typed option with Enter', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<CinemaProvider theme={pitlane}><Select aria-label="Fruit" onChange={onChange}>{items}</Select></CinemaProvider>);
    await user.tab();
    await user.keyboard('{Enter}');
    await screen.findByRole('listbox');
    await waitFor(() => expect(document.activeElement?.getAttribute('role')).toBe('option'));
    await user.keyboard('{End}');
    expect(document.activeElement?.textContent).toBe('Date');
    await user.keyboard('{Home}');
    expect(document.activeElement?.textContent).toBe('Apple');
    await user.keyboard('b');
    await waitFor(() => expect(document.activeElement?.textContent).toBe('Banana'));
    await user.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledWith('banana');
  });

  it('Tab with the list open is inert in jsdom: list stays open, focus stays on the option, nothing is committed', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<CinemaProvider theme={pitlane}><Button>Before</Button><Select aria-label="Fruit" onChange={onChange}>{items}</Select><Button>After</Button></CinemaProvider>);
    await user.tab(); await user.tab();
    await user.keyboard('{Enter}');
    await screen.findByRole('listbox');
    await user.keyboard('{ArrowDown}');
    await user.tab();
    await new Promise((r) => setTimeout(r, 50));
    expect(onChange).not.toHaveBeenCalled(); // Tab never commits a selection
    expect({ open: !!screen.queryByRole('listbox'), active: document.activeElement?.textContent, value: rawTrigger().textContent }).toEqual({ open: true, active: 'Banana', value: 'Select an item' });
  });

  it('Shift+Tab with the list open is inert in jsdom: list stays open, focus stays on the option, nothing is committed', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<CinemaProvider theme={pitlane}><Button>Before</Button><Select aria-label="Fruit" onChange={onChange}>{items}</Select><Button>After</Button></CinemaProvider>);
    await user.tab(); await user.tab();
    await user.keyboard('{Enter}');
    await screen.findByRole('listbox');
    await user.keyboard('{ArrowDown}');
    await user.tab({ shift: true });
    await new Promise((r) => setTimeout(r, 50));
    expect(onChange).not.toHaveBeenCalled();
    expect({ open: !!screen.queryByRole('listbox'), active: document.activeElement?.textContent, value: rawTrigger().textContent }).toEqual({ open: true, active: 'Banana', value: 'Select an item' });
  });
});

describe('Select collections', () => {
  it('opens an empty collection without options, and an all-disabled one with nothing selectable', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const none: { id: string }[] = [];
    render(<CinemaProvider theme={pitlane}><Select aria-label="Fruit" items={none} placeholder="Empty" onChange={onChange}>{(i) => <SelectItem id={i.id}>{i.id}</SelectItem>}</Select><Select aria-label="Other" placeholder="Locked" disabledKeys={['a']} onChange={onChange}><SelectItem id="a">Alpha</SelectItem></Select></CinemaProvider>);
    await user.click(trigger());
    expect([screen.queryAllByRole('option').length, screen.queryByRole('listbox')]).toEqual([0, null]); // an empty collection does not open
    await user.keyboard('{Escape}');
    await user.click(screen.getByRole('button', { name: /Other/ }));
    expect(screen.getAllByRole('option').map((o) => o.getAttribute('aria-disabled'))).toEqual(['true']);
    await user.click(screen.getByRole('option', { name: 'Alpha' }));
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('Select inside a Dialog (jsdom)', () => {
  const setup = () => {
    const onChange = vi.fn();
    render(<CinemaProvider theme={pitlane}>
      <DialogTrigger>
        <Button>Open</Button>
        <Dialog title="Pick" description="Dialog with a Select"><Select aria-label="Fruit" onChange={onChange}>{items}</Select><Button slot="close">Done</Button></Dialog>
      </DialogTrigger>
    </CinemaProvider>);
    return onChange;
  };

  it('exposes options (not aria-hidden), selects with pointer and keyboard', async () => {
    const user = userEvent.setup();
    const onChange = setup();
    await user.click(screen.getByRole('button', { name: 'Open' }));
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: /Fruit/ }));
    const list = await screen.findByRole('listbox'); // found without { hidden: true }: not hidden from the accessibility tree
    expect(list.closest('[aria-hidden="true"], [inert]')).toBeNull();
    await user.click(screen.getByRole('option', { name: 'Banana' }));
    expect(onChange).toHaveBeenCalledWith('banana');
    await user.click(within(dialog).getByRole('button', { name: /Fruit/ }));
    await screen.findByRole('listbox');
    await waitFor(() => expect(document.activeElement?.getAttribute('role')).toBe('option'));
    await user.keyboard('{ArrowDown}{Enter}');
    expect(onChange).toHaveBeenLastCalledWith('date');
  });

  it('Escape closes the Select first, then the Dialog, and focus returns to the trigger and then the opener', async () => {
    const user = userEvent.setup();
    setup();
    await user.click(screen.getByRole('button', { name: 'Open' }));
    const dialog = await screen.findByRole('dialog');
    const sel = within(dialog).getByRole('button', { name: /Fruit/ });
    await user.click(sel);
    await screen.findByRole('listbox');
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
    expect(screen.getByRole('dialog')).toBeTruthy();
    await waitFor(() => expect(document.activeElement).toBe(sel));
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Open' })));
  });
});
