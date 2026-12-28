import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Button, CinemaProvider, pitlane, Tooltip, TooltipTrigger } from '../src/index.js';

// Timing tests. React Aria keeps tooltip warm-up state at module level, so these run in their own file under fake timers and the
// cooldown is run out after each test. userEvent hangs under fake timers here (Testing Library only advances Jest's timers), so the
// pointer events are dispatched directly. jsdom checks the timing logic only; real pointer timing is not verified here.
const enter = (el: HTMLElement) => { fireEvent.pointerMove(document.body, { pointerType: 'mouse' }); fireEvent.pointerEnter(el, { pointerType: 'mouse' }); fireEvent.pointerOver(el, { pointerType: 'mouse' }); };
const leave = (el: HTMLElement) => { fireEvent.pointerOut(el, { pointerType: 'mouse' }); fireEvent.pointerLeave(el, { pointerType: 'mouse' }); };
const tips = () => screen.queryAllByRole('tooltip').map((t) => t.textContent);
const wait = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });
const button = (name: string) => screen.getByRole('button', { name });

beforeEach(() => vi.useFakeTimers());
afterEach(() => { wait(5000); vi.useRealTimers(); });

describe('Tooltip timing', () => {
  it('honours the opening and closing delays', () => {
    render(<CinemaProvider theme={pitlane}><TooltipTrigger delay={700} closeDelay={300}><Button>Save</Button><Tooltip>Saves</Tooltip></TooltipTrigger></CinemaProvider>);
    enter(button('Save'));
    wait(699);
    expect(tips()).toEqual([]);
    wait(1);
    expect(tips()).toEqual(['Saves']);
    leave(button('Save'));
    wait(299);
    expect(tips()).toEqual(['Saves']);
    wait(1);
    expect(tips()).toEqual([]);
  });

  it('moving between triggers closes the previous tooltip at once, leaving exactly one open', () => {
    render(
      <CinemaProvider theme={pitlane}>
        <TooltipTrigger delay={500} closeDelay={500}><Button>One</Button><Tooltip>First tip</Tooltip></TooltipTrigger>
        <TooltipTrigger delay={500} closeDelay={500}><Button>Two</Button><Tooltip>Second tip</Tooltip></TooltipTrigger>
      </CinemaProvider>,
    );
    enter(button('One'));
    wait(500);
    expect(tips()).toEqual(['First tip']);
    leave(button('One'));
    enter(button('Two'));
    wait(0);
    expect(tips()).toEqual(['Second tip']); // opened without the delay (warm-up); the first did not wait out its close delay
    expect(button('One').hasAttribute('aria-describedby')).toBe(false);
    leave(button('Two'));
    enter(button('One'));
    wait(0);
    expect(tips()).toEqual(['First tip']);
  });
});
