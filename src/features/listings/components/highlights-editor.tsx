'use client';

import { Plus, X } from 'lucide-react';
import { useFormContext, useWatch } from 'react-hook-form';

import { MAX_HIGHLIGHTS } from '@/features/listings/constants/listing-options';
import { type CreateListingInputType } from '@/features/listings/validations/listing';
import { FormTextField } from '@/shared/components/form/form-text-field';
import { Button } from '@/shared/components/ui/button';
import { FieldLegend, FieldSet } from '@/shared/components/ui/field';

/** Selling points the agent may mention (a plain list of sentences). */
export const HighlightsEditor = () => {
  const { control, setValue } = useFormContext<CreateListingInputType>();
  const highlights = useWatch({ control, name: 'highlights' });
  const update = (next: string[]) => setValue('highlights', next, { shouldDirty: true });

  return (
    <FieldSet>
      <FieldLegend>Highlights (optional)</FieldLegend>
      {highlights.map((_text, index) => (
        <div key={index} className="flex items-end gap-2">
          <div className="flex-1">
            <FormTextField control={control} name={`highlights.${index}`} label={`Highlight ${index + 1}`} placeholder="New tyres in 2026" />
          </div>
          <Button type="button" variant="ghost" size="icon" aria-label={`Remove highlight ${index + 1}`}
            onClick={() => update(highlights.filter((_item, other) => other !== index))}>
            <X className="size-4" />
          </Button>
        </div>
      ))}
      {highlights.length < MAX_HIGHLIGHTS && (
        <Button type="button" variant="outline" className="self-start" onClick={() => update([...highlights, ''])}>
          <Plus className="size-4" /> Add a highlight
        </Button>
      )}
    </FieldSet>
  );
};
