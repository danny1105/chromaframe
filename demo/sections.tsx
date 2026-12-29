import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Button, CinemaProvider, Dialog, DialogTrigger, Heading, Input, Select, SelectItem, Text, TextField, Tooltip, TooltipTrigger, useCinema, type Mode } from '../src/index.js';
import { playgroundThemes } from './themes.js';

// One entry per playground section. Component PRs add theirs here, using only the public entry point.
export interface Section {
  readonly id: string; // a URL hash; ids starting with "lab" are reserved for the layer lab
  readonly title: string;
  readonly render: () => ReactNode;
}

const swatches = [
  'color-surface-page', 'color-surface-raised', 'color-surface-overlay', 'color-surface-field', 'color-surface-inverse',
  'color-text-primary', 'color-text-secondary', 'color-border-default', 'color-border-strong', 'color-action-primary-bg',
  'color-action-neutral-bg', 'color-status-danger-text', 'color-focus-ring', 'color-item-selected-bg',
];

function Tokens() {
  const { theme, mode } = useCinema();
  const ref = useRef<HTMLUListElement>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  // In "system" mode the provider leaves the choice to CSS, so the mode value never changes when the OS scheme does. Re-read the
  // computed values on that change. Playground only: the provider's CSS-based system mode is untouched.
  const [scheme, setScheme] = useState(0);
  useEffect(() => {
    if (mode !== 'system' || typeof matchMedia !== 'function') return;
    const query = matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => setScheme((n) => n + 1);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, [mode]);
  useLayoutEffect(() => {
    const style = getComputedStyle(ref.current!);
    setValues(Object.fromEntries(swatches.map((name) => [name, style.getPropertyValue(`--cin-${name}`).trim()])));
  }, [theme, mode, scheme]);
  return (
    <ul ref={ref} className="pg-swatches" data-testid="swatches">
      {swatches.map((name) => (
        <li key={name}>
          <span className="pg-swatch" style={{ background: `var(--cin-${name})` }} />
          <code>{name}</code>
          <small>{values[name]}</small>
        </li>
      ))}
    </ul>
  );
}

function Panel({ title }: { title: string }) {
  const { theme, mode, setMode } = useCinema();
  return (
    <section className="pg-panel">
      <h3>{title}</h3>
      <p>theme <b>{theme.id}</b>, effective mode <b data-testid={`mode-${theme.id}`}>{mode}</b> (supports {theme.modes.join(', ')})</p>
      {(['light', 'dark', 'system'] as Mode[]).map((m) => (
        <button key={m} type="button" onClick={() => setMode(m)}>{`mode: ${m}`}</button>
      ))}
    </section>
  );
}

function Dialogs() {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState('no action yet');
  const [pinned, setPinned] = useState(false);
  const [held, setHeld] = useState(false);
  return (
    <>
      <section className="pg-panel">
        <Heading level={2} size="lg">Basic and dismissal</Heading>
        <div className="pg-row">
          <DialogTrigger><Button>Basic</Button><Dialog title="Basic dialog" description="Escape or Close dismisses it. Focus returns to the button.">{({ close }) => <Button variant="neutral" onPress={close}>Close</Button>}</Dialog></DialogTrigger>
          <DialogTrigger><Button variant="neutral">Click outside closes</Button><Dialog title="Dismissable" isDismissable><Button slot="close" variant="neutral">Close</Button></Dialog></DialogTrigger>
          <DialogTrigger><Button variant="neutral">Escape disabled</Button><Dialog title="Must choose" isKeyboardDismissDisabled description="Escape does nothing here; use a button."><Button slot="close">Understood</Button></Dialog></DialogTrigger>
        </div>
      </section>
      <section className="pg-panel">
        <Heading level={2} size="lg">Controlled</Heading>
        <div className="pg-row">
          <Button onPress={() => setOpen(true)}>Open from state</Button>
          <Dialog title="Controlled" isOpen={open} onOpenChange={setOpen}><Button slot="close">Done</Button></Dialog>
          <Text variant="secondary" size="sm" data-testid="dialog-state">{open ? 'state: open' : 'state: closed'}</Text>
        </div>
      </section>
      <section className="pg-panel">
        <Heading level={2} size="lg">Destructive confirmation and a form</Heading>
        <div className="pg-row">
          <DialogTrigger>
            <Button variant="danger">Delete project</Button>
            <Dialog title="Delete project" description="This removes the project for everyone.">
              {({ close }) => (
                <div className="pg-row"><Button variant="neutral" onPress={close}>Keep it</Button><Button variant="danger" onPress={() => { setResult('deleted'); close(); }}>Delete</Button></div>
              )}
            </Dialog>
          </DialogTrigger>
          <DialogTrigger>
            <Button variant="neutral">Rename</Button>
            <Dialog title="Rename project">
              {({ close }) => (
                <form onSubmit={(e) => { e.preventDefault(); setResult(`saved ${new FormData(e.currentTarget).get('name')}`); close(); }}>
                  <TextField label="Project name" name="name" isRequired description="Shown in the sidebar." />
                  <div className="pg-row"><Button type="submit">Save</Button></div>
                </form>
              )}
            </Dialog>
          </DialogTrigger>
          <Text variant="secondary" size="sm" data-testid="dialog-result">{result}</Text>
        </div>
      </section>
      <section className="pg-panel">
        <Heading level={2} size="lg">Tooltips, theming and clipping</Heading>
        <div className="pg-row">
          <DialogTrigger>
            <Button variant="neutral">Dialog with a tooltip</Button>
            <Dialog title="Tooltip inside a dialog" description="Known limitation: the gear's tooltip is drawn but inert inside a modal, so its text is not exposed as a description. Essential information belongs in the content or description. Escape closes the tooltip first, then the dialog.">
              <div className="pg-row"><TooltipTrigger delay={0}><Button variant="neutral" aria-label="Settings">⚙</Button><Tooltip>Open settings</Tooltip></TooltipTrigger><Button slot="close">Close</Button></div>
            </Dialog>
          </DialogTrigger>
          <TooltipTrigger isOpen={pinned} onOpenChange={setPinned}><Button variant="neutral" onPress={() => setPinned((v) => !v)}>Pin a tooltip</Button><Tooltip>Held open by state</Tooltip></TooltipTrigger>
          <TooltipTrigger isOpen={held} onOpenChange={() => undefined}><Button variant="neutral" onPress={() => setHeld((v) => !v)}>Hold a tooltip</Button><Tooltip>Held open, close ignored</Tooltip></TooltipTrigger>
          <div className="pg-clip">
            <DialogTrigger><Button variant="neutral">Clipped trigger</Button><Dialog title="Not clipped" description="Rendered in the provider layer, outside this transformed, overflow-hidden box."><Button slot="close">Close</Button></Dialog></DialogTrigger>
          </div>
        </div>
      </section>
      <section className="pg-panel">
        <Heading level={2} size="lg">Long content</Heading>
        <DialogTrigger>
          <Button variant="neutral">Long content</Button>
          <Dialog title="Terms" description="The panel scrolls; the buttons stay reachable.">
            {Array.from({ length: 30 }, (_, i) => <Text key={i} elementType="p">{`Paragraph ${i + 1}: a longer sentence that wraps on narrow screens and keeps the dialog readable.`}</Text>)}
            <Button slot="close">Accept</Button>
          </Dialog>
        </DialogTrigger>
      </section>
    </>
  );
}

function Tooltips() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <section className="pg-panel">
        <Heading level={2} size="lg">Placement</Heading>
        <Text variant="secondary" size="sm">Hover or focus a button. A tooltip describes its trigger; the trigger keeps its own name.</Text>
        <div className="pg-row">
          {(['top', 'bottom', 'left', 'right'] as const).map((placement) => (
            <TooltipTrigger key={placement} delay={300}><Button variant="neutral">{placement}</Button><Tooltip placement={placement}>{`Placed ${placement}`}</Tooltip></TooltipTrigger>
          ))}
        </div>
      </section>
      <section className="pg-panel">
        <Heading level={2} size="lg">Icon-only trigger</Heading>
        <div className="pg-row">
          <TooltipTrigger delay={300}><Button variant="neutral" aria-label="Settings">⚙</Button><Tooltip>Open settings</Tooltip></TooltipTrigger>
          <Text variant="secondary" size="sm">The button is named "Settings" by its aria-label; the tooltip adds a description.</Text>
        </div>
      </section>
      <section className="pg-panel">
        <Heading level={2} size="lg">Delays, focus only and disabled</Heading>
        <div className="pg-row">
          <TooltipTrigger delay={0} closeDelay={0}><Button variant="neutral">No delay</Button><Tooltip>Opens and closes at once</Tooltip></TooltipTrigger>
          <TooltipTrigger delay={1000} closeDelay={1000}><Button variant="neutral">Slow</Button><Tooltip>One second each way</Tooltip></TooltipTrigger>
          <TooltipTrigger trigger="focus"><Button variant="neutral">Focus only</Button><Tooltip>Keyboard focus only</Tooltip></TooltipTrigger>
          <TooltipTrigger isDisabled><Button variant="neutral">Disabled tooltip</Button><Tooltip>Never shown</Tooltip></TooltipTrigger>
        </div>
      </section>
      <section className="pg-panel">
        <Heading level={2} size="lg">Controlled</Heading>
        <div className="pg-row">
          <TooltipTrigger isOpen={open} onOpenChange={setOpen}><Button variant="neutral">Controlled</Button><Tooltip>{open ? 'Open' : 'Closed'}</Tooltip></TooltipTrigger>
          <Button onPress={() => setOpen((v) => !v)}>Toggle</Button>
          <Text variant="secondary" size="sm" data-testid="tip-state">{open ? 'state: open' : 'state: closed'}</Text>
        </div>
      </section>
    </>
  );
}

