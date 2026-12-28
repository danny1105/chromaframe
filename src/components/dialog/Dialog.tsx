'use client';
import { forwardRef, useId, type ReactNode } from 'react';
import { Dialog as AriaDialog, Modal, ModalOverlay, type DialogProps as AriaDialogProps, type ModalOverlayProps } from 'react-aria-components';
import { Heading } from '../heading/index.js';
import { Text } from '../text/index.js';
import { useWarnOnce } from '../../runtime/dev.js';

/** Any renderable title except the values that render nothing (`null`, `undefined`, booleans, `''`). */
type TitleNode = Exclude<ReactNode, null | undefined | boolean | ''>;
type DialogName = { title: TitleNode } | { 'aria-label': string } | { 'aria-labelledby': string };

/** A dialog needs an accessible name: a visible `title`, or `aria-label` or `aria-labelledby`. */
export type DialogProps = Omit<AriaDialogProps, 'children'> &
  Pick<ModalOverlayProps, 'isOpen' | 'defaultOpen' | 'onOpenChange' | 'isDismissable' | 'isKeyboardDismissDisabled'> & {
    title?: TitleNode;
    /** Linked to the dialog with `aria-describedby`, after any `aria-describedby` references you pass. */
    description?: ReactNode;
    children?: ReactNode | ((opts: { close: () => void }) => ReactNode);
  } & DialogName;

/**
 * A modal dialog: scrim, panel, title, description and content, on React Aria's ModalOverlay, Modal and Dialog. Use it inside
 * `DialogTrigger` (which owns the open state) or give it `isOpen` or `defaultOpen` itself. Focus moves into the dialog, stays there
 * and returns to the trigger on close. Escape closes it; `isKeyboardDismissDisabled` turns that off. A click outside closes it only
 * with `isDismissable`. Put a `<Button slot="close">` in the content to close it, or use the `close` function of render-prop children.
 * `className`, `style` and `ref` apply to the dialog element (`section`, role `dialog`).
 */
export const Dialog = forwardRef<HTMLElement, DialogProps>(function Dialog(
  { title, description, children, className, 'aria-describedby': describedBy, isOpen, defaultOpen, onOpenChange, isDismissable = false, isKeyboardDismissDisabled, ...props },
  ref,
) {
  const descriptionId = useId();
  const hasTitle = title != null && typeof title !== 'boolean' && title !== '';
  const warn = useWarnOnce();
  // Inside a DialogTrigger React Aria falls back to naming the dialog by its trigger without a warning, so this one is ours.
  if (!hasTitle && !props['aria-label'] && !props['aria-labelledby']) warn('dialog-name', () => 'A Dialog needs a title, an aria-label or an aria-labelledby; without one it is named after its trigger, if it has one.');
  return (
    <ModalOverlay className="cin-dialog-overlay" isOpen={isOpen} defaultOpen={defaultOpen} onOpenChange={onOpenChange} isDismissable={isDismissable} isKeyboardDismissDisabled={isKeyboardDismissDisabled}>
      <Modal className="cin-dialog-modal">
        <AriaDialog {...props} ref={ref} className={className ? `cin-dialog ${className}` : 'cin-dialog'} aria-describedby={[describedBy, description != null ? descriptionId : undefined].filter(Boolean).join(' ') || undefined}>
          {(opts) => (
            <>
              {hasTitle ? <Heading slot="title" size="xl" className="cin-dialog__title">{title}</Heading> : null}
              {description != null ? <Text id={descriptionId} variant="secondary" elementType="p" className="cin-dialog__description">{description}</Text> : null}
              {typeof children === 'function' ? children(opts) : children}
            </>
          )}
        </AriaDialog>
      </Modal>
    </ModalOverlay>
  );
});
