import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SelectContext } from 'react-aria-components';
import { describe, expect, it, vi } from 'vitest';
import { Select, SelectItem } from '../src/index.js';

const items = [<SelectItem key="a" id="soft">Soft</SelectItem>, <SelectItem key="b" id="hard">Hard</SelectItem>];
const trigger = () => document.querySelector<HTMLElement>('.cin-select__trigger')!;
const root = () => document.querySelector<HTMLElement>('.cin-select')!;
const silently = () => vi.spyOn(console, 'warn').mockImplementation(() => {});

describe('Select field: label, description and error', () => {
  it('names the trigger with the label, and the open list too', async () => {
    render(<Select label="Tyre" placeholder="Choose">{items}</Select>);
    expect(screen.getByRole('button', { name: /Tyre/ })).toBe(trigger());
    expect(screen.getByText('Tyre').tagName).toBe('SPAN');
    await userEvent.setup().click(trigger());
    expect(await screen.findByRole('listbox', { name: 'Tyre' })).toBeTruthy();
  });

  it('describes the trigger with the description', () => {
    render(<Select label="Tyre" description="Pick one for the stint.">{items}</Select>);
    expect(trigger().getAttribute('aria-describedby')!.split(' ')).toContain(screen.getByText('Pick one for the stint.').id);
  });

  it('shows the error message only while invalid, on the trigger as data-invalid, and describes the trigger by it', () => {
    const { rerender } = render(<Select label="Tyre" description="Hint" errorMessage="Choose a tyre.">{items}</Select>);
    expect([screen.queryByText('Choose a tyre.'), trigger().hasAttribute('data-invalid'), root().hasAttribute('data-invalid')]).toEqual([null, false, false]);
    rerender(<Select label="Tyre" description="Hint" errorMessage="Choose a tyre." isInvalid>{items}</Select>);
    const error = screen.getByText('Choose a tyre.');
    expect([trigger().hasAttribute('data-invalid'), root().hasAttribute('data-invalid')]).toEqual([true, true]);
    expect(trigger().getAttribute('aria-describedby')!.split(' ')).toEqual(expect.arrayContaining([error.id, screen.getByText('Hint').id]));
  });

  it('accepts aria-label or aria-labelledby instead of a visible label, without rendering a label', () => {
    render(<><Select aria-label="Compound">{items}</Select><span id="l">Stint</span><Select aria-labelledby="l">{items}</Select></>);
    expect(screen.getByRole('button', { name: /Compound/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Stint/ })).toBeTruthy();
    expect(document.querySelector('.cin-field__label')).toBeNull();
  });

  it('still accepts element and number labels', () => {
    render(<><Select label={<em>Rich</em>}>{items}</Select><Select label={0}>{items}</Select></>);
    expect(screen.getByRole('button', { name: /Rich/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: /0/ })).toBeTruthy();
  });

  it('inside a modal Dialog, the label names the trigger and the list, and the description and error stay associated', async () => {
    const { Dialog, DialogTrigger, Button } = await import('../src/index.js');
    const user = userEvent.setup();
    render(
      <DialogTrigger>
        <Button>Open</Button>
        <Dialog title="Setup"><Select label="Tyre" description="Hint" errorMessage="Choose a tyre." isInvalid>{items}</Select></Dialog>
      </DialogTrigger>,
    );
    await user.click(screen.getByRole('button', { name: 'Open' }));
    const dialog = await screen.findByRole('dialog', { name: 'Setup' });
    const inside = within(dialog).getByRole('button', { name: /Tyre/ });
    expect(inside.getAttribute('aria-describedby')!.split(' ')).toEqual(expect.arrayContaining([within(dialog).getByText('Hint').id, within(dialog).getByText('Choose a tyre.').id]));
    await user.click(inside);
    expect(await screen.findByRole('listbox', { name: 'Tyre' })).toBeTruthy();
    await user.keyboard('{Escape}');
    expect(screen.getByRole('dialog', { name: 'Setup' })).toBeTruthy(); // Escape closed only the list
  });
});

describe('Select field: accessible-name enforcement', () => {
  it.each([
    ['no name', {}],
    ['an empty label', { label: '' }],
    ['a whitespace-only label', { label: '   ' }],
    ['a null label', { label: null }],
    ['a false label', { label: false }],
    ['a blank aria-label', { 'aria-label': '  ' }],
  ])('warns in development for %s and renders no label element', (_name, naming) => {
    const warn = silently();
    render(<Select {...(naming as { 'aria-label': string })}>{items}</Select>);
    expect(warn.mock.calls.flat().join(' ')).toMatch(/label, an aria-label or an aria-labelledby/);
    expect(document.querySelector('.cin-field__label')).toBeNull();
    warn.mockRestore();
  });

  it('does not warn when a visible label is the only name, or when a blank label has a valid aria-label', () => {
    const warn = silently();
    render(<><Select label="Tyre">{items}</Select><Select label="" aria-label="Compound">{items}</Select></>);
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });
});

