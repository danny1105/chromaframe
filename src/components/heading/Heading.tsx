'use client';
import { forwardRef } from 'react';
import { Heading as AriaHeading, type HeadingProps as AriaHeadingProps } from 'react-aria-components';

export interface HeadingProps extends AriaHeadingProps {
  /** Visual size. Without it the size follows the heading element (h1 largest), so the outline and the look can differ when needed. */
  size?: 'md' | 'lg' | 'xl' | '2xl' | '3xl';
}

/**
 * A heading element. `level` is passed through untouched, so React Aria resolves it: an explicit `level`, else one supplied through
 * `HeadingContext` (as a Dialog title does), else its default of 3. The default size comes from CSS on the rendered element.
 */
export const Heading = forwardRef<HTMLHeadingElement, HeadingProps>(function Heading({ size, className, ...props }, ref) {
  return <AriaHeading {...props} ref={ref} className={className ? `cin-heading ${className}` : 'cin-heading'} data-size={size} />;
});
