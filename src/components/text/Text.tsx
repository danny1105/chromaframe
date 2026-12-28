'use client';
import { forwardRef } from 'react';
import { Text as AriaText, type TextProps as AriaTextProps } from 'react-aria-components';

export interface TextProps extends AriaTextProps {
  /** `secondary` uses the quieter text colour. */
  variant?: 'primary' | 'secondary';
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

/** Body text. Renders a `span`; pass `elementType="p"` (or another element) for other semantics. */
export const Text = forwardRef<HTMLElement, TextProps>(function Text({ variant = 'primary', size = 'md', className, ...props }, ref) {
  return <AriaText {...props} ref={ref} className={className ? `cin-text ${className}` : 'cin-text'} data-variant={variant} data-size={size} />;
});