function Scopes() {
  const { theme } = useCinema();
  const other = playgroundThemes.find((t) => t.manifest.id !== theme.id) ?? playgroundThemes[0]!;
  return (
    <>
      <Panel title="Outer scope" />
      <CinemaProvider theme={other.manifest} className="pg-nested">
        <Panel title={`Nested scope (${other.manifest.id})`} />
      </CinemaProvider>
    </>
  );
}

function Typography() {
  return (
    <>
      <section className="pg-panel">
        <Heading level={2} size="lg">Heading</Heading>
        {([1, 2, 3, 4, 5, 6] as const).map((level) => <Heading key={level} level={level}>Heading level {level}</Heading>)}
        <Heading level={2} size="md">An h2 at the md size</Heading>
      </section>
      <section className="pg-panel">
        <Heading level={2} size="lg">Text</Heading>
        {(['lg', 'md', 'sm', 'xs'] as const).map((size) => <div key={size}><Text size={size}>Text size {size}: the quick brown fox jumps over the lazy dog.</Text></div>)}
        <div><Text variant="secondary">Secondary text, for supporting detail.</Text></div>
        <Text elementType="p">A paragraph rendered with <code>elementType="p"</code>.</Text>
      </section>
    </>
  );
}

function Buttons() {
  const variants = ['primary', 'neutral', 'danger'] as const;
  const [presses, setPresses] = useState(0);
  const [submits, setSubmits] = useState(0);
  const [off, setOff] = useState(false);
  return (
    <>
      <section className="pg-panel">
        <Heading level={2} size="lg">Variants and sizes</Heading>
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <div key={size} className="pg-row">{variants.map((variant) => <Button key={variant} variant={variant} size={size}>{`${variant} ${size}`}</Button>)}</div>
        ))}
      </section>
      <section className="pg-panel">
        <Heading level={2} size="lg">Disabled</Heading>
        <div className="pg-row">{variants.map((variant) => <Button key={variant} variant={variant} isDisabled>{`${variant} disabled`}</Button>)}</div>
      </section>
      <section className="pg-panel">
        <Heading level={2} size="lg">Interaction states</Heading>
        <Text variant="secondary" elementType="p">Hover, press with the mouse or with Enter and Space, and Tab to show the focus ring on these live buttons.</Text>
        <div className="pg-row">
          {variants.map((variant) => <Button key={variant} variant={variant} isDisabled={off} onPress={() => setPresses((n) => n + 1)}>{variant}</Button>)}
          <label><input type="checkbox" checked={off} onChange={(e) => setOff(e.target.checked)} /> disable these</label>
          <Text data-testid="presses">pressed {presses} times</Text>
        </div>
      </section>
      <section className="pg-panel">
        <Heading level={2} size="lg">Safe and destructive</Heading>
        <div className="pg-row">
          <Button>Save changes</Button>
          <Button variant="neutral">Cancel</Button>
          <Button variant="danger">Discard changes</Button>
        </div>
      </section>
      <section className="pg-panel">
        <Heading level={2} size="lg">In a form</Heading>
        <form className="pg-row" onSubmit={(e) => { e.preventDefault(); setSubmits((n) => n + 1); }}>
          <Button type="submit">Submit</Button>
          <Button type="reset" variant="neutral">Reset</Button>
          <Text data-testid="submits">submitted {submits} times</Text>
        </form>
      </section>
    </>
  );
}

