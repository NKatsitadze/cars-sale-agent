'use client';

import { Plus, X } from 'lucide-react';
import { useFieldArray, useFormContext } from 'react-hook-form';

import { MAX_VIEWING_SLOTS } from '@/features/listings/constants/listing-options';
import { VIEWING_DAY_OPTIONS } from '@/features/listings/constants/sell';
import { type CreateListingInputType } from '@/features/listings/validations/listing';
import { FormSelectField } from '@/shared/components/form/form-select-field';
import { FormTextField } from '@/shared/components/form/form-text-field';
import { Button } from '@/shared/components/ui/button';

/** When buyers may come to see the car. The agent only offers these times, so the seller doesn't have to reschedule. */
export const ViewingEditor = () => {
  const { control } = useFormContext<CreateListingInputType>();
  const { fields, append, remove } = useFieldArray({ control, name: 'viewing' });

  return (
    <div className="flex flex-col gap-3">
      {fields.map((field, index) => (
        <div key={field.id} className="relative grid grid-cols-2 gap-3 rounded-xl bg-muted/70 p-3 pr-12 sm:grid-cols-3">
          <div className="col-span-2 sm:col-span-1">
            <FormSelectField control={control} name={`viewing.${index}.days`} label="Days" options={VIEWING_DAY_OPTIONS} />
          </div>
          <FormTextField control={control} name={`viewing.${index}.from`} label="From" type="time" />
          <FormTextField control={control} name={`viewing.${index}.to`} label="To" type="time" />
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`Remove time ${index + 1}`}
            disabled={fields.length === 1}
            onClick={() => remove(index)}
            className="absolute top-2 right-2"
          >
            <X className="size-4" />
          </Button>
        </div>
      ))}
      {fields.length < MAX_VIEWING_SLOTS && (
        <Button type="button" variant="outline" className="self-start" onClick={() => append({ days: 'weekdays', from: '18:00', to: '20:00' })}>
          <Plus className="size-4" /> Add another time
        </Button>
      )}
    </div>
  );
};
