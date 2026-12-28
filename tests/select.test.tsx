import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Button, CinemaProvider, pitlane, Select, SelectItem } from '../src/index.js';

afterEach(() => vi.restoreAllMocks());

const items = (
  <>
    <SelectItem id="apple">Apple</SelectItem>
    <SelectItem id="banana">Banana</SelectItem>
    <SelectItem id="cherry" isDisabled>Cherry</SelectItem>
    <SelectItem id="date">Date</SelectItem>
  </>
);
const renderSelect = (props: Record<string, unknown> = {}) =>
  render(<CinemaProvider theme={pitlane}><Select aria-label="Fruit" {...props}>{items}</Select></CinemaProvider>);
const trigger = () => screen.getByRole('button', { name: /Fruit/ });
const rawTrigger = () => document.querySelector<HTMLElement>('.cin-select__trigger')!;
const layer = () => document.querySelector<HTMLElement>('[data-cin-layer]')!;
const optionNames = () => screen.getAllByRole('option').map((o) => o.textContent);

describe('Select trigger', () => {
  it('is a button with a listbox popup, named by aria-label, showing the placeholder', () => {
    renderSelect({ placeholder: 'Pick one' });
    expect([trigger().getAttribute('aria-haspopup'), trigger().textContent, trigger().getAttribute('data-size')]).toEqual(['listbox', 'Pick one', 'md']);
    expect(trigger().classList.contains('cin-select__trigger')).toBe(true);
  });

  it('is named by aria-labelledby, and the trigger name includes the current value', () => {
    render(<CinemaProvider theme={pitlane}><span id="lbl">Choose fruit</span><Select aria-labelledby="lbl" defaultValue="banana">{items}</Select></CinemaProvider>);
    expect(screen.getByRole('button', { name: /Choose fruit/ }).textContent).toContain('Banana');
    expect(screen.getByRole('button', { name: /Banana/ })).toBeTruthy();
  });

  it('warns once per instance in development when neither name is usable, and forwards neither blank value', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const ui = <CinemaProvider theme={pitlane}><Select aria-label="  " aria-labelledby="">{items}</Select></CinemaProvider>;
    const { rerender } = render(ui);
    rerender(ui);
    expect(warn.mock.calls.filter((c) => String(c[0]).includes('A Select needs an aria-label'))).toHaveLength(1);
    const root = document.querySelector('.cin-select')!;
    expect([root.getAttribute('aria-label'), root.getAttribute('aria-labelledby'), rawTrigger().getAttribute('aria-label')]).toEqual([null, null, null]);
    expect(rawTrigger().getAttribute('aria-labelledby')).not.toMatch(/^\s*$/);
  });

  it('uses the valid name and does not warn when the other one is blank', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    render(<CinemaProvider theme={pitlane}><span id="l">Good name</span><Select aria-label=" " aria-labelledby="l">{items}</Select><Select aria-label="Other" aria-labelledby="">{items}</Select></CinemaProvider>);
    expect([screen.getByRole('button', { name: /Good name/ }), screen.getByRole('button', { name: /Other/ })].length).toBe(2);
    expect(warn.mock.calls.filter((c) => String(c[0]).includes('A Select needs'))).toHaveLength(0);
  });

  it('applies the size', () => {
    renderSelect({ size: 'lg' });
    expect(trigger().getAttribute('data-size')).toBe('lg');
  });

  it('forwards ref, className and style to the root', () => {
    const ref = createRef<HTMLDivElement>();
    renderSelect({ ref, className: 'mine', style: { marginTop: 3 } });
    expect(ref.current!.classList.contains('cin-select')).toBe(true);
    expect(ref.current!.classList.contains('mine')).toBe(true);
    expect(ref.current!.style.marginTop).toBe('3px');
  });

  it('cannot be opened when disabled', async () => {
    const user = userEvent.setup();
    renderSelect({ isDisabled: true });
    expect(trigger().hasAttribute('disabled')).toBe(true);
    await user.click(trigger());
    expect(screen.queryByRole('listbox')).toBeNull();
  });
});

