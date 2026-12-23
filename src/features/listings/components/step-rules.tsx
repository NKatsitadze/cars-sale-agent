'use client';

import { CalendarDays, Handshake, Repeat2, Tag } from 'lucide-react';
import { useFormContext } from 'react-hook-form';

import { PriceFields } from '@/features/listings/components/price-fields';
import { TradesFields } from '@/features/listings/components/trades-fields';
import { ViewingEditor } from '@/features/listings/components/viewing-editor';
import { DEAL_TYPE_OPTIONS, STYLE_OPTIONS } from '@/features/listings/constants/sell';
import { type CreateListingInputType } from '@/features/listings/validations/listing';
import { SectionCard } from '@/shared/components/display/section-card';
import { FormOptionCards } from '@/shared/components/form/form-option-cards';
import { FormTextField } from '@/shared/components/form/form-text-field';

/** Step 3: the price, how hard to negotiate, what the agent may agree to, and when buyers can come. */
export const StepRules = () => {
  const { control } = useFormContext<CreateListingInputType>();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-bold">Price and rules</h2>
        <p className="text-muted-foreground">Low offers never move your price: the agent holds it and asks the buyer why.</p>
      </div>
      <SectionCard title="Your price" icon={Tag}>
        <PriceFields />
      </SectionCard>
      <SectionCard title="How the agent negotiates" icon={Handshake}>
        <div className="flex flex-col gap-6">
          <FormOptionCards control={control} name="style" legend="How hard should the agent negotiate?" options={STYLE_OPTIONS} />
          <FormOptionCards control={control} name="dealType" legend="What may the agent do?" options={DEAL_TYPE_OPTIONS} columns={2} />
        </div>
      </SectionCard>
      <SectionCard title="Trades" icon={Repeat2}>
        <TradesFields />
      </SectionCard>
      <SectionCard title="Viewings" icon={CalendarDays} hint="The agent only offers these times.">
        <div className="flex flex-col gap-4">
          <ViewingEditor />
          <FormTextField control={control} name="meetingArea" label="Area for viewings" placeholder="Vake, Tbilisi (no exact address)" />
          <FormTextField control={control} name="originalListingUrl" label="Link to your original ad (optional)" placeholder="https://…" />
        </div>
      </SectionCard>
    </div>
  );
};
