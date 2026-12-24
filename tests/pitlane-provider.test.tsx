import { render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CinemaProvider, pitlane, useCinema } from '../src/index.js';

afterEach(() => vi.restoreAllMocks());

describe('Pitlane through the provider', () => {
  it('scopes as pitlane in dark mode', () => {
    const { container } = render(<CinemaProvider theme={pitlane}>x</CinemaProvider>);
    const scope = container.querySelector<HTMLElement>('[data-cin-theme]')!;
    expect([scope.dataset.cinTheme, scope.dataset.cinMode, document.querySelector<HTMLElement>('[data-cin-layer]')!.dataset.cinTheme]).toEqual(['pitlane', 'dark', 'pitlane']);
  });

  it('a light request on this dark-only theme is reported to onModeChange but the theme stays dark', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const onModeChange = vi.fn();
    let setMode!: (mode: 'light') => void;
    function Probe() {
      const cinema = useCinema();
      setMode = cinema.setMode;
      return <span data-testid="mode">{cinema.mode}</span>;
    }
    const { getByTestId } = render(<CinemaProvider theme={pitlane} onModeChange={onModeChange}><Probe /></CinemaProvider>);
    setMode('light'); // the consumer's request is passed on; the theme still resolves to a mode it supports
    expect(onModeChange).toHaveBeenCalledWith('light');
    expect(getByTestId('mode').textContent).toBe('dark');
  });
});