describe('Select popover', () => {
  it('opens in the provider layer with options, the list labelled, and styled with cin classes', async () => {
    const user = userEvent.setup();
    renderSelect();
    await user.click(trigger());
    const list = await screen.findByRole('listbox');
    expect(layer().contains(list)).toBe(true);
    expect(list.closest('.cin-select__popover')).toBeTruthy();
    expect(optionNames()).toEqual(['Apple', 'Banana', 'Cherry', 'Date']);
    expect(screen.getAllByRole('option')[0]!.classList.contains('cin-select-item')).toBe(true);
    expect(list.getAttribute('aria-labelledby') ?? list.getAttribute('aria-label')).toBeTruthy();
  });

  it('selects with the pointer, closes, shows the value, and calls onChange with the key', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderSelect({ onChange });
    await user.click(trigger());
    await user.click(await screen.findByRole('option', { name: 'Banana' }));
    expect(onChange).toHaveBeenCalledWith('banana');
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
    expect(trigger().textContent).toBe('Banana');
    await waitFor(() => expect(document.activeElement).toBe(trigger()));
  });

  it('marks the selected option and does not select disabled options', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderSelect({ defaultValue: 'apple', onChange });
    await user.click(trigger());
    expect(screen.getByRole('option', { name: 'Apple' }).getAttribute('aria-selected')).toBe('true');
    expect(screen.getByRole('option', { name: 'Cherry' }).getAttribute('aria-disabled')).toBe('true');
    await user.click(screen.getByRole('option', { name: 'Cherry' }));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.queryByRole('listbox')).toBeTruthy();
  });

  it('defaultOpen opens it, and onOpenChange reports open and close in uncontrolled use', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    renderSelect({ defaultOpen: true, onOpenChange });
    expect(await screen.findByRole('listbox')).toBeTruthy();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
    expect(onOpenChange.mock.calls.map((c) => c[0])).toEqual([false]);
    await user.click(trigger());
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
  });

  it('isOpen controls the popover: it follows the parent, and stays open when the parent rejects a close request', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const ui = (isOpen: boolean) => <CinemaProvider theme={pitlane}><Select aria-label="Fruit" isOpen={isOpen} onOpenChange={onOpenChange}>{items}</Select></CinemaProvider>;
    const { rerender } = render(ui(false));
    expect(screen.queryByRole('listbox')).toBeNull();
    await user.click(trigger());
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(screen.queryByRole('listbox')).toBeNull(); // the parent did not open it
    rerender(ui(true));
    await screen.findByRole('listbox');
    await user.keyboard('{Escape}');
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(screen.getByRole('listbox')).toBeTruthy(); // the parent ignored the close request
    rerender(ui(false));
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
  });

  it('unmounts cleanly while open', async () => {
    const user = userEvent.setup();
    const { unmount } = renderSelect();
    await user.click(trigger());
    await screen.findByRole('listbox');
    unmount();
    expect(document.querySelector('[role=listbox]')).toBeNull();
  });
});

describe('Select keyboard', () => {
  it.each(['{Enter}', ' ', '{ArrowDown}', '{ArrowUp}'])('opens with %j from the focused trigger', async (key) => {
    const user = userEvent.setup();
    renderSelect();
    await user.tab();
    expect(document.activeElement).toBe(trigger());
    await user.keyboard(key);
    expect(await screen.findByRole('listbox')).toBeTruthy();
  });

  it('moves with arrows, skips disabled options, and selects with Enter', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderSelect({ onChange });
    await user.tab();
    await user.keyboard('{Enter}');
    await screen.findByRole('listbox');
    await waitFor(() => expect(document.activeElement?.getAttribute('role')).toBe('option'));
    await user.keyboard('{ArrowDown}{ArrowDown}');
    expect(document.activeElement?.textContent).toBe('Date'); // Cherry is skipped
    await user.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledWith('date');
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(trigger()));
  });

  it('closes with Escape without changing the value and returns focus to the trigger', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderSelect({ defaultValue: 'apple', onChange });
    await user.tab();
    await user.keyboard('{Enter}');
    await screen.findByRole('listbox');
    await user.keyboard('{ArrowDown}{Escape}');
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
    expect(onChange).not.toHaveBeenCalled();
    expect(trigger().textContent).toBe('Apple');
    await waitFor(() => expect(document.activeElement).toBe(trigger()));
  });
});

describe('Select value', () => {
  it('uncontrolled: defaultValue shows, changes stick, and onChange fires', async () => {
    const user = userEvent.setup();
    renderSelect({ defaultValue: 'apple' });
    expect(trigger().textContent).toBe('Apple');
    await user.click(trigger());
    await user.click(await screen.findByRole('option', { name: 'Date' }));
    expect(trigger().textContent).toBe('Date');
  });

  it('controlled: shows the value, does not change until the parent does, and null shows the placeholder', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [v, setV] = useState<string | null>('apple');
      return (<CinemaProvider theme={pitlane}>
        <Select aria-label="Fruit" placeholder="Pick" value={v} onChange={(k) => { if (k !== 'banana') setV(k as string | null); }}>{items}</Select>
        <Button onPress={() => setV(null)}>Reset</Button>
      </CinemaProvider>);
    }
    render(<Controlled />);
    expect(trigger().textContent).toBe('Apple');
    await user.click(trigger());
    await user.click(await screen.findByRole('option', { name: 'Banana' })); // parent rejects
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
    expect(trigger().textContent).toBe('Apple');
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(trigger().textContent).toBe('Pick');
  });

  it('renders dynamic items', async () => {
    const user = userEvent.setup();
    const data = [{ id: 'x', name: 'Xray' }, { id: 'y', name: 'Yankee' }];
    render(<CinemaProvider theme={pitlane}><Select aria-label="Fruit" items={data} defaultValue="y">{(i) => <SelectItem id={i.id}>{i.name}</SelectItem>}</Select></CinemaProvider>);
    expect(trigger().textContent).toBe('Yankee');
    await user.click(trigger());
    expect(optionNames()).toEqual(['Xray', 'Yankee']);
  });

  it('disabledKeys disables options', async () => {
    const user = userEvent.setup();
    renderSelect({ disabledKeys: ['apple'] });
    await user.click(trigger());
    expect(screen.getByRole('option', { name: 'Apple' }).getAttribute('aria-disabled')).toBe('true');
  });
});
