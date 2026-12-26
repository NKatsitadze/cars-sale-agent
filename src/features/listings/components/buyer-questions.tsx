'use client';

import { Plus } from 'lucide-react';
import { useFormContext, useWatch } from 'react-hook-form';

import { MAX_FACTS, MAX_TOPIC_CHARS } from '@/features/listings/constants/listing-options';
import { type UpdateListingInputType } from '@/features/listings/validations/listing';
import { Button } from '@/shared/components/ui/button';

type BuyerQuestionsProps = { questions: string[] };

/**
 * What buyers asked that this listing doesn't answer. A tap adds the question as a topic to fill in; once saved it leaves
 * the list. Removing that answer before saving brings the question back.
 */
export const BuyerQuestions = ({ questions }: BuyerQuestionsProps) => {
  const { control, setValue, setFocus } = useFormContext<UpdateListingInputType>();
  const facts = useWatch({ control, name: 'facts' });
  const open = questions.filter((question) => !facts.some((fact) => fact.question === question));
  if (open.length === 0) return null;

  const answer = (question: string) => {
    setValue('facts', [...facts, { topic: question.slice(0, MAX_TOPIC_CHARS).trim(), detail: '', question }], { shouldDirty: true });
    // The new field exists only after the next render.
    setTimeout(() => setFocus(`facts.${facts.length}.detail`));
  };

  return (
    <div id="answers" className="mb-4 flex scroll-mt-20 flex-col gap-3 rounded-xl bg-warning-soft p-4">
      <p className="text-sm font-bold">Buyers asked these. Tap one to answer it.</p>
      <ul className="flex flex-col gap-2">
        {open.map((question) => (
          <li key={question}>
            <Button
              type="button" variant="outline" disabled={facts.length >= MAX_FACTS} onClick={() => answer(question)}
              className="h-auto w-full justify-start gap-2 py-2.5 text-left whitespace-normal"
            >
              <Plus className="size-4 shrink-0" /> {question}
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
};
