'use client';

import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form';

import { Field, FieldDescription, FieldError, FieldLabel } from '@/shared/components/ui/field';
import { Input } from '@/shared/components/ui/input';

type FormNumberFieldProps<TValues extends FieldValues> = {
  control: Control<TValues>;
  name: FieldPath<TValues>;
  label: string;
  description?: string;
  placeholder?: string;
};

/** A whole-number input bound to react-hook-form: stores a number, or undefined while empty. */
export function FormNumberField<TValues extends FieldValues>({ control, name, label, description, placeholder }: FormNumberFieldProps<TValues>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
          <Input
            id={field.name}
            name={field.name}
            ref={field.ref}
            inputMode="numeric"
            placeholder={placeholder}
            value={field.value ?? ''}
            onBlur={field.onBlur}
            onChange={(event) => {
              const digits = event.target.value.replace(/[^\d]/g, '');
              field.onChange(digits === '' ? undefined : Number(digits));
            }}
            className="tabular-nums"
            aria-invalid={fieldState.invalid}
          />
          {description && <FieldDescription>{description}</FieldDescription>}
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}
