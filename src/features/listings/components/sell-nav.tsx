'use client';

import { useFormContext } from 'react-hook-form';

import { SELL_STEP_FIELDS, SELL_STEPS } from '@/features/listings/constants/sell';
import { useSellStore } from '@/features/listings/hooks/useSellStore';
import { type CreateListingInputType } from '@/features/listings/validations/listing';
import { SubmitButton } from '@/shared/components/form/submit-button';
import { Button } from '@/shared/components/ui/button';

/** Back / Continue (checks only this step's fields) / Publish on the last step. */
export const SellNav = () => {
  const { trigger } = useFormContext<CreateListingInputType>();
  const { step, setStep, publishing } = useSellStore();
  const last = step === SELL_STEPS.length - 1;

  const goTo = (next: number) => {
    setStep(next);
    window.scrollTo({ top: 0 });
  };
  const next = async () => {
    if (await trigger([...(SELL_STEP_FIELDS[step] ?? [])])) goTo(step + 1);
  };

  return (
    <div className="flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:justify-between">
      <Button type="button" variant="ghost" size="lg" className="h-12" disabled={publishing} onClick={() => goTo(step - 1)}>
        Back
      </Button>
      {last ? (
        <SubmitButton pending={publishing} pendingLabel="Publishing…" className="h-12 px-8 text-base font-semibold">
          Publish and get my link
        </SubmitButton>
      ) : (
        <Button type="button" size="lg" className="h-12 px-8 text-base font-semibold" onClick={() => void next()}>
          Continue
        </Button>
      )}
    </div>
  );
};
