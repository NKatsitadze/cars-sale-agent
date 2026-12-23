'use client';

import { Plus, X } from 'lucide-react';
import { useFieldArray, useFormContext, useWatch } from 'react-hook-form';

import { CHECKLIST_TOPICS, MAX_FACTS } from '@/features/listings/constants/listing-options';
import { type CreateListingInputType } from '@/features/listings/validations/listing';
import { FormTextField } from '@/shared/components/form/form-text-field';
import { Button } from '@/shared/components/ui/button';

/** Answers to what buyers ask. Unanswered checklist topics are offered one tap away, so the agent rarely has to say "I don't know". */
export const FactsEditor = () => {
  const { control } = useFormContext<CreateListingInputType>();
  const { fields, append, remove } = useFieldArray({ control, name: 'facts' });
  const facts = useWatch({ control, name: 'facts' });
  const answered = new Set(facts.map((fact) => fact.topic.trim().toLowerCase()));
  const missing = CHECKLIST_TOPICS.filter((topic) => !answered.has(topic.toLowerCase()));

  return (
    <div className="flex flex-col gap-3">
      {fields.map((field, index) => (
        <div key={field.id} className="relative grid gap-3 rounded-xl bg-muted/70 p-3 pr-12 sm:grid-cols-3">
          <FormTextField control={control} name={`facts.${index}.topic`} label="Topic" />
          <div className="sm:col-span-2">
            <FormTextField control={control} name={`facts.${index}.detail`} label="Answer" placeholder="Serviced every year at the dealer" />
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`Remove ${field.topic || 'fact'}`}
            onClick={() => remove(index)}
            className="absolute top-2 right-2"
          >
            <X className="size-4" />
          </Button>
        </div>
      ))}
      {missing.length > 0 && fields.length < MAX_FACTS && (
        <div className="flex flex-wrap gap-2">
          {missing.map((topic) => (
            <Button key={topic} type="button" variant="outline" size="sm" className="rounded-full" onClick={() => append({ topic, detail: '' })}>
              <Plus className="size-3.5" /> {topic}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
};
