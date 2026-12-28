'use client';
import type { ReactNode } from 'react';
import { FieldError, Label, type FieldErrorProps } from 'react-aria-components';
import { Text } from '../text/index.js';

// Internal parts shared by field components (TextField now; Select and others later). Not exported from the package entry.
// They rely on the context a React Aria field provides: the label, the description slot and the field error.

/** The visible label. A required field also gets a visual marker, hidden from assistive technology because the input is already required. */
export function FieldLabel({ children, isRequired }: { children: ReactNode; isRequired?: boolean }) {
  return (
    <Label className="cin-field__label">
      {children}
      {isRequired ? <span className="cin-field__required" aria-hidden="true"> *</span> : null}
    </Label>
  );
}

/** The description and the validation error, wired to the field through React Aria's contexts. The error shows only while the field is invalid. */
export function FieldMessages({ description, errorMessage }: { description?: ReactNode; errorMessage?: FieldErrorProps['children'] }) {
  return (
    <>
      {description != null ? <Text slot="description" size="sm" variant="secondary" className="cin-field__description">{description}</Text> : null}
      <FieldError className="cin-field__error">{errorMessage}</FieldError>
    </>
  );
}
