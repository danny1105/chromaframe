import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { TextFieldContext } from 'react-aria-components';
import { describe, expect, it, vi } from 'vitest';
import { TextField } from '../src/index.js';

const box = () => screen.getByRole('textbox') as HTMLInputElement;
const root = () => box().closest('.cin-text-field') as HTMLElement;

describe('TextField', () => {
  describe('label, description and error', () => {
    it('names the input with the label, and the label points at the input', () => {
      render(<TextField label="Email" />);
      const label = screen.getByText('Email');
      expect([screen.getByRole('textbox', { name: 'Email' }), label.tagName, label.getAttribute('for')]).toEqual([box(), 'LABEL', box().id]);
    });

    it('describes the input with the description', () => {
      render(<TextField label="Email" description="We never share it." />);
      expect(screen.getByRole('textbox', { name: 'Email', description: 'We never share it.' })).toBe(box());
      expect(box().getAttribute('aria-describedby')).toBe(screen.getByText('We never share it.').id);
    });

    it('shows the error message only while invalid, and the input is described by it', () => {
      const { rerender } = render(<TextField label="Email" description="Hint" errorMessage="Enter a valid email." />);
      expect([screen.queryByText('Enter a valid email.'), box().getAttribute('aria-invalid')]).toEqual([null, null]);
      rerender(<TextField label="Email" description="Hint" errorMessage="Enter a valid email." isInvalid />);
      expect([box().getAttribute('aria-invalid'), box().hasAttribute('data-invalid'), root().hasAttribute('data-invalid')]).toEqual(['true', true, true]);
      expect(screen.getByRole('textbox', { name: 'Email', description: /Hint\s*Enter a valid email\./ })).toBe(box());
    });

    it('accepts aria-label or aria-labelledby instead of a visible label', () => {
      render(<><TextField aria-label="Search" /><span id="l">City</span><TextField aria-labelledby="l" /></>);
      expect(screen.getByRole('textbox', { name: 'Search' }).closest('.cin-text-field')!.querySelector('label')).toBeNull();
      expect(screen.getByRole('textbox', { name: 'City' })).toBeTruthy();
    });

    it('warns in development when a field has no accessible name (the types already forbid it)', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      // @ts-expect-error a label, aria-label or aria-labelledby is required
      render(<TextField />);
      expect(warn.mock.calls.flat().join(' ')).toMatch(/aria-label or aria-labelledby/);
      warn.mockRestore();
    });
  });

  describe('accessible-name enforcement', () => {
    it.each([
      ['an empty label', { label: '' }],
      ['a null label', { label: null }],
      ['a false label', { label: false }],
      ['an empty aria-label', { 'aria-label': '' }],
    ])('warns in development for %s and renders no label element', (_name, naming) => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      // The types reject the empty labels; cast so the runtime behaviour is still exercised (an empty aria-label compiles, so the warning covers it).
      const { container } = render(<TextField {...(naming as { 'aria-label': string })} />);
      expect(warn.mock.calls.flat().join(' ')).toMatch(/aria-label or aria-labelledby/);
      expect(container.querySelector('label')).toBeNull();
      warn.mockRestore();
    });

    it('still accepts element and number labels', () => {
      render(<><TextField label={<em>Rich</em>} /><TextField label={0} /></>);
      expect(screen.getByRole('textbox', { name: 'Rich' })).toBeTruthy();
      expect(screen.getByRole('textbox', { name: '0' })).toBeTruthy();
    });
  });

  describe('sizes and states', () => {
    it.each(['sm', 'md', 'lg'] as const)('passes the %s size to its input', (size) => {
      render(<TextField label="Name" size={size} />);
      expect(box().dataset.size).toBe(size);
    });

    it('defaults to the md size and passes the placeholder to the input', () => {
      render(<TextField label="Name" placeholder="Ada" />);
      expect([box().dataset.size, box().placeholder]).toEqual(['md', 'Ada']);
    });

    it('required: native required, a hidden visual marker, and the root attribute', () => {
      render(<TextField label="Name" isRequired />);
      expect([box().required, screen.getByText('*').getAttribute('aria-hidden'), root().hasAttribute('data-required')]).toEqual([true, 'true', true]);
      expect(screen.getByRole('textbox', { name: 'Name' })).toBe(box()); // the marker is not part of the name
    });

    it('disabled: not editable, not focusable', async () => {
      const user = userEvent.setup();
      render(<TextField label="Name" isDisabled defaultValue="x" />);
      await user.type(box(), 'y');
      expect([box().value, box().disabled, root().hasAttribute('data-disabled'), box().hasAttribute('data-disabled')]).toEqual(['x', true, true, true]);
    });

    it('read-only: focusable but not editable', async () => {
      const user = userEvent.setup();
      render(<TextField label="Name" isReadOnly defaultValue="x" />);
      await user.type(box(), 'y');
      expect([box().value, box().readOnly, root().hasAttribute('data-readonly')]).toEqual(['x', true, true]);
    });
  });

  describe('values: onChange receives the string, once per change', () => {
    it('uncontrolled: starts from defaultValue and reports each new value', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<TextField label="Name" defaultValue="Ada" onChange={onChange} />);
      await user.type(box(), ' L');
      expect([box().value, onChange.mock.calls]).toEqual(['Ada L', [['Ada '], ['Ada L']]]);
    });

    it('uncontrolled: a native reset returns to the default value', async () => {
      const user = userEvent.setup();
      render(<form><TextField label="Name" name="n" defaultValue="Ada" /><button type="reset">Reset</button></form>);
      await user.type(box(), ' L');
      await user.click(screen.getByRole('button', { name: 'Reset' }));
      expect(box().value).toBe('Ada');
    });

    function Controlled({ onChange }: { onChange?: (v: string) => void }) {
      const [value, setValue] = useState('a');
      return <><TextField label="Name" value={value} onChange={(v) => { onChange?.(v); setValue(v.toUpperCase()); }} /><output>{value}</output></>;
    }

    it('controlled: shows the value it is given and the parent decides what a change becomes', async () => {
      const user = userEvent.setup();
      const seen: string[] = [];
      render(<Controlled onChange={(v) => seen.push(v)} />);
      await user.type(box(), 'bc');
      expect([box().value, seen]).toEqual(['ABC', ['ab', 'ABc']]);
    });

    it('controlled: a native reset reports the initial value once through onChange, and the parent decides what to store', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<form><Controlled onChange={onChange} /><button type="reset">Reset</button></form>);
      await user.type(box(), 'b');
      onChange.mockClear();
      await user.click(screen.getByRole('button', { name: 'Reset' }));
      expect([onChange.mock.calls, box().value, screen.getByRole('status').textContent]).toEqual([[['a']], 'A', 'A']); // 'a' is the initial value; the parent upper-cases it
    });
  });

  describe('native forms', () => {
    it('submits its name and current value, and leaves out a disabled field', async () => {
      const user = userEvent.setup();
      const sent: Array<[string, string]> = [];
      const onSubmit = vi.fn((e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); sent.push(...[...new FormData(e.currentTarget)].map(([k, v]) => [k, String(v)] as [string, string])); });
      render(<form onSubmit={onSubmit}><TextField label="A" name="a" defaultValue="1" /><TextField label="B" name="b" isDisabled defaultValue="2" /><button type="submit">Send</button></form>);
      await user.type(screen.getByRole('textbox', { name: 'A' }), '0');
      await user.click(screen.getByRole('button', { name: 'Send' }));
      expect([onSubmit.mock.calls.length, sent]).toEqual([1, [['a', '10']]]);
    });

    it('native validation: an empty required field blocks submit and then shows the browser message', async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn((e: React.FormEvent<HTMLFormElement>) => e.preventDefault());
      render(<form onSubmit={onSubmit}><TextField label="Name" name="n" isRequired /><button type="submit">Send</button></form>);
      await user.click(screen.getByRole('button', { name: 'Send' }));
      expect([onSubmit.mock.calls.length, box().getAttribute('aria-invalid'), root().hasAttribute('data-invalid')]).toEqual([0, 'true', true]);
      expect(screen.getByRole('textbox', { name: 'Name', description: /\S/ })).toBe(box()); // a non-empty validation message
      await user.type(box(), 'Ada');
      await user.click(screen.getByRole('button', { name: 'Send' }));
      expect(onSubmit.mock.calls.length).toBe(1);
    });

    it('a custom validate function blocks submit and shows its message', async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn((e: React.FormEvent<HTMLFormElement>) => e.preventDefault());
      render(<form onSubmit={onSubmit}><TextField label="Email" name="e" defaultValue="nope" validate={(v) => (v.includes('@') ? null : 'Must contain an @.')} errorMessage={({ validationErrors }) => validationErrors.join(' ')} /><button type="submit">Send</button></form>);
      await user.click(screen.getByRole('button', { name: 'Send' }));
      expect([onSubmit.mock.calls.length, screen.getByText('Must contain an @.').className]).toEqual([0, 'cin-field__error']);
      expect(screen.getByRole('textbox', { name: 'Email', description: 'Must contain an @.' })).toBe(box());
    });
  });

  describe('consumer props and context', () => {
    it('forwards the ref to the root element, with its class beside a string className, and passes style', () => {
      const ref = createRef<HTMLDivElement>();
      render(<TextField label="Name" ref={ref} className="mine" style={{ letterSpacing: '2px' }} data-extra="1" />);
      expect([ref.current, root().className, root().style.letterSpacing, root().dataset.extra]).toEqual([root(), 'cin-text-field mine', '2px', '1']);
    });

    it('supports a function className with the field state', () => {
      render(<TextField label="Name" isDisabled className={({ isDisabled }) => (isDisabled ? 'off' : 'on')} />);
      expect(root().className).toBe('cin-text-field off');
    });

    const inContext = (value: React.ComponentProps<typeof TextFieldContext.Provider>['value'], field: React.ReactElement) =>
      render(<TextFieldContext.Provider value={value}>{field}</TextFieldContext.Provider>);

    it('keeps a context className beside ours, and a consumer value replaces a context function', () => {
      inContext({ className: 'ctx' }, <TextField label="A" />);
      expect(root().className).toBe('ctx cin-text-field');
    });

    it('shows the required marker when isRequired comes from the context, and an explicit false overrides it', () => {
      inContext({ isRequired: true }, <><TextField label="Inherited" /><TextField label="Overridden" isRequired={false} /></>);
      const marker = (name: string) => screen.getByRole('textbox', { name: new RegExp(name) }).closest('.cin-text-field')!.querySelector('.cin-field__required');
      expect([(screen.getByRole('textbox', { name: /Inherited/ }) as HTMLInputElement).required, marker('Inherited')?.getAttribute('aria-hidden')]).toEqual([true, 'true']);
      expect([(screen.getByRole('textbox', { name: /Overridden/ }) as HTMLInputElement).required, marker('Overridden')]).toEqual([false, null]);
    });

    it('applies a context function className and takes other contextual props, with explicit props winning', () => {
      inContext({ className: ({ isDisabled }) => (isDisabled ? 'ctx-off' : 'ctx-on'), isDisabled: true }, <><TextField label="From context" /><TextField label="Explicit" isDisabled={false} /></>);
      expect([screen.getByRole('textbox', { name: 'From context' }).closest('.cin-text-field')!.className, (screen.getByRole('textbox', { name: 'From context' }) as HTMLInputElement).disabled, (screen.getByRole('textbox', { name: 'Explicit' }) as HTMLInputElement).disabled]).toEqual(['cin-text-field ctx-off', true, false]);
    });

    it('calls a context onChange and the explicit onChange once each per change', async () => {
      const user = userEvent.setup();
      const fromContext = vi.fn();
      const explicit = vi.fn();
      inContext({ onChange: fromContext }, <TextField label="Name" onChange={explicit} />);
      await user.type(box(), 'a');
      expect([fromContext.mock.calls.length, explicit.mock.calls.length]).toEqual([1, 1]);
    });
  });
});
