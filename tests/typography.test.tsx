import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { HeadingContext } from 'react-aria-components';
import { describe, expect, it } from 'vitest';
import { Heading, Text } from '../src/index.js';

describe('Text', () => {
  it('renders a span with the component class and the default variant and size', () => {
    render(<Text>hello</Text>);
    const el = screen.getByText('hello');
    expect([el.tagName, el.className, el.dataset.variant, el.dataset.size]).toEqual(['SPAN', 'cin-text', 'primary', 'md']);
  });

  it('takes variant, size and another element, and passes React Aria and DOM props through', () => {
    render(<Text elementType="p" variant="secondary" size="sm" id="x" aria-label="note">quiet</Text>);
    const el = screen.getByText('quiet');
    expect([el.tagName, el.dataset.variant, el.dataset.size, el.id, el.getAttribute('aria-label')]).toEqual(['P', 'secondary', 'sm', 'x', 'note']);
  });

  it('keeps its own class beside the consumer class, passes style, and forwards the ref', () => {
    const ref = createRef<HTMLElement>();
    render(<Text ref={ref} className="mine" style={{ letterSpacing: '2px' }}>t</Text>);
    const el = screen.getByText('t');
    expect([el.className, el.style.letterSpacing, ref.current]).toEqual(['cin-text mine', '2px', el]);
  });
});

describe('Heading', () => {
  it('defaults to level 3 like React Aria and sets no explicit size (CSS sizes it from the element)', () => {
    render(<Heading>Title</Heading>);
    const el = screen.getByRole('heading', { level: 3, name: 'Title' });
    expect([el.className, el.dataset.size]).toEqual(['cin-heading', undefined]);
  });

  it.each([1, 2, 3, 4, 5, 6] as const)('level %i renders the matching element', (level) => {
    render(<Heading level={level}>h</Heading>);
    expect(screen.getByRole('heading', { level }).tagName).toBe(`H${level}`);
  });

  it('lets the visual size differ from the level without changing the outline', () => {
    render(<Heading level={2} size="md">Small but h2</Heading>);
    const el = screen.getByRole('heading', { level: 2 });
    expect([el.tagName, el.dataset.size]).toEqual(['H2', 'md']);
  });

  it('takes its level from HeadingContext when the consumer gives none, and an explicit level still wins', () => {
    render(
      <HeadingContext.Provider value={{ level: 2 }}>
        <Heading>From context</Heading>
        <Heading level={4}>Explicit</Heading>
      </HeadingContext.Provider>,
    );
    expect(screen.getByRole('heading', { name: 'From context' }).tagName).toBe('H2'); // its size comes from the h2 rule, not from a prop
    expect(screen.getByRole('heading', { name: 'From context' }).dataset.size).toBeUndefined();
    expect(screen.getByRole('heading', { name: 'Explicit' }).tagName).toBe('H4');
  });

  it('keeps its own class beside the consumer class, passes style and props, and forwards the ref', () => {
    const ref = createRef<HTMLHeadingElement>();
    render(<Heading ref={ref} className="mine" style={{ color: 'red' }} id="h">t</Heading>);
    const el = screen.getByRole('heading');
    expect([el.className, el.style.color, el.id, ref.current]).toEqual(['cin-heading mine', 'red', 'h', el]);
  });
});
