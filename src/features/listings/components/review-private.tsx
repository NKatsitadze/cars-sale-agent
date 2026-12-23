'use client';

import { LockKeyhole } from 'lucide-react';
import { useFormContext, useWatch } from 'react-hook-form';

import { Price } from '@/features/listings/components/price';
import { DEAL_TYPE_OPTIONS, STYLE_OPTIONS } from '@/features/listings/constants/sell';
import { type CreateListingInputType } from '@/features/listings/validations/listing';

/** What only the seller sees: the minimum and the rules the agent follows. */
export const ReviewPrivate = () => {
  const { control } = useFormContext<CreateListingInputType>();
  const [floorPrice, currency, style, dealType, trades] = useWatch({ control, name: ['floorPrice', 'currency', 'style', 'dealType', 'trades'] });
  const rules = [
    STYLE_OPTIONS.find((option) => option.value === style)?.title,
    DEAL_TYPE_OPTIONS.find((option) => option.value === dealType)?.title,
    trades.allowed ? `Trades considered: ${trades.rules || 'any sensible offer'}` : 'No trades',
  ];

  return (
    <section className="flex flex-col gap-4 rounded-3xl bg-foreground p-5 text-background sm:p-6">
      <p className="flex items-center gap-2 font-bold">
        <LockKeyhole className="size-4 text-brand" aria-hidden /> Only you see this
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <span className="text-sm text-background/70">Lowest acceptable price</span>
          <Price amount={floorPrice ?? 0} currency={currency} size="md" className="text-background" />
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-sm text-background/70">Agent rules</span>
          <ul className="flex flex-col gap-0.5 text-sm font-medium">
            {rules.filter(Boolean).map((rule) => <li key={rule}>{rule}</li>)}
          </ul>
        </div>
      </div>
    </section>
  );
};
