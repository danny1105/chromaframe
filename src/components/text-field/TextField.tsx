'use client';
import { forwardRef, type ReactNode } from 'react';
import { TextField as AriaTextField, TextFieldContext, useSlottedContext, type FieldErrorProps, type TextFieldProps as AriaTextFieldProps } from 'react-aria-components';
import { withClass } from '../../internal/class-name.js';
import { FieldLabel, FieldMessages } from '../field/index.js';
import { Input } from '../input/index.js';

/** Any renderable label except the values that render nothing (`null`, `undefined`, booleans, `''`). */
type LabelNode = Exclude<ReactNode, null | undefined | boolean | ''>;
type FieldName = { label: LabelNode } | { 'aria-label': string } | { 'aria-labelledby': string };

/** A field needs an accessible name: a visible `label`, or `aria-label` or `aria-labelledby`. */
export type TextFieldProps = Omit<AriaTextFieldProps, 'children'> & {
  label?: LabelNode;
  description?: ReactNode;
  /** Shown while the field is invalid. With none, the browser's validation message is shown. */
  errorMessage?: FieldErrorProps['children'];
  placeholder?: string;
  size?: 'sm' | 'md' | 'lg';
} & FieldName;

/**
 * A labelled text field: label, input, description and error message, on React Aria's TextField. Its props are React Aria's, so `value`
 * and `onChange` are value-based (`onChange` receives the string, not an event), and `isRequired`, `isDisabled`, `isReadOnly`,
 * `isInvalid`, `validate`, `name` and `type` work as there. The input inside is our `Input`, wired through React Aria's context, so the
 * field's `onChange` is the only change handler that runs. The ref goes to the root element.
 */
export const TextField = forwardRef<HTMLDivElement, TextFieldProps>(function TextField(
  { label, description, errorMessage, placeholder, size = 'md', className, ...props },
  ref,
) {
  const inherited = useSlottedContext(TextFieldContext, props.slot)?.className;
  const hasLabel = label != null && typeof label !== 'boolean' && label !== '';
  const classes = withClass('cin-text-field', className ?? (typeof inherited === 'function' ? inherited : undefined));
  return (
    <AriaTextField {...props} ref={ref} className={classes}>
      {({ isRequired }) => (
        <>
          {hasLabel ? <FieldLabel isRequired={isRequired}>{label}</FieldLabel> : null}
          <Input size={size} placeholder={placeholder} />
          <FieldMessages description={description} errorMessage={errorMessage} />
        </>
      )}
    </AriaTextField>
  );
});
