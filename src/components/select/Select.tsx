'use client';
import { forwardRef, type ForwardedRef, type ReactElement, type ReactNode, type Ref } from 'react';
import { Button, ListBox, ListBoxItem, Popover, Select as AriaSelect, SelectValue, type FieldErrorProps, type ListBoxItemProps, type SelectProps as AriaSelectProps } from 'react-aria-components';
import { withClass } from '../../internal/class-name.js';
import { useWarnOnce } from '../../runtime/dev.js';
import { FieldLabel, FieldMessages } from '../field/index.js';

// Multiple selection is not offered, and neither are groups or sections yet.
type NotYet = 'label' | 'description' | 'errorMessage' | 'selectionMode' | 'selectedKey' | 'defaultSelectedKey' | 'onSelectionChange' | 'children' | 'items';

/** Any renderable label. `Exclude` removes `null`, `undefined` and booleans, but cannot remove `''` from `string`: blank strings (empty or whitespace only) are ignored at runtime. */
type LabelNode = Exclude<ReactNode, null | undefined | boolean | ''>;
type FieldName = { label: LabelNode } | { 'aria-label': string } | { 'aria-labelledby': string };

/** A select needs an accessible name: a visible `label`, or `aria-label` or `aria-labelledby`. */
export type SelectProps<T extends object = object> = Omit<AriaSelectProps<T, 'single'>, NotYet> & {
  label?: LabelNode;
  description?: ReactNode;
  /** Shown while the select is invalid. */
  errorMessage?: FieldErrorProps['children'];
  /** Dynamic options; `children` is then a function from an item to a `SelectItem`. */
  items?: Iterable<T>;
  children: ReactNode | ((item: T) => ReactNode);
  size?: 'sm' | 'md' | 'lg';
} & FieldName;

const isBlank = (value: unknown) => typeof value !== 'string' || value.trim() === '';

/**
 * A single-selection select on React Aria's Select: an optional label, a trigger showing the value or `placeholder`, a popover list of
 * `SelectItem`s, and a description and error message. `isRequired` shows a marker beside the label and `isInvalid` styles the trigger and shows the error message.
 * Forms use React Aria's native validation by default: `name` submits the selected item `id` (an empty string for none), `form` associates a select
 * that sits outside its form, `autoComplete` is passed to the native control, `isDisabled` leaves it out of the data, and an empty `isRequired`
 * select or a failing `validate` blocks submission, shows `errorMessage` (or the browser's message) and focuses the trigger. `validationBehavior="aria"`
 * does not block submission (it only exposes state), so check the value yourself. With native validation a static `isInvalid` also blocks submission; with `"aria"` it shows the error and styling but the form still submits. A form reset restores
 * `defaultValue` (or the placeholder); a controlled select reports the value it started with through `onChange` and the parent stays in charge.
 * `value`, `defaultValue` and `onChange` are React Aria's (an item `id`, or `null` for none), so it works controlled or uncontrolled. Open
 * An empty collection does not open the popover (React Aria's behaviour). `null` (or an omitted `defaultValue`) means no selection and shows the `placeholder`; a controlled parent clears the select with `value={null}`.
 * Open state is `isOpen`, `defaultOpen` and `onOpenChange`. Keyboard: Enter, Space and the arrow keys open it; arrows, Home, End and type-ahead
 * move; Enter or Space select; Escape closes and returns focus to the trigger. Tab and
 * Shift+Tab do nothing while the list is open (measured in Chromium: it stays open, focus stays on the option, nothing is committed), so
 * choose with Enter or Space, or dismiss with Escape. `className`, `style` and `ref` apply to the root element.
 */
export const Select = forwardRef(function Select<T extends object>({ size = 'md', label, description, errorMessage, items, children, className, ...props }: SelectProps<T>, ref: ForwardedRef<HTMLDivElement>) {
  const warn = useWarnOnce();
  // Blank names are not forwarded: React Aria would otherwise name the trigger with an empty string instead of falling back.
  const { 'aria-label': rawLabel, 'aria-labelledby': rawLabelledBy } = props as { 'aria-label'?: string; 'aria-labelledby'?: string };
  const ariaLabel = isBlank(rawLabel) ? undefined : rawLabel;
  const labelledBy = isBlank(rawLabelledBy) ? undefined : rawLabelledBy;
  const hasLabel = typeof label === 'string' ? !isBlank(label) : label != null && typeof label !== 'boolean';
  if (!hasLabel && !ariaLabel && !labelledBy) warn('select-name', () => 'A Select needs a label, an aria-label or an aria-labelledby.');
  return (
    <AriaSelect {...props} aria-label={ariaLabel} aria-labelledby={labelledBy} ref={ref} className={withClass('cin-select', className)}>
      {({ isRequired, isInvalid }) => (
        <>
          {hasLabel ? <FieldLabel isRequired={isRequired}>{label}</FieldLabel> : null}
          {/* React Aria puts data-invalid on the root; the trigger needs it too so the border colour is one class and one attribute. */}
          <Button className="cin-select__trigger" data-size={size} data-invalid={isInvalid || undefined}>
            <SelectValue className="cin-select__value" />
            <svg className="cin-select__chevron" viewBox="0 0 12 8" aria-hidden="true" focusable="false"><path d="M1 1.5 6 6.5 11 1.5" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
          </Button>
          <FieldMessages description={description} errorMessage={errorMessage} />
          <Popover className="cin-select__popover">
            <ListBox className="cin-select__list" items={items}>{children}</ListBox>
          </Popover>
        </>
      )}
    </AriaSelect>
  );
}) as <T extends object>(props: SelectProps<T> & { ref?: Ref<HTMLDivElement> }) => ReactElement;

export type SelectItemProps = Omit<ListBoxItemProps, 'children'> & {
  /** Give `textValue` when the children are not plain text: it is used for type-ahead and for the value shown in the trigger. */
  children: ReactNode;
};

/** One option of a `Select`. `id` identifies it in `value`, `defaultValue` and `onChange`; `isDisabled` makes it unavailable. */
export const SelectItem = forwardRef<HTMLDivElement, SelectItemProps>(function SelectItem({ className, ...props }, ref) {
  return <ListBoxItem {...props} ref={ref} className={withClass('cin-select-item', className)} />;
});
