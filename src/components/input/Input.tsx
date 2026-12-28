'use client';
import { forwardRef } from 'react';
import { Input as AriaInput, InputContext, useSlottedContext, type InputProps as AriaInputProps } from 'react-aria-components';
import { withClass } from '../../internal/class-name.js';

export interface InputProps extends Omit<AriaInputProps, 'size'> {
  /** Replaces the native `size` attribute, which a design system control does not offer. */
  size?: 'sm' | 'md' | 'lg';
}

/**
 * A bare text input on React Aria's Input. Native input props pass through (`value`, `defaultValue`, `onChange`, `name`, `required`,
 * `readOnly`, `disabled`, `placeholder`), so it works controlled or uncontrolled and takes part in native form submit and reset.
 * Mark it invalid with `aria-invalid`. Use `TextField` for a label, description and error message.
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({ size = 'md', className, ...props }, ref) {
  const inherited = useSlottedContext(InputContext, props.slot)?.className;
  const classes = withClass('cin-input', className ?? (typeof inherited === 'function' ? inherited : undefined));
  return <AriaInput {...props} ref={ref} className={classes} data-size={size} />;
});
