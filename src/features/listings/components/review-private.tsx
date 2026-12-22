'use client';

import { Lock } from 'lucide-react';
import { useFormContext, useWatch } from 'react-hook-form';

import { ReviewSection } from '@/features/listings/components/review-section';
import { DEAL_TYPE_OPTIONS, STYLE_OPTIONS } from '@/features/listings/constants/sell';
import { type CreateListingInputType } from '@/features/listings/validations/listing';

/** What only the seller sees: the minimum and the rules the agent follows. */
export const ReviewPrivate = () => {
  const { control } = useFormContext<CreateListingInputType>();
  const [floorPrice, currency, style, dealType, trades] = useWatch({ control, name: ['floorPrice', 'currency', 'style', 'dealType', 'trades'] });

  return (
    <div className="flex flex-col gap-4 rounded-lg border border-dashed border-border bg-muted p-4">
      <p className="flex items-center gap-2 text-sm font-semibold">
        <Lock className="size-4 text-primary" aria-hidden /> Only you see this
      </p>
      <ReviewSection title="Lowest acceptable price">
        <p className="font-mono text-base font-semibold">{floorPrice?.toLocaleString('en-US')} {currency}</p>
      </ReviewSection>
      <ReviewSection title="Agent rules">
        <p>{STYLE_OPTIONS.find((option) => option.value === style)?.title}</p>
        <p>{DEAL_TYPE_OPTIONS.find((option) => option.value === dealType)?.title}</p>
        <p>{trades.allowed ? `Trades considered: ${trades.rules || 'any sensible offer'}` : 'No trades'}</p>
      </ReviewSection>
    </div>
  );
};
