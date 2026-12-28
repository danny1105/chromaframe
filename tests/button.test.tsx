import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { ButtonContext } from 'react-aria-components';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '../src/index.js';

describe('Button', () => {
  it('is a button with the component class, the primary variant, the md size and type button', () => {
    render(<Button>Save</Button>);
    const el = screen.getByRole('button', { name: 'Save' });
    expect([el.tagName, el.className, el.dataset.variant, el.dataset.size, el.getAttribute('type')]).toEqual(['BUTTON', 'cin-button', 'primary', 'md', 'button']);
  });

  it.each(['primary', 'neutral', 'danger'] as const)('renders the %s variant', (variant) => {
    render(<Button variant={variant}>x</Button>);
    expect(screen.getByRole('button').dataset.variant).toBe(variant);
  });

  it.each(['sm', 'md', 'lg'] as const)('renders the %s size', (size) => {
    render(<Button size={size}>x</Button>);
    expect(screen.getByRole('button').dataset.size).toBe(size);
  });

  it('takes its accessible name from its content or from aria-label', () => {
    render(<><Button>Delete draft</Button><Button aria-label="Close">×</Button></>);
    expect(screen.getByRole('button', { name: 'Delete draft' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Close' })).toBeTruthy();
  });

  it('activates with the mouse, Enter and Space', async () => {
    const user = userEvent.setup();
    const onPress = vi.fn();
    render(<Button onPress={onPress}>Go</Button>);
    await user.click(screen.getByRole('button'));
    expect(onPress).toHaveBeenCalledTimes(1);
    screen.getByRole('button').focus();
    await user.keyboard('{Enter}');
    expect(onPress).toHaveBeenCalledTimes(2);
    await user.keyboard(' ');
    expect(onPress).toHaveBeenCalledTimes(3);
  });

  it('shows keyboard focus with data-focus-visible, and not after a mouse click', async () => {
    const user = userEvent.setup();
    render(<Button>Go</Button>);
    const el = screen.getByRole('button');
    await user.tab();
    expect(el.hasAttribute('data-focus-visible')).toBe(true);
    el.blur();
    await user.click(el);
    expect(el.hasAttribute('data-focus-visible')).toBe(false);
  });

  it('shows hover and pressed state attributes', async () => {
    const user = userEvent.setup();
    render(<Button>Go</Button>);
    const el = screen.getByRole('button');
    await user.hover(el);
    expect(el.hasAttribute('data-hovered')).toBe(true);
    await user.pointer({ keys: '[MouseLeft>]', target: el });
    expect(el.hasAttribute('data-pressed')).toBe(true);
    await user.pointer({ keys: '[/MouseLeft]' });
    expect(el.hasAttribute('data-pressed')).toBe(false);
  });

  it('does nothing when disabled: not pressable, not focusable, marked for styling', async () => {
    const user = userEvent.setup();
    const onPress = vi.fn();
    render(<Button isDisabled onPress={onPress}>Go</Button>);
    const el = screen.getByRole('button') as HTMLButtonElement;
    await user.click(el);
    await user.tab();
    await user.keyboard('{Enter}');
    expect([onPress.mock.calls.length, el.disabled, el.hasAttribute('data-disabled'), document.activeElement === el]).toEqual([0, true, true, false]);
  });

  describe('forms', () => {
    it('a submit button submits its form once, and its name and value are in the submitted data', async () => {
      const user = userEvent.setup();
      const sent: Array<[string, string]> = [];
      const onSubmit = vi.fn((e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const submitter = (e.nativeEvent as SubmitEvent).submitter;
        sent.push(...[...new FormData(e.currentTarget, submitter).entries()].map(([k, v]) => [k, String(v)] as [string, string]));
      });
      render(
        <form onSubmit={onSubmit}>
          <input name="title" defaultValue="Draft" aria-label="Title" />
          <Button type="submit" name="intent" value="save">Save</Button>
          <Button type="submit" name="intent" value="publish">Publish</Button>
        </form>,
      );
      await user.click(screen.getByRole('button', { name: 'Save' }));
      expect([onSubmit.mock.calls.length, sent]).toEqual([1, [['title', 'Draft'], ['intent', 'save']]]); // only the pressed button's pair
    });

    it('a reset button restores a real field to its default value', async () => {
      const user = userEvent.setup();
      render(
        <form>
          <input defaultValue="Draft" aria-label="Title" />
          <Button type="reset" variant="neutral">Reset</Button>
        </form>,
      );
      const field = screen.getByRole('textbox', { name: 'Title' }) as HTMLInputElement;
      await user.type(field, ' edited');
      expect(field.value).toBe('Draft edited');
      await user.click(screen.getByRole('button', { name: 'Reset' }));
      expect(field.value).toBe('Draft');
    });

    it('submits from the keyboard, and a default button does not submit', async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn((e: React.FormEvent<HTMLFormElement>) => e.preventDefault());
      render(<form onSubmit={onSubmit}><Button type="submit">Send</Button><Button>Plain</Button></form>);
      await user.click(screen.getByRole('button', { name: 'Plain' }));
      expect(onSubmit).not.toHaveBeenCalled();
      screen.getByRole('button', { name: 'Send' }).focus();
      await user.keyboard('{Enter}');
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });

    it('a disabled submit button does not submit', async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn((e: React.FormEvent<HTMLFormElement>) => e.preventDefault());
      render(<form onSubmit={onSubmit}><Button type="submit" isDisabled>Send</Button></form>);
      await user.click(screen.getByRole('button'));
      expect(onSubmit).not.toHaveBeenCalled();
    });

    it('can belong to a form elsewhere through the form attribute', async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn((e: React.FormEvent<HTMLFormElement>) => e.preventDefault());
      render(<><form id="f" onSubmit={onSubmit} /><Button type="submit" form="f">Send</Button></>);
      await user.click(screen.getByRole('button'));
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });
  });

  describe('consumer props', () => {
    it('forwards the ref to the button element', () => {
      const ref = createRef<HTMLButtonElement>();
      render(<Button ref={ref}>x</Button>);
      expect(ref.current).toBe(screen.getByRole('button'));
    });

    it('keeps its class beside a string className, and passes style and DOM props', () => {
      render(<Button className="mine" style={{ letterSpacing: '2px' }} id="b" data-extra="1">x</Button>);
      const el = screen.getByRole('button');
      expect([el.className, el.style.letterSpacing, el.id, el.dataset.extra]).toEqual(['cin-button mine', '2px', 'b', '1']);
    });

    it('supports function-valued className, style and children with the component state', async () => {
      const user = userEvent.setup();
      render(
        <Button
          className={({ isPressed, isDisabled }) => (isDisabled ? 'off' : isPressed ? 'down' : 'up')}
          style={({ isHovered }) => ({ opacity: isHovered ? 0.5 : 1 })}
        >
          {({ isHovered }) => (isHovered ? 'hovering' : 'idle')}
        </Button>,
      );
      const el = screen.getByRole('button');
      expect([el.className, el.style.opacity, el.textContent]).toEqual(['cin-button up', '1', 'idle']);
      await user.hover(el);
      expect([el.className, el.style.opacity, el.textContent]).toEqual(['cin-button up', '0.5', 'hovering']);
    });

    describe('className through ButtonContext', () => {
      const inContext = (context: React.ComponentProps<typeof ButtonContext.Provider>['value'], button: React.ReactElement) =>
        render(<ButtonContext.Provider value={context}>{button}</ButtonContext.Provider>);

      it('keeps a context string className and our class', () => {
        inContext({ className: 'ctx' }, <Button>x</Button>);
        expect(screen.getByRole('button').className.split(' ').sort()).toEqual(['cin-button', 'ctx']);
      });

      it('applies a context function className, with the component state, beside our class', () => {
        inContext({ className: ({ isDisabled }) => (isDisabled ? 'ctx-off' : 'ctx-on') }, <><Button>on</Button><Button isDisabled>off</Button></>);
        expect(screen.getByRole('button', { name: 'on' }).className.split(' ').sort()).toEqual(['cin-button', 'ctx-on']);
        expect(screen.getByRole('button', { name: 'off' }).className.split(' ').sort()).toEqual(['cin-button', 'ctx-off']);
      });

      it('joins a context string and a consumer string, with the context first', () => {
        inContext({ className: 'ctx' }, <Button className="mine">x</Button>);
        expect(screen.getByRole('button').className).toBe('ctx cin-button mine');
      });

      it('lets a consumer string or function replace a context value, as React Aria does, keeping our class', () => {
        inContext({ className: () => 'ctx-fn' }, <><Button className="mine">s</Button><Button className={() => 'mine-fn'}>f</Button></>);
        expect([screen.getByRole('button', { name: 's' }).className, screen.getByRole('button', { name: 'f' }).className]).toEqual(['cin-button mine', 'cin-button mine-fn']);
      });

      it('chains context and explicit onPress handlers and merges context and own refs', async () => {
        const user = userEvent.setup();
        const fromContext = vi.fn();
        const explicit = vi.fn();
        const contextRef = createRef<HTMLButtonElement>();
        const ownRef = createRef<HTMLButtonElement>();
        inContext({ onPress: fromContext, ref: contextRef }, <Button ref={ownRef} onPress={explicit}>x</Button>);
        await user.click(screen.getByRole('button'));
        expect([fromContext.mock.calls.length, explicit.mock.calls.length, contextRef.current, ownRef.current]).toEqual([1, 1, screen.getByRole('button'), screen.getByRole('button')]);
      });
    });

    it('takes contextual props from ButtonContext, and an explicit prop still wins', () => {
      render(
        <ButtonContext.Provider value={{ isDisabled: true }}>
          <Button>From context</Button>
          <Button isDisabled={false}>Explicit</Button>
        </ButtonContext.Provider>,
      );
      expect((screen.getByRole('button', { name: 'From context' }) as HTMLButtonElement).disabled).toBe(true);
      expect((screen.getByRole('button', { name: 'Explicit' }) as HTMLButtonElement).disabled).toBe(false);
    });
  });
});
