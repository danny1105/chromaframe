import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { Playground } from '../demo/playground.js';
import { sections } from '../demo/sections.js';

const layer = () => document.querySelector<HTMLElement>('[data-cin-layer]')!;
afterEach(() => { location.hash = ''; });

describe('playground shell', () => {
  it('renders the first section and the theme and mode controls', () => {
    render(<Playground />);
    expect(screen.getByRole('heading', { level: 2, name: sections[0]!.title })).toBeTruthy();
    expect(screen.getByTestId('effective').textContent).toBe('demo-warm / light');
    expect(screen.getByRole('combobox')).toBeTruthy();
  });

  it('switches theme and keeps one layer that follows it', async () => {
    const user = userEvent.setup();
    render(<Playground />);
    const first = layer();
    await user.selectOptions(screen.getByRole('combobox'), 'demo-cool');
    expect(screen.getByTestId('effective').textContent).toBe('demo-cool / dark');
    expect([document.querySelectorAll('[data-cin-layer]').length, layer(), layer().dataset.cinTheme]).toEqual([1, first, 'demo-cool']);
  });

  it('disables modes the theme does not support, and allows them for a theme that does', async () => {
    const user = userEvent.setup();
    render(<Playground />);
    const light = () => screen.getByRole('button', { name: 'light' }) as HTMLButtonElement;
    expect(light().disabled).toBe(false);
    await user.selectOptions(screen.getByRole('combobox'), 'demo-cool');
    expect([light().disabled, (screen.getByRole('button', { name: 'system' }) as HTMLButtonElement).disabled]).toEqual([true, true]);
  });

  it('changes the effective mode from the toolbar', async () => {
    const user = userEvent.setup();
    render(<Playground />);
    await user.click(screen.getByRole('button', { name: 'dark' }));
    expect(screen.getByTestId('effective').textContent).toBe('demo-warm / dark');
    expect(screen.getByRole('button', { name: 'dark' }).getAttribute('aria-pressed')).toBe('true');
  });

  it('selects a section from the URL hash and marks it current', async () => {
    location.hash = '#scopes';
    render(<Playground />);
    expect(screen.getByRole('heading', { level: 2, name: 'Nested scopes and modes' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Nested scopes and modes' }).getAttribute('aria-current')).toBe('page');
  });

  it('section ids are unique and never collide with the lab hash', () => {
    const ids = sections.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.some((id) => id.startsWith('lab'))).toBe(false);
  });
});
