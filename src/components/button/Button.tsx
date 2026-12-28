'use client';
import { forwardRef } from 'react';
import { withClass } from '../../internal/class-name.js';
import { Button as AriaButton, ButtonContext, useSlottedContext, type ButtonProps as AriaButtonProps } from 'react-aria-components';

export interface ButtonProps extends Omit<AriaButtonProps, 'isPending'> {
  /** `danger` is an outline for destructive actions; `primary` is for the safe, intended action. */
  variant?: 'primary' | 'neutral' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

/**
 * A button on React Aria's Button. Its props pass through, so `onPress`, `type`, `form`, `name`, `value`, `isDisabled`, context from
 * `ButtonContext` and the function forms of `className`, `style` and `children` keep working. `isPending` (loading) is not offered yet.
 *
 * React Aria joins a context string `className` with a string of ours and otherwise lets the component's own value replace the
 * context's. So a string stays a string, and only a function (consumer's or the context's) is wrapped to add our class.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({ variant = 'primary', size = 'md', className, ...props }, ref) {
  const inherited = useSlottedContext(ButtonContext, props.slot)?.className;
  const classes = withClass('cin-button', className ?? (typeof inherited === 'function' ? inherited : undefined));
  return <AriaButton {...props} ref={ref} className={classes} data-variant={variant} data-size={size} />;
});
