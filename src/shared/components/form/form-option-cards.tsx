'use client';

import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form';

import { FieldError, FieldLegend, FieldSet } from '@/shared/components/ui/field';
import { cn } from '@/shared/lib/utils';

type FormOptionCardsProps<TValues extends FieldValues> = {
  control: Control<TValues>;
  name: FieldPath<TValues>;
  legend: string;
  options: ReadonlyArray<{ value: string; title: string; description: string }>;
};

/** Pick-one cards (a radio group) with a short explanation under each choice. */
export function FormOptionCards<TValues extends FieldValues>({ control, name, legend, options }: FormOptionCardsProps<TValues>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FieldSet>
          <FieldLegend>{legend}</FieldLegend>
          <div role="radiogroup" aria-label={legend} className="grid gap-2 sm:grid-cols-3">
            {options.map((option) => {
              const selected = field.value === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => field.onChange(option.value)}
                  className={cn(
                    'flex flex-col gap-1 rounded-lg border p-3 text-left transition-colors',
                    selected ? 'border-primary bg-accent' : 'border-border hover:bg-muted',
                  )}
                >
                  <span className="text-sm font-semibold">{option.title}</span>
                  <span className="text-sm text-muted-foreground">{option.description}</span>
                </button>
              );
            })}
          </div>
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </FieldSet>
      )}
    />
  );
}
