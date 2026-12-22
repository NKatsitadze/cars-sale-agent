'use client';

import { Plus, X } from 'lucide-react';
import { useFieldArray, useFormContext } from 'react-hook-form';

import { MAX_VIEWING_SLOTS } from '@/features/listings/constants/listing-options';
import { VIEWING_DAY_OPTIONS } from '@/features/listings/constants/sell';
import { type CreateListingInputType } from '@/features/listings/validations/listing';
import { FormSelectField } from '@/shared/components/form/form-select-field';
import { FormTextField } from '@/shared/components/form/form-text-field';
import { Button } from '@/shared/components/ui/button';
import { FieldDescription, FieldLegend, FieldSet } from '@/shared/components/ui/field';

/** When buyers may come to see the car. The agent only offers these times, so the seller doesn't have to reschedule. */
export const ViewingEditor = () => {
  const { control } = useFormContext<CreateListingInputType>();
  const { fields, append, remove } = useFieldArray({ control, name: 'viewing' });

  return (
    <FieldSet>
      <FieldLegend>When can buyers come to see it?</FieldLegend>
      <FieldDescription>The agent only offers these times.</FieldDescription>
      {fields.map((field, index) => (
        <div key={field.id} className="grid grid-cols-[1fr_1fr_auto] items-end gap-2 sm:grid-cols-[1.2fr_1fr_1fr_auto]">
          <div className="col-span-3 sm:col-span-1">
            <FormSelectField control={control} name={`viewing.${index}.days`} label="Days" options={VIEWING_DAY_OPTIONS} />
          </div>
          <FormTextField control={control} name={`viewing.${index}.from`} label="From" type="time" />
          <FormTextField control={control} name={`viewing.${index}.to`} label="To" type="time" />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Remove time ${index + 1}`}
            disabled={fields.length === 1}
            onClick={() => remove(index)}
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
    </FieldSet>
  );
};
