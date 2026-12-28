import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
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
  it('defaults to level 3 like React Aria, with the size that suits the level', () => {
    render(<Heading>Title</Heading>);
    const el = screen.getByRole('heading', { level: 3, name: 'Title' });
    expect([el.className, el.dataset.size]).toEqual(['cin-heading', 'xl']);
  });

  it.each([[1, '3xl'], [2, '2xl'], [3, 'xl'], [4, 'lg'], [5, 'md'], [6, 'md']] as const)('level %i gets size %s', (level, size) => {
    render(<Heading level={level}>h</Heading>);
    expect(screen.getByRole('heading', { level }).dataset.size).toBe(size);
  });

  it('lets the visual size differ from the level without changing the outline', () => {
    render(<Heading level={2} size="md">Small but h2</Heading>);
    const el = screen.getByRole('heading', { level: 2 });
    expect([el.tagName, el.dataset.size]).toEqual(['H2', 'md']);
  });

  it('keeps its own class beside the consumer class, passes style and props, and forwards the ref', () => {
    const ref = createRef<HTMLHeadingElement>();
    render(<Heading ref={ref} className="mine" style={{ color: 'red' }} id="h">t</Heading>);
    const el = screen.getByRole('heading');
    expect([el.className, el.style.color, el.id, ref.current]).toEqual(['cin-heading mine', 'red', 'h', el]);
  });
});