function Inputs() {
  const [name, setName] = useState('Ada');
  const [sent, setSent] = useState('');
  const field = (label: string, input: ReactNode) => <label className="pg-field"><Text size="sm" variant="secondary">{label}</Text>{input}</label>;
  return (
    <>
      <section className="pg-panel">
        <Heading level={2} size="lg">Sizes</Heading>
        <div className="pg-row">
          {(['sm', 'md', 'lg'] as const).map((size) => <span key={size}>{field(`Size ${size}`, <Input size={size} placeholder="Placeholder" />)}</span>)}
        </div>
      </section>
      <section className="pg-panel">
        <Heading level={2} size="lg">States</Heading>
        <div className="pg-row">
          {field('Default', <Input placeholder="Placeholder text" />)}
          {field('With a value', <Input defaultValue="Ada Lovelace" />)}
          {field('Required', <Input required placeholder="Required" />)}
          {field('Read-only', <Input readOnly defaultValue="Read-only value" />)}
          {field('Disabled', <Input disabled defaultValue="Disabled value" />)}
          <fieldset disabled className="pg-fieldset">{field('In a disabled fieldset', <Input defaultValue="Disabled by the fieldset" />)}</fieldset>
          {field('Invalid', <Input aria-invalid="true" defaultValue="Not valid" />)}
        </div>
        <Text variant="secondary" elementType="p">Tab into a field to see the focus ring.</Text>
      </section>
      <section className="pg-panel">
        <Heading level={2} size="lg">Controlled</Heading>
        <div className="pg-row">
          {field('Name', <Input value={name} onChange={(e) => setName(e.target.value)} />)}
          <Text data-testid="echo">value: {name}</Text>
        </div>
      </section>
      <section className="pg-panel">
        <Heading level={2} size="lg">In a form</Heading>
        <form className="pg-row" onSubmit={(e) => { e.preventDefault(); setSent(JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)))); }}>
          {field('Title', <Input name="title" defaultValue="Draft" />)}
          <Button type="submit">Submit</Button>
          <Button type="reset" variant="neutral">Reset</Button>
          <Text data-testid="sent">{sent ? `submitted ${sent}` : 'not submitted'}</Text>
        </form>
      </section>
    </>
  );
}

