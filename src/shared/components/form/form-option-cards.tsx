'use client';

import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form';

import { FieldError, FieldLegend, FieldSet } from '@/shared/components/ui/field';
import { cn } from '@/shared/lib/utils';

type FormOptionCardsProps<TValues extends FieldValues> = {
  control: Control<TValues>;
  name: FieldPath<TValues>;
  legend: string;
  options: ReadonlyArray<{ value: string; title: string; description: string }>;
  /** Two side by side suits two options; three is the default. */
  columns?: 2 | 3;
};

/** Pick-one cards (a radio group) with a short explanation under each choice. */
export function FormOptionCards<TValues extends FieldValues>({ control, name, legend, options, columns = 3 }: FormOptionCardsProps<TValues>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FieldSet>
          <FieldLegend className="font-bold">{legend}</FieldLegend>
          <div role="radiogroup" aria-label={legend} className={cn('grid gap-2', columns === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2')}>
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
                    'flex flex-col gap-1 rounded-xl border bg-card p-4 text-left transition-colors',
                    'focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                    selected ? 'border-primary bg-accent ring-1 ring-primary' : 'border-border hover:border-primary/40',
                  )}
                >
                  <span className="flex items-start justify-between gap-2 text-sm font-bold">
                    {option.title}
                    <span
                      aria-hidden="true"
                      className={cn(
                        'mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border-2',
                        selected ? 'border-primary' : 'border-input',
                      )}
                    >
                      {selected && <span className="size-2 rounded-full bg-primary" />}
                    </span>
                  </span>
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
