'use client';

import { Eye } from 'lucide-react';
import { useFormContext, useWatch } from 'react-hook-form';

import { CarDetails } from '@/features/chat/components/car-details';
import { CarHero } from '@/features/chat/components/car-hero';
import { type CreateListingInputType } from '@/features/listings/validations/listing';

/** The buyer page as it will look, built from the same parts, framed so it reads as a preview. */
export const ReviewBuyerView = () => {
  const { control } = useFormContext<CreateListingInputType>();
  const [car, askingPrice, currency, dealType, originalListingUrl, flaws, facts, highlights, viewing, meetingArea, trades] = useWatch({
    control,
    name: ['car', 'askingPrice', 'currency', 'dealType', 'originalListingUrl', 'flaws', 'facts', 'highlights', 'viewing', 'meetingArea', 'trades'],
  });

  return (
    <section className="flex flex-col gap-3 rounded-3xl border-2 border-dashed border-primary/25 bg-muted/60 p-3 sm:p-4" aria-label="What buyers see">
      <p className="flex items-center gap-2 px-1 text-sm font-bold text-accent-foreground">
        <Eye className="size-4" aria-hidden="true" /> What buyers see
      </p>
      <CarHero car={car} askingPrice={askingPrice} currency={currency} dealType={dealType} originalListingUrl={originalListingUrl} />
      <CarDetails flaws={flaws} facts={facts} highlights={highlights} viewing={viewing} meetingArea={meetingArea} trades={trades} />
    </section>
  );
};
