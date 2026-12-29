import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Playground } from '../demo/playground.js';
import { sections } from '../demo/sections.js';

const warm = (user: ReturnType<typeof userEvent.setup>) => user.selectOptions(screen.getByRole('combobox'), 'demo-warm'); // Pitlane is first and dark only
const layer = () => document.querySelector<HTMLElement>('[data-cin-layer]')!;
afterEach(() => { location.hash = ''; vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe('playground shell', () => {
  it('renders the first section and the theme and mode controls', () => {
    render(<Playground />);
    expect(screen.getByRole('heading', { level: 2, name: sections[0]!.title })).toBeTruthy();
    expect(screen.getByTestId('effective').textContent).toBe('pitlane / dark');
    expect(screen.getByRole('combobox')).toBeTruthy();
    expect(screen.getByText('Development preview — not production-ready')).toBeTruthy();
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
    expect(light().disabled).toBe(true); // Pitlane is dark only
    await warm(user);
    expect(light().disabled).toBe(false);
    await user.selectOptions(screen.getByRole('combobox'), 'demo-cool');
    expect([light().disabled, (screen.getByRole('button', { name: 'system' }) as HTMLButtonElement).disabled]).toEqual([true, true]);
  });

  it('changes the effective mode from the toolbar', async () => {
    const user = userEvent.setup();
    render(<Playground />);
    await warm(user);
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

  it('follows hash changes after mount, including back and forward', async () => {
    render(<Playground />);
    const current = () => screen.getByRole('link', { current: 'page' }).textContent;
    expect([screen.getByRole('heading', { level: 2 }).textContent, current()]).toEqual(['Theme and tokens', 'Theme and tokens']);
    await act(async () => { location.hash = '#scopes'; window.dispatchEvent(new HashChangeEvent('hashchange')); });
    expect([screen.getByRole('heading', { level: 2 }).textContent, current()]).toEqual(['Nested scopes and modes', 'Nested scopes and modes']);
    await act(async () => { location.hash = '#tokens'; window.dispatchEvent(new HashChangeEvent('hashchange')); }); // what back/forward do
    expect([screen.getByRole('heading', { level: 2 }).textContent, current()]).toEqual(['Theme and tokens', 'Theme and tokens']);
    await act(async () => { location.hash = '#nope'; window.dispatchEvent(new HashChangeEvent('hashchange')); }); // unknown id falls back
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('Theme and tokens');
  });

  describe('computed token readouts in system mode', () => {
    // jsdom has no matchMedia and does not evaluate prefers-color-scheme, so both are stubbed: the page "is dark" when `dark` is set.
    function stubScheme() {
      const state = { dark: false, listeners: new Set<() => void>() };
      vi.stubGlobal('matchMedia', (query: string) => ({
        media: query,
        get matches() { return state.dark; },
        addEventListener: (_: string, fn: () => void) => state.listeners.add(fn),
        removeEventListener: (_: string, fn: () => void) => state.listeners.delete(fn),
      }));
      vi.spyOn(window, 'getComputedStyle').mockImplementation(() => ({ getPropertyValue: (name: string) => (name === '--cin-color-surface-page' ? (state.dark ? 'dark-page' : 'light-page') : '') }) as unknown as CSSStyleDeclaration);
      return { flip: () => act(async () => { state.dark = !state.dark; state.listeners.forEach((fn) => fn()); }), state };
    }
    const readout = () => screen.getByTestId('swatches').querySelector('li small')!.textContent;

    it('refreshes when the OS colour scheme changes, and unsubscribes on unmount', async () => {
      const user = userEvent.setup();
      const { flip, state } = stubScheme();
      const { unmount } = render(<Playground />);
      await warm(user);
      await user.click(screen.getByRole('button', { name: 'system' }));
      expect(readout()).toBe('light-page');
      await flip();
      expect(readout()).toBe('dark-page');
      await flip();
      expect(readout()).toBe('light-page');
      unmount();
      expect(state.listeners.size).toBe(0);
    });

    it('does not listen to the OS while an explicit mode is selected', async () => {
      const user = userEvent.setup();
      const { state } = stubScheme();
      render(<Playground />);
      await warm(user);
      expect(state.listeners.size).toBe(0);
      await user.click(screen.getByRole('button', { name: 'system' }));
      expect(state.listeners.size).toBe(1);
      await user.click(screen.getByRole('button', { name: 'dark' }));
      expect(state.listeners.size).toBe(0);
    });
  });

  it('opens on Pitlane and shows the real Typography components inside its scope', () => {
    location.hash = '#typography';
    const { container } = render(<Playground />);
    expect(container.querySelector<HTMLElement>('[data-cin-theme]')!.dataset.cinTheme).toBe('pitlane');
    const h1 = screen.getByRole('heading', { level: 1, name: 'Heading level 1' });
    expect([h1.className, h1.tagName, screen.getByText('Secondary text, for supporting detail.').dataset.variant]).toEqual(['cin-heading', 'H1', 'secondary']);
  });

  it('shows every Button variant and size, works live, and keeps them through a theme switch', async () => {
    const user = userEvent.setup();
    location.hash = '#button';
    render(<Playground />);
    const combos = (name: RegExp) => screen.getAllByRole('button', { name }).map((b) => `${b.dataset.variant}/${b.dataset.size}`).sort();
    expect(combos(/^(primary|neutral|danger) (sm|md|lg)$/)).toEqual(['danger/lg', 'danger/md', 'danger/sm', 'neutral/lg', 'neutral/md', 'neutral/sm', 'primary/lg', 'primary/md', 'primary/sm']);
    expect(screen.getAllByRole('button', { name: /disabled$/ }).every((b) => (b as HTMLButtonElement).disabled)).toBe(true);
    await user.click(screen.getByRole('button', { name: 'primary' }));
    expect(screen.getByTestId('presses').textContent).toBe('pressed 1 times');
    await user.click(screen.getByRole('checkbox', { name: /disable these/ }));
    expect((screen.getByRole('button', { name: 'primary' }) as HTMLButtonElement).disabled).toBe(true);
    await user.click(screen.getByRole('button', { name: 'Submit' }));
    expect(screen.getByTestId('submits').textContent).toBe('submitted 1 times');
    await user.selectOptions(screen.getByRole('combobox'), 'demo-cool');
    expect([layer().dataset.cinTheme, screen.getAllByRole('button', { name: /^(primary|neutral|danger) (sm|md|lg)$/ }).length]).toEqual(['demo-cool', 9]);
    expect(screen.getByRole('button', { name: 'Discard changes' }).dataset.variant).toBe('danger');
  });

  it('shows every Input size and state with an accessible name, and the examples work', async () => {
    const user = userEvent.setup();
    location.hash = '#input';
    render(<Playground />);
    const named = (name: string) => screen.getByRole('textbox', { name }) as HTMLInputElement;
    expect(['Size sm', 'Size md', 'Size lg'].map((n) => named(n).dataset.size)).toEqual(['sm', 'md', 'lg']);
    expect(named('In a disabled fieldset').matches(':disabled')).toBe(true);
    expect([named('Required').required, named('Read-only').readOnly, named('Disabled').disabled, named('Invalid').getAttribute('aria-invalid')]).toEqual([true, true, true, 'true']);
    expect(screen.getAllByRole('textbox').every((el) => el.className.startsWith('cin-input'))).toBe(true);
    await user.type(named('Name'), ' L');
    expect(screen.getByTestId('echo').textContent).toBe('value: Ada L');
    await user.type(named('Title'), ' 2');
    await user.click(screen.getByRole('button', { name: 'Submit' }));
    expect(screen.getByTestId('sent').textContent).toBe('submitted {"title":"Draft 2"}');
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(named('Title').value).toBe('Draft');
    await user.selectOptions(screen.getByRole('combobox'), 'demo-cool');
    expect([layer().dataset.cinTheme, screen.getAllByRole('textbox').length]).toEqual(['demo-cool', 12]);
  });

  it('shows TextField examples with accessible names, descriptions and errors, and validates in the form', async () => {
    const user = userEvent.setup();
    location.hash = '#text-field';
    render(<Playground />);
    const named = (name: string | RegExp) => screen.getByRole('textbox', { name }) as HTMLInputElement;
    expect(['Size sm', 'Size md', 'Size lg'].map((n) => named(n).dataset.size)).toEqual(['sm', 'md', 'lg']);
    expect(screen.getByRole('textbox', { name: 'With a description', description: 'Shown under the field.' })).toBeTruthy();
    expect(screen.getByRole('textbox', { name: 'Invalid', description: /Enter a valid value\./ }).getAttribute('aria-invalid')).toBe('true');
    await user.type(named('Display name'), ' L');
    expect(screen.getByTestId('echo').textContent).toBe('value: Ada L');
    await user.click(screen.getByRole('button', { name: 'Submit' }));
    expect(screen.getByTestId('sent').textContent).toBe('not submitted'); // required fields are empty
    await user.type(named('Full name'), 'Grace');
    await user.type(screen.getByRole('textbox', { name: 'Email' }), 'grace@example.test');
    await user.click(screen.getByRole('button', { name: 'Submit' }));
    expect(screen.getByTestId('sent').textContent).toBe('submitted {"name":"Grace","email":"grace@example.test"}');
    await user.selectOptions(screen.getByRole('combobox'), 'demo-cool');
    expect(layer().dataset.cinTheme).toBe('demo-cool');
  });

  it('section ids are unique and never collide with the lab hash', () => {
    const ids = sections.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.some((id) => id.startsWith('lab'))).toBe(false);
  });
});

describe('Tooltip playground', () => {
  it('shows tooltips on focus, names the icon-only trigger by aria-label, and controls one from state', async () => {
    const user = userEvent.setup();
    location.hash = '#tooltip';
    render(<Playground />);
    expect(screen.getByRole('button', { name: 'Settings' })).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Toggle' }));
    expect([screen.getByRole('tooltip').textContent, screen.getByTestId('tip-state').textContent]).toEqual(['Open', 'state: open']);
    await user.click(screen.getByRole('button', { name: 'Toggle' }));
    expect(screen.queryByRole('tooltip')).toBeNull();
    screen.getByRole('button', { name: 'Settings' }).focus();
    await user.tab({ shift: true });
    await user.tab();
    expect(screen.getByRole('button', { name: 'Settings', description: 'Open settings' })).toBeTruthy();
  });
});

describe('Dialog playground', () => {
  it('opens dialogs with titles and descriptions, controls one from state, and confirms and submits using only the public API', async () => {
    const user = userEvent.setup();
    location.hash = '#dialog';
    render(<Playground />);
    await user.click(screen.getByRole('button', { name: 'Basic' }));
    expect(await screen.findByRole('dialog', { name: 'Basic dialog', description: /Escape or Close/ })).toBeTruthy();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await user.click(screen.getByRole('button', { name: 'Open from state' }));
    expect([(await screen.findByRole('dialog', { name: 'Controlled' })) !== null, screen.getByTestId('dialog-state').textContent]).toEqual([true, 'state: open']);
    await user.click(screen.getByRole('button', { name: 'Done' }));
    await waitFor(() => expect(screen.getByTestId('dialog-state').textContent).toBe('state: closed'));
    await user.click(screen.getByRole('button', { name: 'Delete project' }));
    await user.click(await screen.findByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(screen.getByTestId('dialog-result').textContent).toBe('deleted'));
    await user.click(screen.getByRole('button', { name: 'Rename' }));
    await user.click(await screen.findByRole('button', { name: 'Save' }));
    expect(screen.getByRole('dialog', { name: 'Rename project' })).toBeTruthy(); // the required field blocks the submit
    await user.type(screen.getByRole('textbox', { name: /Project name/ }), 'Apollo');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(screen.getByTestId('dialog-result').textContent).toBe('saved Apollo'));
  });
});

describe('Dialog integration playground', () => {
  it('has a dialog with a tooltip, a held-open tooltip and a clipped trigger, using only the public API', async () => {
    const user = userEvent.setup();
    location.hash = '#dialog';
    render(<Playground />);
    await user.click(screen.getByRole('button', { name: 'Pin a tooltip' }));
    expect(screen.getByRole('tooltip').textContent).toBe('Held open by state');
    await user.click(screen.getByRole('button', { name: 'Hold a tooltip' }));
    expect(screen.getAllByRole('tooltip').map((t) => t.textContent)).toContain('Held open, close ignored');
    await user.click(screen.getByRole('button', { name: 'Clipped trigger' }));
    expect(await screen.findByRole('dialog', { name: 'Not clipped' })).toBeTruthy();
  });
});


describe('Select playground', () => {
  it('shows three sizes of select, using only the public API', async () => {
    location.hash = '#select';
    render(<Playground />);
    await userEvent.setup().click(screen.getByRole('button', { name: /Size lg/ }));
    expect((await screen.findAllByRole('option')).map((o) => o.textContent)).toEqual(['Alpha', 'Bravo']);
  });

  it('has states, a controlled select with Clear, edge cases and a select inside a dialog', async () => {
    const user = userEvent.setup();
    location.hash = '#select';
    render(<Playground />);
    expect(screen.getByRole('button', { name: /Disabled select/ }).hasAttribute('disabled')).toBe(true);
    await user.click(screen.getByRole('button', { name: /Pit stop|Choose a stop|Pit lane/ }));
    await user.click(await screen.findByRole('option', { name: 'Garage' }));
    await waitFor(() => expect(screen.getByTestId('select-echo').textContent).toBe('value garage'));
    await user.click(screen.getByRole('button', { name: 'Clear' }));
    expect(screen.getByTestId('select-echo').textContent).toBe('no value');
    await user.click(screen.getByRole('button', { name: 'Open dialog with a Select' }));
    await user.click(within(await screen.findByRole('dialog', { name: 'Choose a tyre' })).getByRole('button', { name: /Tyre compound/ }));
    expect((await screen.findAllByRole('option')).map((o) => o.textContent)).toEqual(['Soft', 'Medium', 'Hard']);
  });

  it('has labelled Select fields: an empty required one blocks the example form, then submits once chosen', async () => {
    const user = userEvent.setup();
    location.hash = '#select';
    render(<Playground />);
    expect(screen.getByText('This mix is not allowed.')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect([screen.getByTestId('select-sent').textContent, (await screen.findAllByText('Choose a compound.')).length]).toEqual(['not sent', 1]);
    await user.click(screen.getByRole('button', { name: /Tyre compound/ }));
    await user.click(await screen.findByRole('option', { name: 'Medium' }));
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(screen.getByTestId('select-sent').textContent).toBe('sent');
  });

  it('has a Select and TextField form in a dialog: empty submit is blocked, a complete one saves and closes', async () => {
    const user = userEvent.setup();
    location.hash = '#select';
    render(<Playground />);
    await user.click(screen.getByRole('button', { name: 'Open dialog form' }));
    const dialog = await screen.findByRole('dialog', { name: 'Plan a stop' });
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));
    expect([screen.getByTestId('select-stop').textContent, within(dialog).getByText('Choose a tyre.') !== null]).toEqual(['no stop saved', true]);
    await user.type(within(dialog).getByRole('textbox', { name: /Driver/ }), 'Ada');
    await user.click(within(dialog).getByRole('button', { name: /Tyre/ }));
    await user.click(await screen.findByRole('option', { name: 'Hard' }));
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(screen.getByTestId('select-stop').textContent).toBe('saved Ada on hard'));
  });
});
