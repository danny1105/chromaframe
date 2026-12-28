import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { InputContext } from 'react-aria-components';
import { describe, expect, it, vi } from 'vitest';
import { Input } from '../src/index.js';

const box = () => screen.getByRole('textbox') as HTMLInputElement;
const entries = (form: HTMLFormElement) => [...new FormData(form).entries()].map(([k, v]) => [k, String(v)]);

describe('Input', () => {
  it('is a text box with the component class, the md size and no native size attribute', () => {
    render(<Input aria-label="Name" />);
    expect([box().tagName, box().className, box().dataset.size, box().hasAttribute('size')]).toEqual(['INPUT', 'cin-input', 'md', false]);
  });

  it.each(['sm', 'md', 'lg'] as const)('renders the %s size', (size) => {
    render(<Input aria-label="Name" size={size} />);
    expect(box().dataset.size).toBe(size);
  });

  it('has an accessible name from aria-label, from aria-labelledby or from a label element', () => {
    render(<><Input aria-label="Nickname" /><span id="l">City</span><Input aria-labelledby="l" /><label>Email <Input type="email" /></label></>);
    for (const name of ['Nickname', 'City', 'Email']) expect(screen.getByRole('textbox', { name })).toBeTruthy();
  });

  describe('uncontrolled', () => {
    it('starts from defaultValue, is edited by typing, and reports each change', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<Input aria-label="Name" defaultValue="Ada" onChange={onChange} />);
      await user.type(box(), ' L');
      expect([box().value, onChange.mock.calls.length]).toEqual(['Ada L', 2]);
    });

    it('goes back to its default value on a native form reset', async () => {
      const user = userEvent.setup();
      render(<form><Input aria-label="Name" defaultValue="Ada" /><button type="reset">Reset</button></form>);
      await user.type(box(), ' L');
      await user.click(screen.getByRole('button', { name: 'Reset' }));
      expect(box().value).toBe('Ada');
    });
  });

  describe('controlled', () => {
    function Controlled({ onChange }: { onChange?: (v: string) => void }) {
      const [value, setValue] = useState('a');
      return <><Input aria-label="Name" value={value} onChange={(e) => { onChange?.(e.target.value); setValue(e.target.value.toUpperCase()); }} /><output>{value}</output></>;
    }

    it('shows the value it is given, and the parent decides what a change becomes', async () => {
      const user = userEvent.setup();
      const seen: string[] = [];
      render(<Controlled onChange={(v) => seen.push(v)} />);
      await user.type(box(), 'bc');
      expect([box().value, seen]).toEqual(['ABC', ['ab', 'ABc']]);
    });

    it('stays at the controlled value when the parent does not update it', async () => {
      const user = userEvent.setup();
      render(<Input aria-label="Name" value="fixed" onChange={() => {}} />);
      await user.type(box(), 'x');
      expect(box().value).toBe('fixed');
    });

    it('is not changed by a native form reset: the parent state still decides, and onChange is not called', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<form><Controlled onChange={onChange} /><button type="reset">Reset</button></form>);
      await user.type(box(), 'b');
      onChange.mockClear();
      await user.click(screen.getByRole('button', { name: 'Reset' }));
      expect([box().value, screen.getByRole('status').textContent, onChange.mock.calls.length]).toEqual(['AB', 'AB', 0]);
    });
  });

  it('shows a placeholder', () => {
    render(<Input aria-label="Name" placeholder="Ada" />);
    expect(screen.getByPlaceholderText('Ada')).toBe(box());
  });

  describe('states', () => {
    it('disabled: not editable, not focusable, marked for styling', async () => {
      const user = userEvent.setup();
      render(<Input aria-label="Name" disabled defaultValue="x" />);
      await user.type(box(), 'y');
      await user.tab();
      expect([box().value, box().disabled, box().hasAttribute('data-disabled'), document.activeElement === box()]).toEqual(['x', true, true, false]);
    });

    it('read-only: focusable but not editable, and the styling hook is the native attribute', async () => {
      const user = userEvent.setup();
      render(<Input aria-label="Name" readOnly defaultValue="x" />);
      await user.type(box(), 'y');
      expect([box().value, box().readOnly, box().hasAttribute('readonly'), document.activeElement === box()]).toEqual(['x', true, true, true]);
    });

    it('required: the native required state, which also blocks submitting an empty form', () => {
      render(<form><Input aria-label="Name" required /></form>);
      expect([box().required, document.querySelector('form')!.checkValidity()]).toEqual([true, false]);
    });

    it('inside a disabled fieldset it is natively disabled although React Aria sets no data-disabled', async () => {
      const user = userEvent.setup();
      render(<fieldset disabled><Input aria-label="Name" defaultValue="x" /></fieldset>);
      await user.type(box(), 'y');
      expect([box().matches(':disabled'), box().hasAttribute('data-disabled'), box().value]).toEqual([true, false, 'x']);
    });

    it('invalid: aria-invalid sets the accessible state and the styling attribute', () => {
      const { rerender } = render(<Input aria-label="Name" />);
      expect([box().getAttribute('aria-invalid'), box().hasAttribute('data-invalid')]).toEqual([null, false]);
      rerender(<Input aria-label="Name" aria-invalid="true" />);
      expect([box().getAttribute('aria-invalid'), box().hasAttribute('data-invalid')]).toEqual(['true', true]);
    });

    it('shows hover with data-hovered and keyboard focus with data-focus-visible', async () => {
      const user = userEvent.setup();
      render(<Input aria-label="Name" />);
      await user.hover(box());
      expect(box().hasAttribute('data-hovered')).toBe(true);
      await user.tab();
      expect(box().hasAttribute('data-focus-visible')).toBe(true);
    });
  });

  describe('native forms', () => {
    it('submits its name and current value, and leaves out a disabled input', async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn((e: React.FormEvent<HTMLFormElement>) => e.preventDefault());
      render(<form onSubmit={onSubmit}><Input aria-label="A" name="a" defaultValue="1" /><Input aria-label="B" name="b" disabled defaultValue="2" /><button type="submit">Send</button></form>);
      await user.type(screen.getByRole('textbox', { name: 'A' }), '0');
      expect(entries(document.querySelector('form')!)).toEqual([['a', '10']]);
      await user.click(screen.getByRole('button', { name: 'Send' }));
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });

    it('an empty required input blocks native submission', async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn((e: React.FormEvent<HTMLFormElement>) => e.preventDefault());
      render(<form onSubmit={onSubmit}><Input aria-label="A" name="a" required /><button type="submit">Send</button></form>);
      await user.click(screen.getByRole('button', { name: 'Send' }));
      expect(onSubmit).not.toHaveBeenCalled();
      await user.type(box(), 'x');
      await user.click(screen.getByRole('button', { name: 'Send' }));
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });
  });

  describe('consumer props', () => {
    it('forwards the ref to the input element', () => {
      const ref = createRef<HTMLInputElement>();
      render(<Input aria-label="Name" ref={ref} />);
      expect(ref.current).toBe(box());
    });

    it('keeps its class beside a string className and passes style, type and DOM props', () => {
      render(<Input aria-label="Name" className="mine" style={{ letterSpacing: '2px' }} id="n" type="search" data-extra="1" />);
      const el = screen.getByRole('searchbox') as HTMLInputElement;
      expect([el.className, el.style.letterSpacing, el.id, el.type, el.dataset.extra]).toEqual(['cin-input mine', '2px', 'n', 'search', '1']);
    });

    it('supports function-valued className and style with the component state', async () => {
      const user = userEvent.setup();
      render(<Input aria-label="Name" className={({ isFocused }) => (isFocused ? 'on' : 'off')} style={({ isHovered }) => ({ opacity: isHovered ? 0.5 : 1 })} />);
      expect([box().className, box().style.opacity]).toEqual(['cin-input off', '1']);
      await user.click(box());
      expect(box().className).toBe('cin-input on');
    });
  });

  describe('through InputContext', () => {
    const inContext = (value: React.ComponentProps<typeof InputContext.Provider>['value'], input: React.ReactElement) =>
      render(<InputContext.Provider value={value}>{input}</InputContext.Provider>);

    it('keeps a context string className beside ours, and joins it with a consumer string', () => {
      inContext({ className: 'ctx' }, <><Input aria-label="A" /><Input aria-label="B" className="mine" /></>);
      expect([screen.getByRole('textbox', { name: 'A' }).className, screen.getByRole('textbox', { name: 'B' }).className]).toEqual(['ctx cin-input', 'ctx cin-input mine']);
    });

    it('applies a context function className with the component state, and a consumer value replaces it', () => {
      inContext({ className: ({ isDisabled }) => (isDisabled ? 'ctx-off' : 'ctx-on') }, <><Input aria-label="A" disabled /><Input aria-label="B" className="mine" /></>);
      expect([screen.getByRole('textbox', { name: 'A' }).className, screen.getByRole('textbox', { name: 'B' }).className]).toEqual(['cin-input ctx-off', 'cin-input mine']);
    });

    it('calls a context handler and an explicit handler once each per change, and sets the context ref and the own ref', async () => {
      const user = userEvent.setup();
      const fromContext = vi.fn();
      const explicit = vi.fn();
      const contextRef = createRef<HTMLInputElement>();
      const ownRef = createRef<HTMLInputElement>();
      inContext({ onChange: fromContext, ref: contextRef }, <Input aria-label="Name" ref={ownRef} onChange={explicit} />);
      await user.type(box(), 'a');
      expect([fromContext.mock.calls.length, explicit.mock.calls.length, contextRef.current, ownRef.current]).toEqual([1, 1, box(), box()]);
    });

    it('resolves a named slot from InputContext through the slot prop, with its class, handler and ref', async () => {
      const user = userEvent.setup();
      const onFirst = vi.fn();
      const firstRef = createRef<HTMLInputElement>();
      inContext({ slots: { first: { className: 'one', onChange: onFirst, ref: firstRef }, second: { className: () => 'two' } } }, <><Input aria-label="A" slot="first" /><Input aria-label="B" slot="second" /></>);
      expect([screen.getByRole('textbox', { name: 'A' }).className, screen.getByRole('textbox', { name: 'B' }).className]).toEqual(['one cin-input', 'cin-input two']);
      await user.type(screen.getByRole('textbox', { name: 'A' }), 'x');
      expect([onFirst.mock.calls.length, firstRef.current]).toEqual([1, screen.getByRole('textbox', { name: 'A' })]);
    });

    it('takes other contextual props, and an explicit prop wins', () => {
      inContext({ disabled: true }, <><Input aria-label="From context" /><Input aria-label="Explicit" disabled={false} /></>);
      expect([(screen.getByRole('textbox', { name: 'From context' }) as HTMLInputElement).disabled, (screen.getByRole('textbox', { name: 'Explicit' }) as HTMLInputElement).disabled]).toEqual([true, false]);
    });
  });
});
