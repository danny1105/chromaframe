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
    it('a submit button submits its form once, with its name and value', async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn((e: React.FormEvent<HTMLFormElement>) => e.preventDefault());
      render(<form onSubmit={onSubmit}><Button type="submit" name="intent" value="save">Save</Button></form>);
      const el = screen.getByRole('button') as HTMLButtonElement;
      await user.click(el);
      expect([onSubmit.mock.calls.length, el.type, el.name, el.value]).toEqual([1, 'submit', 'intent', 'save']);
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

    it('gives the function className the disabled state', () => {
      render(<Button isDisabled className={({ isDisabled }) => (isDisabled ? 'off' : 'on')}>x</Button>);
      expect(screen.getByRole('button').className).toBe('cin-button off');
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