function TextFields() {
  const [name, setName] = useState('Ada');
  const [sent, setSent] = useState('');
  return (
    <>
      <section className="pg-panel">
        <Heading level={2} size="lg">Sizes</Heading>
        <div className="pg-row">{(['sm', 'md', 'lg'] as const).map((size) => <TextField key={size} size={size} label={`Size ${size}`} placeholder="Placeholder" />)}</div>
      </section>
      <section className="pg-panel">
        <Heading level={2} size="lg">Description, states and errors</Heading>
        <div className="pg-row">
          <TextField label="With a description" description="Shown under the field." />
          <TextField label="Required" isRequired description="A marker shows it is required." />
          <TextField label="Read-only" isReadOnly defaultValue="Read-only value" />
          <TextField label="Disabled" isDisabled defaultValue="Disabled value" />
          <TextField label="Invalid" isInvalid defaultValue="Not valid" description="Hint text" errorMessage="Enter a valid value." />
        </div>
      </section>
      <section className="pg-panel">
        <Heading level={2} size="lg">Controlled</Heading>
        <div className="pg-row">
          <TextField label="Display name" value={name} onChange={setName} />
          <Text data-testid="echo">value: {name}</Text>
        </div>
      </section>
      <section className="pg-panel">
        <Heading level={2} size="lg">Validation in a form</Heading>
        <form className="pg-row" onSubmit={(e) => { e.preventDefault(); setSent(JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)))); }}>
          <TextField label="Full name" name="name" isRequired />
          <TextField label="Email" name="email" type="email" isRequired description="Must contain an @." validate={(v) => (v.includes('@') ? null : 'Enter an email address.')} errorMessage={({ validationErrors }) => validationErrors.join(' ')} />
          <Button type="submit">Submit</Button>
          <Button type="reset" variant="neutral">Reset</Button>
          <Text data-testid="sent">{sent ? `submitted ${sent}` : 'not submitted'}</Text>
        </form>
      </section>
    </>
  );
}

