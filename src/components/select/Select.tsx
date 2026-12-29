'use client';
import { forwardRef, type ForwardedRef, type ReactElement, type ReactNode, type Ref } from 'react';
import { Button, ListBox, ListBoxItem, Popover, Select as AriaSelect, SelectValue, type ListBoxItemProps, type SelectProps as AriaSelectProps } from 'react-aria-components';
import { withClass } from '../../internal/class-name.js';
import { useWarnOnce } from '../../runtime/dev.js';

// Field-related props (label, description, errorMessage, name, form, autoComplete, required and validation) arrive with E07-S06b together with their
// behaviour. Multiple selection is not offered, and neither are groups or sections yet.
type NotYet = 'label' | 'description' | 'errorMessage' | 'name' | 'form' | 'autoComplete' | 'isRequired' | 'isInvalid' | 'validate' | 'validationBehavior' | 'selectionMode' | 'selectedKey' | 'defaultSelectedKey' | 'onSelectionChange' | 'children' | 'items';

/** A select needs an accessible name until a visible label exists: `aria-label` or `aria-labelledby`. */
export type SelectProps<T extends object = object> = Omit<AriaSelectProps<T, 'single'>, NotYet> & {
  /** Dynamic options; `children` is then a function from an item to a `SelectItem`. */
  items?: Iterable<T>;
  children: ReactNode | ((item: T) => ReactNode);
  size?: 'sm' | 'md' | 'lg';
} & ({ 'aria-label': string } | { 'aria-labelledby': string });

const isBlank = (value: unknown) => typeof value !== 'string' || value.trim() === '';

/**
 * A single-selection select on React Aria's Select: a trigger showing the value or `placeholder`, and a popover list of `SelectItem`s.
 * `value`, `defaultValue` and `onChange` are React Aria's (an item `id`, or `null` for none), so it works controlled or uncontrolled. Open
 * An empty collection does not open the popover (React Aria's behaviour). `null` (or an omitted `defaultValue`) means no selection and shows the `placeholder`; a controlled parent clears the select with `value={null}`.
 * Open state is `isOpen`, `defaultOpen` and `onOpenChange`. Keyboard: Enter, Space and the arrow keys open it; arrows, Home, End and type-ahead
 * move; Enter or Space select; Escape closes and returns focus to the trigger. Tab and
 * Shift+Tab do nothing while the list is open (measured in Chromium: it stays open, focus stays on the option, nothing is committed), so
 * choose with Enter or Space, or dismiss with Escape. `className`, `style` and `ref` apply to the root element.
 */
export const Select = forwardRef(function Select<T extends object>({ size = 'md', items, children, className, ...props }: SelectProps<T>, ref: ForwardedRef<HTMLDivElement>) {
  const warn = useWarnOnce();
  // Blank names are not forwarded: React Aria would otherwise name the trigger with an empty string instead of falling back.
  const { 'aria-label': rawLabel, 'aria-labelledby': rawLabelledBy } = props as { 'aria-label'?: string; 'aria-labelledby'?: string };
  const label = isBlank(rawLabel) ? undefined : rawLabel;
  const labelledBy = isBlank(rawLabelledBy) ? undefined : rawLabelledBy;
  if (!label && !labelledBy) warn('select-name', () => 'A Select needs an aria-label or an aria-labelledby.');
  return (
    <AriaSelect {...props} aria-label={label} aria-labelledby={labelledBy} ref={ref} className={withClass('cin-select', className)}>
      <Button className="cin-select__trigger" data-size={size}>
        <SelectValue className="cin-select__value" />
        <svg className="cin-select__chevron" viewBox="0 0 12 8" aria-hidden="true" focusable="false"><path d="M1 1.5 6 6.5 11 1.5" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
      </Button>
      <Popover className="cin-select__popover">
        <ListBox className="cin-select__list" items={items}>{children}</ListBox>
      </Popover>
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
