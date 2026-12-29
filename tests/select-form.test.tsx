import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState, type ComponentProps, type ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Button, CinemaProvider, Dialog, DialogTrigger, pitlane, Select, SelectItem, TextField } from '../src/index.js';

const items = [<SelectItem key="a" id="soft">Soft</SelectItem>, <SelectItem key="b" id="hard">Hard</SelectItem>];
const trigger = () => document.querySelector<HTMLElement>('.cin-select__trigger')!;
const hidden = () => document.querySelector('select')!;
const choose = async (user: ReturnType<typeof userEvent.setup>, name: string) => {
  await user.click(trigger());
  await user.click(await screen.findByRole('option', { name }));
};
const submitter = (sent: Record<string, FormDataEntryValue>[]) => (event: { preventDefault(): void; currentTarget: HTMLFormElement }) => {
  event.preventDefault();
  sent.push(Object.fromEntries(new FormData(event.currentTarget)));
};
const Form = ({ sent, children }: { sent: Record<string, FormDataEntryValue>[]; children: ReactNode }) => (
  <form onSubmit={submitter(sent)}>{children}<button type="submit">Send</button><button type="reset">Reset</button></form>
);
const Tyre = (props: Partial<ComponentProps<typeof Select>>) => <Select label="Tyre" name="tyre" placeholder="Choose" {...props}>{items}</Select>;

describe('Select forms: native submission', () => {
  it('submits the chosen item id under name, and an empty string when nothing is chosen', async () => {
    const user = userEvent.setup();
    const sent: Record<string, FormDataEntryValue>[] = [];
    render(<Form sent={sent}><Tyre /></Form>);
    await user.click(screen.getByRole('button', { name: 'Send' }));
    await choose(user, 'Hard');
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(sent).toEqual([{ tyre: '' }, { tyre: 'hard' }]);
  });

  it('submits the defaultValue, and passes autoComplete to the native control', async () => {
    const user = userEvent.setup();
    const sent: Record<string, FormDataEntryValue>[] = [];
    render(<Form sent={sent}><Tyre defaultValue="soft" autoComplete="off" /></Form>);
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect([sent, hidden().getAttribute('autocomplete')]).toEqual([[{ tyre: 'soft' }], 'off']);
  });

  it('form associates a Select outside the form with it, and validates against that form', async () => {
    const user = userEvent.setup();
    const sent: Record<string, FormDataEntryValue>[] = [];
    render(
      <>
        <form id="ext" onSubmit={submitter(sent)}><button type="submit">Send</button></form>
        <form id="other" onSubmit={submitter(sent)}><Tyre form="ext" isRequired /></form>
      </>,
    );
    expect(hidden().form?.id).toBe('ext');
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect([sent.length, document.activeElement]).toEqual([0, trigger()]); // the external form is blocked by the empty required Select
    await choose(user, 'Soft');
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(sent).toEqual([{ tyre: 'soft' }]); // it is in the ext form's data, not the wrapping form's
  });

  it('a disabled Select is left out of the data and does not block a required form', async () => {
    const user = userEvent.setup();
    const sent: Record<string, FormDataEntryValue>[] = [];
    render(<Form sent={sent}><Tyre isDisabled isRequired defaultValue="soft" /><TextField label="Driver" name="driver" defaultValue="Ada" /></Form>);
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(sent).toEqual([{ driver: 'Ada' }]);
  });
});

