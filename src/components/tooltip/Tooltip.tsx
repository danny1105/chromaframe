'use client';
import { forwardRef, type CSSProperties } from 'react';
import { Tooltip as AriaTooltip, type TooltipProps as AriaTooltipProps, type TooltipRenderProps } from 'react-aria-components';
import { withClass } from '../../internal/class-name.js';

export type TooltipProps = AriaTooltipProps;
type StyleSource = CSSProperties | ((values: TooltipRenderProps & { defaultStyle: CSSProperties }) => CSSProperties) | undefined;

/**
 * A tooltip on React Aria's Tooltip, for use inside `TooltipTrigger`. Its props pass through (`placement`, `offset`, `isOpen`, and
 * the function forms of `className`, `style` and `children`). `TooltipContext` is not offered: `TooltipTrigger` always provides its
 * own value (the trigger ref and ARIA props), which replaces any context a consumer sets above it (SOURCE-READ, pinned by a test). Tooltip text describes its trigger; it
 * never replaces the trigger's accessible name, so give an icon-only trigger an `aria-label`.
 *
 * **Known accessibility limitation inside a modal `Dialog` (tracked as E05-S09b).** The tooltip renders in the provider layer, outside the
 * dialog, and the modal makes everything outside itself inert. In Chromium the tooltip is still drawn, but its text is not exposed as the
 * trigger's accessible description and pointer interaction with it is affected. Do not put essential information in a tooltip inside a
 * dialog: make it available through accessible inline content or an associated description (for example the Dialog's `description`).
 * A tooltip you hold open yourself (`isOpen` with `onOpenChange` ignored) stays above an open modal and swallows Escape: follow `onOpenChange`
 * and close such tooltips before opening a dialog.
 *
 * `offset` defaults to 6px (React Aria's default is 0, which leaves the tooltip touching its trigger).
 *
 * React Aria writes `z-index: 100000` inline, level with a popover. It merges the `style` prop after that value, so the supported way to
 * place a tooltip on the stacking ladder (ADR 0006) is the `style` prop, which this wrapper sets to `--cin-z-tooltip`; a consumer's own
 * `style` (object or function) is applied after it.
 */
export const Tooltip = forwardRef<HTMLDivElement, TooltipProps>(function Tooltip({ className, style, offset = 6, ...props }, ref) {
  const classes = withClass('cin-tooltip', className);
  const styleOf = (source: StyleSource, values: Parameters<Extract<StyleSource, Function>>[0]) => (typeof source === 'function' ? source(values) : source);
  return (
    <AriaTooltip
      {...props}
      ref={ref}
      offset={offset}
      className={classes}
      style={(values) => ({ zIndex: 'var(--cin-z-tooltip)', ...styleOf(style as StyleSource, values) })}
    />
  );
});
