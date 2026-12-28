'use client';
import { forwardRef } from 'react';
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from 'react-aria-components';

export interface ButtonProps extends Omit<AriaButtonProps, 'isPending'> {
  /** `danger` is an outline for destructive actions; `primary` is for the safe, intended action. */
  variant?: 'primary' | 'neutral' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

/**
 * A button on React Aria's Button. Its props pass through, so `onPress`, `type`, `form`, `name`, `value`, `isDisabled`, context from
 * `ButtonContext` and the function forms of `className`, `style` and `children` keep working. `isPending` (loading) is not offered yet.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({ variant = 'primary', size = 'md', className, ...props }, ref) {
  return (
    <AriaButton
      {...props}
      ref={ref}
      className={(state) => {
        const consumer = typeof className === 'function' ? className(state) : className;
        return consumer ? `cin-button ${consumer}` : 'cin-button';
      }}
      data-variant={variant}
      data-size={size}
    />
  );
});