function Selects() {
  const [value, setValue] = useState<string | null>('pit');
  const [sent, setSent] = useState(false);
  const [stop, setStop] = useState('no stop saved');
  const none: { id: string }[] = [];
  return (
    <>
    <section className="pg-panel">
      <Heading level={2} size="lg">Sizes</Heading>
      <div className="pg-row">
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <Select key={size} size={size} aria-label={`Size ${size}`} placeholder={`Size ${size}`}><SelectItem id="a">Alpha</SelectItem><SelectItem id="b">Bravo</SelectItem></Select>
        ))}
      </div>
    </section>
    <section className="pg-panel">
      <Heading level={2} size="lg">Label, description and error</Heading>
      <form className="pg-row" onSubmit={(event) => { event.preventDefault(); setSent(true); }} onReset={() => setSent(false)}>
        <Select label="Tyre compound" description="Chosen for the next stint." isRequired errorMessage="Choose a compound." placeholder="Compound">
          <SelectItem id="soft">Soft</SelectItem><SelectItem id="medium">Medium</SelectItem><SelectItem id="hard">Hard</SelectItem>
        </Select>
        <Button type="submit">Send</Button>
        <Text data-testid="select-sent">{sent ? 'sent' : 'not sent'}</Text>
      </form>
      <Select label="Fuel mix" isInvalid errorMessage="This mix is not allowed." defaultValue="rich"><SelectItem id="rich">Rich</SelectItem><SelectItem id="lean">Lean</SelectItem></Select>
    </section>
    <section className="pg-panel">
      <Heading level={2} size="lg">States and value</Heading>
      <Text id="select-stop-label">Pit stop</Text>
      <div className="pg-row">
        <Select aria-label="Disabled select" isDisabled placeholder="Disabled"><SelectItem id="a">Alpha</SelectItem></Select>
        <Select aria-label="Disabled items" placeholder="Disabled items" disabledKeys={['b']}><SelectItem id="a">Alpha</SelectItem><SelectItem id="b">Bravo (disabled)</SelectItem></Select>
        <Select aria-labelledby="select-stop-label" value={value} onChange={(key) => setValue(key as string | null)} placeholder="Choose a stop">
          <SelectItem id="pit">Pit lane</SelectItem><SelectItem id="garage">Garage</SelectItem>
        </Select>
        <Button variant="neutral" onPress={() => setValue(null)}>Clear</Button>
        <Text data-testid="select-echo">{value ? `value ${value}` : 'no value'}</Text>
      </div>
    </section>
    <section className="pg-panel">
      <Heading level={2} size="lg">Edge cases</Heading>
      <div className="pg-row">
        <Select aria-label="Empty collection" placeholder="Empty" items={none}>{(item) => <SelectItem id={item.id}>{item.id}</SelectItem>}</Select>
        <Select aria-label="All disabled" placeholder="All disabled" disabledKeys={['a', 'b']}><SelectItem id="a">Alpha</SelectItem><SelectItem id="b">Bravo</SelectItem></Select>
        <div data-testid="narrow" style={{ width: 140 }}>
          <Select aria-label="Narrow container" defaultValue="long"><SelectItem id="long">A very long option label that does not fit in a narrow container</SelectItem><SelectItem id="b">Short</SelectItem></Select>
        </div>
      </div>
    </section>
    <section className="pg-panel">
      <Heading level={2} size="lg">Select inside a dialog</Heading>
      <DialogTrigger>
        <Button variant="neutral">Open dialog with a Select</Button>
        <Dialog title="Choose a tyre" description="The list stays usable above the modal.">
          <Select aria-label="Tyre compound" placeholder="Compound"><SelectItem id="soft">Soft</SelectItem><SelectItem id="medium">Medium</SelectItem><SelectItem id="hard">Hard</SelectItem></Select>
          <Button slot="close">Done</Button>
        </Dialog>
      </DialogTrigger>
      <DialogTrigger>
        <Button>Open dialog form</Button>
        <Dialog title="Plan a stop" description="Both fields are required.">
          {({ close }) => (
            <form onSubmit={(e) => { e.preventDefault(); const d = new FormData(e.currentTarget); setStop(`saved ${d.get('driver')} on ${d.get('tyre')}`); close(); }}>
              <TextField label="Driver" name="driver" isRequired errorMessage="Enter a driver." />
              <Select label="Tyre" name="tyre" isRequired errorMessage="Choose a tyre." placeholder="Compound"><SelectItem id="soft">Soft</SelectItem><SelectItem id="hard">Hard</SelectItem></Select>
              <div className="pg-row"><Button type="submit">Save</Button><Button slot="close" variant="neutral">Cancel</Button></div>
            </form>
          )}
        </Dialog>
      </DialogTrigger>
      <Text data-testid="select-stop">{stop}</Text>
    </section>
    </>
  );
}

export const sections: readonly Section[] = [
  { id: 'tokens', title: 'Theme and tokens', render: () => <Tokens /> },
  { id: 'typography', title: 'Typography', render: () => <Typography /> },
  { id: 'button', title: 'Button', render: () => <Buttons /> },
  { id: 'input', title: 'Input', render: () => <Inputs /> },
  { id: 'text-field', title: 'TextField', render: () => <TextFields /> },
  { id: 'select', title: 'Select', render: () => <Selects /> },
  { id: 'dialog', title: 'Dialog', render: () => <Dialogs /> },
  { id: 'tooltip', title: 'Tooltip', render: () => <Tooltips /> },
  { id: 'scopes', title: 'Nested scopes and modes', render: () => <Scopes /> },
];