describe('Select forms: reset', () => {
  it('uncontrolled: reset restores the defaultValue, or the placeholder when there was none', async () => {
    const user = userEvent.setup();
    render(<Form sent={[]}><Tyre defaultValue="soft" /><Select label="Fuel" name="fuel" placeholder="Pick">{items}</Select></Form>);
    const [first, second] = document.querySelectorAll<HTMLElement>('.cin-select__trigger');
    await user.click(first!); await user.click(await screen.findByRole('option', { name: 'Hard' }));
    await user.click(second!); await user.click(await screen.findByRole('option', { name: 'Hard' }));
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect([first!.textContent, second!.textContent, [...document.querySelectorAll('select')].map((s) => s.value)]).toEqual(['Soft', expect.stringContaining('Pick'), ['soft', '']]);
  });

  // Measured: reset calls onChange with the value the Select was mounted with; the parent's state stays the single source of truth.
  it('controlled: reset reports the initial value through onChange, and a parent that ignores it keeps its own value', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    function Following() {
      const [value, setValue] = useState<string | null>('soft');
      return <Form sent={[]}><Tyre value={value} onChange={(key) => { onChange(key); setValue(key as string | null); }} /><output>{String(value)}</output></Form>;
    }
    const { unmount } = render(<Following />);
    await choose(user, 'Hard');
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect([screen.getByRole('status').textContent, trigger().textContent, onChange.mock.calls.map((c) => c[0])]).toEqual(['soft', expect.stringContaining('Soft'), ['hard', 'soft']]);
    unmount();
    render(<Form sent={[]}><Tyre value="soft" onChange={() => {}} /></Form>);
    await choose(user, 'Hard');
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(trigger().textContent).toContain('Soft'); // value stays whatever the parent says
  });

  it('controlled: when the parent has moved to a different value, reset reports the mounted value and the parent decides', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    function Parent({ follow }: { follow: boolean }) {
      const [value, setValue] = useState<string | null>('soft');
      return (
        <Form sent={[]}>
          <Tyre value={value} onChange={(key) => { onChange(key); if (follow) setValue(key as string | null); }} />
          <button type="button" onClick={() => setValue('hard')}>Parent sets hard</button>
          <output>{String(value)}</output>
        </Form>
      );
    }
    const { unmount } = render(<Parent follow />);
    await user.click(screen.getByRole('button', { name: 'Parent sets hard' }));
    expect([trigger().textContent, onChange.mock.calls.length]).toEqual([expect.stringContaining('Hard'), 0]); // the parent's change is not reported back
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect([onChange.mock.calls, screen.getByRole('status').textContent, trigger().textContent]).toEqual([[['soft']], 'soft', expect.stringContaining('Soft')]);
    unmount();
    onChange.mockClear();
    render(<Parent follow={false} />);
    await user.click(screen.getByRole('button', { name: 'Parent sets hard' }));
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect([onChange.mock.calls, screen.getByRole('status').textContent, trigger().textContent]).toEqual([[['soft']], 'hard', expect.stringContaining('Hard')]); // a parent that ignores the report keeps its own value
  });
});

describe('Select forms: controlled reset submits what is displayed', () => {
  // The parent changes the value on its own, then the form is reset and submitted: the data must match the trigger in both cases.
  it.each([[true, 'soft', 'Soft'], [false, 'hard', 'Hard']])('parent accepts the reset report: %s', async (follow, submitted, shown) => {
    const user = userEvent.setup();
    const sent: Record<string, FormDataEntryValue>[] = [];
    function Parent() {
      const [value, setValue] = useState<string | null>('soft');
      return (
        <Form sent={sent}>
          <Tyre value={value} onChange={(key) => { if (follow) setValue(key as string | null); }} />
          <button type="button" onClick={() => setValue('hard')}>Parent sets hard</button>
        </Form>
      );
    }
    render(<Parent />);
    await user.click(screen.getByRole('button', { name: 'Parent sets hard' }));
    await user.click(screen.getByRole('button', { name: 'Send' }));
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect([sent, trigger().textContent, hidden().value]).toEqual([[{ tyre: 'hard' }, { tyre: submitted }], expect.stringContaining(shown), submitted]);
  });
});

