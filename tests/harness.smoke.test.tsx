import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';

// Proves the harness only: JSX transform, jsdom, React rendering, and user events.
function Counter() {
  const [count, setCount] = useState(0);
  return (
    <button type="button" onClick={() => setCount(count + 1)}>
      count {count}
    </button>
  );
}

describe('component test harness', () => {
  it('renders React into jsdom and handles a click', async () => {
    render(<Counter />);
    await userEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('button').textContent).toBe('count 1');
  });

  it('cleans up between tests', () => {
    expect(document.body.querySelectorAll('button').length).toBe(0);
  });
});
