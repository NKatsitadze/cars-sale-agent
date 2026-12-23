'use client';

import { Plus, X } from 'lucide-react';
import { useFieldArray, useFormContext } from 'react-hook-form';

import { MAX_FLAWS } from '@/features/listings/constants/listing-options';
import { type CreateListingInputType } from '@/features/listings/validations/listing';
import { FormTextField } from '@/shared/components/form/form-text-field';
import { Button } from '@/shared/components/ui/button';

/** Known flaws in words, with where they are. A buyer agrees to these before a deal, so they can't haggle over them later. */
export const FlawsEditor = () => {
  const { control } = useFormContext<CreateListingInputType>();
  const { fields, append, remove } = useFieldArray({ control, name: 'flaws' });

  return (
    <div className="flex flex-col gap-3">
      {fields.length === 0 && <p className="text-sm text-muted-foreground">No flaws listed. Add any scratch, dent or fault a buyer would notice.</p>}
      {fields.map((field, index) => (
        <div key={field.id} className="relative grid gap-3 rounded-xl bg-warning-soft p-3 pr-12 sm:grid-cols-2">
          <FormTextField control={control} name={`flaws.${index}.description`} label="What" placeholder="Scratch about 10 cm" />
          <FormTextField control={control} name={`flaws.${index}.location`} label="Where" placeholder="Rear bumper, left side" />
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`Remove flaw ${index + 1}`}
            onClick={() => remove(index)}
            className="absolute top-2 right-2"
          >
            <X className="size-4" />
          </Button>
        </div>
      ))}
      {fields.length < MAX_FLAWS && (
        <Button type="button" variant="outline" className="self-start" onClick={() => append({ description: '', location: '' })}>
          <Plus className="size-4" /> Add a flaw
        </Button>
      )}
    </div>
  );
};