describe('Select forms: validate and validationBehavior', () => {
  const noHard = (key: unknown) => (key === 'hard' ? 'Hard tyres are not allowed.' : null);

  it('native (the default): a custom validate blocks submission with its message until fixed', async () => {
    const user = userEvent.setup();
    const sent: Record<string, FormDataEntryValue>[] = [];
    render(<Form sent={sent}><Tyre validate={noHard} /></Form>);
    await choose(user, 'Hard');
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect([sent.length, screen.getByText('Hard tyres are not allowed.').closest('.cin-field__error')!.textContent, document.activeElement]).toEqual([0, 'Hard tyres are not allowed.', trigger()]);
    await choose(user, 'Soft');
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect([sent, screen.queryByText('Hard tyres are not allowed.')]).toEqual([[{ tyre: 'soft' }], null]);
  });

  it('native versus aria, by actual submission: an empty required Select blocks in native and submits in aria', async () => {
    const user = userEvent.setup();
    const sent: Record<string, FormDataEntryValue>[] = [];
    const { unmount } = render(<Form sent={sent}><Tyre isRequired validationBehavior="native" /></Form>);
    await user.click(screen.getByRole('button', { name: 'Send' }));
    const native = [sent.length, trigger().hasAttribute('data-invalid'), hidden().required];
    unmount();
    render(<Form sent={sent}><Tyre isRequired validationBehavior="aria" /></Form>);
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect([native, sent, trigger().hasAttribute('data-invalid'), hidden().required]).toEqual([[0, true, true], [{ tyre: '' }], false, false]);
  });

  it('a static isInvalid blocks submission in native mode and only shows the error in aria mode', async () => {
    const user = userEvent.setup();
    const sent: Record<string, FormDataEntryValue>[] = [];
    const { unmount } = render(<Form sent={sent}><Tyre isInvalid errorMessage="Not allowed." defaultValue="soft" validationBehavior="native" /></Form>);
    await user.click(screen.getByRole('button', { name: 'Send' }));
    const native = [sent.length, screen.getByText('Not allowed.') !== null];
    unmount();
    render(<Form sent={sent}><Tyre isInvalid errorMessage="Not allowed." defaultValue="soft" validationBehavior="aria" /></Form>);
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect([native, sent, screen.getByText('Not allowed.') !== null, trigger().hasAttribute('data-invalid')]).toEqual([[0, true], [{ tyre: 'soft' }], true, true]);
  });
});

describe('Select forms: Select and TextField in a Dialog form', () => {
  function DialogForm({ sent }: { sent: Record<string, FormDataEntryValue>[] }) {
    return (
      <DialogTrigger>
        <Button>Open</Button>
        <Dialog title="Pit stop">
          {({ close }) => (
            <form onSubmit={(event) => { submitter(sent)(event); close(); }}>
              <TextField label="Driver" name="driver" isRequired errorMessage="Enter a driver." />
              <Select label="Tyre" name="tyre" isRequired errorMessage="Choose a tyre.">{items}</Select>
              <Button type="submit">Save</Button>
            </form>
          )}
        </Dialog>
      </DialogTrigger>
    );
  }

  it('empty submit blocks and focuses the first invalid field; completing both submits; focus returns to the opener', async () => {
    const user = userEvent.setup();
    const sent: Record<string, FormDataEntryValue>[] = [];
    render(<CinemaProvider theme={pitlane}><DialogForm sent={sent} /></CinemaProvider>);
    await user.click(screen.getByRole('button', { name: 'Open' }));
    const dialog = await screen.findByRole('dialog', { name: 'Pit stop' });
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));
    expect([sent.length, document.activeElement]).toEqual([0, within(dialog).getByRole('textbox', { name: /Driver/ })]);
    expect([within(dialog).getByText('Enter a driver.'), within(dialog).getByText('Choose a tyre.')].length).toBe(2);
    await user.type(within(dialog).getByRole('textbox', { name: /Driver/ }), 'Ada');
    await user.click(within(dialog).getByRole('button', { name: /Tyre/ }));
    await user.click(await screen.findByRole('option', { name: 'Hard' }));
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));
    expect(sent).toEqual([{ driver: 'Ada', tyre: 'hard' }]);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Open' })));
  });

  it('Escape closes the open list first, then the dialog; the invalid Select takes focus when it is the first invalid field', async () => {
    const user = userEvent.setup();
    render(<CinemaProvider theme={pitlane}><DialogForm sent={[]} /></CinemaProvider>);
    await user.click(screen.getByRole('button', { name: 'Open' }));
    const dialog = await screen.findByRole('dialog', { name: 'Pit stop' });
    await user.type(within(dialog).getByRole('textbox', { name: /Driver/ }), 'Ada');
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));
    expect(document.activeElement).toBe(within(dialog).getByRole('button', { name: /Tyre/ }));
    await user.keyboard('{Enter}');
    await screen.findByRole('listbox', { name: 'Tyre' });
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
    expect(screen.getByRole('dialog', { name: 'Pit stop' })).toBe(dialog);
    await waitFor(() => expect(document.activeElement).toBe(within(dialog).getByRole('button', { name: /Tyre/ })));
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Open' })));
  });
});
