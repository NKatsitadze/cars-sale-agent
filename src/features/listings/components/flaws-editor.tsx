'use client';

import { Plus, X } from 'lucide-react';
import { useFieldArray, useFormContext } from 'react-hook-form';

import { MAX_FLAWS } from '@/features/listings/constants/listing-options';
import { type CreateListingInputType } from '@/features/listings/validations/listing';
import { FormTextField } from '@/shared/components/form/form-text-field';
import { Button } from '@/shared/components/ui/button';
import { FieldDescription, FieldLegend, FieldSet } from '@/shared/components/ui/field';

/** Known flaws in words, with where they are. A buyer agrees to these before a deal, so they can't haggle over them later. */
export const FlawsEditor = () => {
  const { control } = useFormContext<CreateListingInputType>();
  const { fields, append, remove } = useFieldArray({ control, name: 'flaws' });

  return (
    <FieldSet>
      <FieldLegend>Known flaws</FieldLegend>
      <FieldDescription>Buyers accept these in writing before a deal. List each one once; be honest, it protects you at the viewing.</FieldDescription>
      {fields.map((field, index) => (
        <div key={field.id} className="grid gap-3 rounded-lg border border-border p-3 sm:grid-cols-[1fr_1fr_auto] sm:items-start">
          <FormTextField control={control} name={`flaws.${index}.description`} label="What" placeholder="Scratch about 10 cm" multiline />
          <FormTextField control={control} name={`flaws.${index}.location`} label="Where" placeholder="Rear bumper, left side" />
          <Button type="button" variant="ghost" size="icon" aria-label={`Remove flaw ${index + 1}`} onClick={() => remove(index)}>
            <X className="size-4" />
          </Button>
        </div>
      ))}
      {fields.length < MAX_FLAWS && (
        <Button type="button" variant="outline" className="self-start" onClick={() => append({ description: '', location: '' })}>
          <Plus className="size-4" /> Add a flaw
        </Button>
      )}
    </FieldSet>
  );
};
