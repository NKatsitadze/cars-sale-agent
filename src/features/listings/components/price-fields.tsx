'use client';

import { Lock } from 'lucide-react';
import { useFormContext } from 'react-hook-form';

import { CURRENCY_OPTIONS } from '@/features/listings/constants/sell';
import { type CreateListingInputType } from '@/features/listings/validations/listing';
import { FormNumberField } from '@/shared/components/form/form-number-field';
import { FormSelectField } from '@/shared/components/form/form-select-field';

/** Asking price, currency, and the secret minimum (explained, because it is the heart of the trust model). */
export const PriceFields = () => {
  const { control } = useFormContext<CreateListingInputType>();

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
        <FormNumberField control={control} name="askingPrice" label="Asking price" placeholder="10000" />
        <FormSelectField control={control} name="currency" label="Currency" options={CURRENCY_OPTIONS} />
      </div>
      <FormNumberField control={control} name="floorPrice" label="Your lowest acceptable price" placeholder="9000" />
      <p className="flex gap-2 text-sm text-muted-foreground">
        <Lock className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
        Never shown to buyers or to the AI. Only the price rules in our code use it, so it can&apos;t be talked out of the agent.
      </p>
    </div>
  );
};
