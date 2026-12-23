'use client';

import { Controller, useFormContext, useWatch } from 'react-hook-form';

import { type CreateListingInputType } from '@/features/listings/validations/listing';
import { FormTextField } from '@/shared/components/form/form-text-field';
import { Field, FieldDescription, FieldLabel } from '@/shared/components/ui/field';
import { Switch } from '@/shared/components/ui/switch';

/** Whether trade offers are considered, and on what terms. Nonsense trades never reach the seller either way. */
export const TradesFields = () => {
  const { control } = useFormContext<CreateListingInputType>();
  const allowed = useWatch({ control, name: 'trades.allowed' });

  return (
    <div className="flex flex-col gap-4">
      <Controller
        control={control}
        name="trades.allowed"
        render={({ field }) => (
          <Field orientation="horizontal" className="items-center justify-between gap-4">
            <div className="flex flex-col gap-0.5">
              <FieldLabel htmlFor="trades-allowed">I&apos;d consider a trade</FieldLabel>
              <FieldDescription>Absurd and scam trade offers never reach you either way.</FieldDescription>
            </div>
            <Switch id="trades-allowed" checked={field.value} onCheckedChange={field.onChange} />
          </Field>
        )}
      />
      {allowed && (
        <>
          <FormTextField
            control={control}
            name="trades.rules"
            label="What would you consider?"
            placeholder="Only cars from 2012 or newer, plus the difference"
          />
          <FieldDescription>The agent collects trade offers that fit this and passes them to you. It never agrees to a trade.</FieldDescription>
        </>
      )}
    </div>
  );
};
