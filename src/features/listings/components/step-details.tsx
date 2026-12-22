'use client';

import { CarFields } from '@/features/listings/components/car-fields';
import { FactsEditor } from '@/features/listings/components/facts-editor';
import { FlawsEditor } from '@/features/listings/components/flaws-editor';
import { HighlightsEditor } from '@/features/listings/components/highlights-editor';
import { UnclearNotes } from '@/features/listings/components/unclear-notes';
import { Separator } from '@/shared/components/ui/separator';

/** Step 2: check and complete what buyers will be told. The agent answers only from this. */
export const StepDetails = () => {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h2 className="text-xl font-bold">Check your car&apos;s details</h2>
        <p className="text-muted-foreground">The agent answers buyers only from what you confirm here.</p>
      </div>
      <UnclearNotes />
      <CarFields />
      <Separator />
      <FlawsEditor />
      <Separator />
      <FactsEditor />
      <Separator />
      <HighlightsEditor />
    </div>
  );
};
