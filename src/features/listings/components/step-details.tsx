'use client';

import { Car, MessageSquareQuote, Sparkles, TriangleAlert } from 'lucide-react';

import { CarFields } from '@/features/listings/components/car-fields';
import { FactsEditor } from '@/features/listings/components/facts-editor';
import { FlawsEditor } from '@/features/listings/components/flaws-editor';
import { HighlightsEditor } from '@/features/listings/components/highlights-editor';
import { UnclearNotes } from '@/features/listings/components/unclear-notes';
import { SectionCard } from '@/shared/components/display/section-card';

/** Step 2: check and complete what buyers will be told. The agent answers only from this. */
export const StepDetails = () => (
  <div className="flex flex-col gap-4">
    <div className="flex flex-col gap-1">
      <h2 className="text-xl font-bold">Check your car&apos;s details</h2>
      <p className="text-muted-foreground">The agent answers buyers only from what you confirm here.</p>
    </div>
    <UnclearNotes />
    <SectionCard title="The basics" icon={Car}>
      <CarFields />
    </SectionCard>
    <SectionCard
      title="Known flaws"
      icon={TriangleAlert}
      tone="warning"
      hint="Buyers accept these in writing before a deal. List each one once; being honest protects you at the viewing."
    >
      <FlawsEditor />
    </SectionCard>
    <SectionCard title="What buyers ask" icon={MessageSquareQuote} hint="The agent answers only from these. Tap a topic to add it.">
      <FactsEditor />
    </SectionCard>
    <SectionCard title="Highlights (optional)" icon={Sparkles} hint="Selling points the agent may mention.">
      <HighlightsEditor />
    </SectionCard>
  </div>
);