describe('Select field: whitespace-only labels', () => {
  it('a whitespace-only label keeps a valid aria-label as the name and renders no label element', () => {
    const warn = silently();
    render(<Select label="   " aria-label="Compound">{items}</Select>);
    expect([screen.getByRole('button', { name: /Compound/ }), document.querySelector('.cin-field__label'), warn.mock.calls.length]).toEqual([trigger(), null, 0]);
    warn.mockRestore();
  });

  it('a whitespace-only label keeps a valid aria-labelledby as the name', () => {
    const warn = silently();
    render(<><span id="l">Stint</span><Select label={'\n\t '} aria-labelledby="l">{items}</Select></>);
    expect([screen.getByRole('button', { name: /Stint/ }), document.querySelector('.cin-field__label'), warn.mock.calls.length]).toEqual([trigger(), null, 0]);
    warn.mockRestore();
  });

  it('keeps zero and element labels, and trims nothing from a real label', () => {
    render(<><Select label={0}>{items}</Select><Select label={<strong>Rich</strong>}>{items}</Select><Select label=" Tyre ">{items}</Select></>);
    expect(document.querySelectorAll('.cin-field__label').length).toBe(3);
    expect(screen.getByRole('button', { name: /Rich/ })).toBeTruthy();
  });
});

describe('Select field: required and invalid', () => {
  it('required: a marker hidden from assistive technology, not part of the name, and the root attribute', () => {
    render(<Select label="Tyre" isRequired>{items}</Select>);
    expect([screen.getByText('*').getAttribute('aria-hidden'), root().hasAttribute('data-required')]).toEqual(['true', true]);
    expect(screen.queryByRole('button', { name: /\*/ })).toBeNull();
    expect(document.querySelector('select')!.required).toBe(true);
  });

  it('required is inherited from context, and an explicit isRequired={false} overrides it', () => {
    render(
      <SelectContext.Provider value={{ isRequired: true }}>
        <Select label="Inherited">{items}</Select>
        <Select label="Explicit" isRequired={false}>{items}</Select>
      </SelectContext.Provider>,
    );
    const markers = screen.getAllByText('*');
    expect(markers.length).toBe(1);
    expect(markers[0]!.closest('.cin-field__label')!.textContent).toContain('Inherited');
  });

  it('not required: no marker', () => {
    render(<Select label="Tyre">{items}</Select>);
    expect([screen.queryByText('*'), document.querySelector('select')!.required]).toEqual([null, false]);
  });
});

describe('Select field: native form behaviour', () => {
  const Form = ({ onSubmit, ...props }: { onSubmit: () => void } & Partial<React.ComponentProps<typeof Select>>) => (
    <form onSubmit={(event) => { event.preventDefault(); onSubmit(); }}>
      <Select label="Tyre" placeholder="Choose" isRequired errorMessage={props.errorMessage} {...(props as object)}>{items}</Select>
      <button type="submit">Send</button>
    </form>
  );

  it('an empty required Select blocks submission, becomes invalid and moves focus to the trigger', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<Form onSubmit={onSubmit} errorMessage="Choose a tyre." />);
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect([root().hasAttribute('data-invalid'), trigger().hasAttribute('data-invalid'), document.activeElement]).toEqual([true, true, trigger()]);
    expect(screen.getByText('Choose a tyre.')).toBeTruthy();
  });

  it('shows the browser validation message when no errorMessage is given', async () => {
    const user = userEvent.setup();
    render(<Form onSubmit={() => {}} />);
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(document.querySelector('.cin-field__error')!.textContent).toBe(document.querySelector('select')!.validationMessage);
    expect(document.querySelector('.cin-field__error')!.textContent).not.toBe('');
  });

  it('after choosing an option the form submits and the invalid state clears', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<Form onSubmit={onSubmit} errorMessage="Choose a tyre." />);
    await user.click(screen.getByRole('button', { name: 'Send' }));
    await user.click(trigger());
    await user.click(await screen.findByRole('option', { name: 'Hard' }));
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect([root().hasAttribute('data-invalid'), screen.queryByText('Choose a tyre.')]).toEqual([false, null]);
  });
});
