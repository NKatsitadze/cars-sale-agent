'use client';

import { Plus, X } from 'lucide-react';
import { useFieldArray, useFormContext, useWatch } from 'react-hook-form';

import { CHECKLIST_TOPICS, MAX_FACTS } from '@/features/listings/constants/listing-options';
import { type CreateListingInputType } from '@/features/listings/validations/listing';
import { FormTextField } from '@/shared/components/form/form-text-field';
import { Button } from '@/shared/components/ui/button';
import { FieldDescription, FieldLegend, FieldSet } from '@/shared/components/ui/field';

/** Answers to what buyers ask. Unanswered checklist topics are offered one tap away, so the agent rarely has to say "I don't know". */
export const FactsEditor = () => {
  const { control } = useFormContext<CreateListingInputType>();
  const { fields, append, remove } = useFieldArray({ control, name: 'facts' });
  const facts = useWatch({ control, name: 'facts' });
  const answered = new Set(facts.map((fact) => fact.topic.trim().toLowerCase()));
  const missing = CHECKLIST_TOPICS.filter((topic) => !answered.has(topic.toLowerCase()));

  return (
    <FieldSet>
      <FieldLegend>What buyers ask</FieldLegend>
      <FieldDescription>The agent answers only from these facts.</FieldDescription>
      {missing.length > 0 && fields.length < MAX_FACTS && (
        <div className="flex flex-wrap gap-2">
          {missing.map((topic) => (
            <Button key={topic} type="button" variant="outline" size="sm" onClick={() => append({ topic, detail: '' })}>
              <Plus className="size-3" /> {topic}
            </Button>
          ))}
        </div>
      )}
      {fields.map((field, index) => (
        <div key={field.id} className="grid gap-3 rounded-lg border border-border p-3 sm:grid-cols-[1fr_2fr_auto] sm:items-end">
          <FormTextField control={control} name={`facts.${index}.topic`} label="Topic" />
          <FormTextField control={control} name={`facts.${index}.detail`} label="Answer" placeholder="Serviced every year at the dealer" />
          <Button type="button" variant="ghost" size="icon" aria-label={`Remove ${field.topic || 'fact'}`} onClick={() => remove(index)}>
            <X className="size-4" />
          </Button>
        </div>
      ))}
    </FieldSet>
  );
};
