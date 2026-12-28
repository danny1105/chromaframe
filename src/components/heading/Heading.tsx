'use client';
import { forwardRef } from 'react';
import { Heading as AriaHeading, type HeadingProps as AriaHeadingProps } from 'react-aria-components';

export interface HeadingProps extends AriaHeadingProps {
  /** Visual size. Defaults to the size that suits `level`, so the outline and the look can differ when needed. */
  size?: 'md' | 'lg' | 'xl' | '2xl' | '3xl';
}

const sizeForLevel: Record<number, NonNullable<HeadingProps['size']>> = { 1: '3xl', 2: '2xl', 3: 'xl', 4: 'lg' };

/** A heading element. `level` (1 to 6, default 3 as in React Aria) decides the element and the default size. */
export const Heading = forwardRef<HTMLHeadingElement, HeadingProps>(function Heading({ size, level = 3, className, ...props }, ref) {
  return <AriaHeading {...props} level={level} ref={ref} className={className ? `cin-heading ${className}` : 'cin-heading'} data-size={size ?? sizeForLevel[level] ?? 'md'} />;
});
