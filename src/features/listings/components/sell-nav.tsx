'use client';

import { ArrowLeft, ArrowRight, Rocket } from 'lucide-react';
import { useFormContext } from 'react-hook-form';

import { SELL_STEP_FIELDS, SELL_STEPS } from '@/features/listings/constants/sell';
import { useSellStore } from '@/features/listings/hooks/useSellStore';
import { type CreateListingInputType } from '@/features/listings/validations/listing';
import { SubmitButton } from '@/shared/components/form/submit-button';
import { Button } from '@/shared/components/ui/button';
import { cn } from '@/shared/lib/utils';

/** Back / Continue (checks only this step's fields) / Publish on the last step. Stays at the bottom of the screen on phones. */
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
    <div
      className={cn(
        'pb-safe sticky bottom-0 z-20 -mx-4 flex items-center justify-between gap-3 border-t border-border',
        'bg-background/95 px-4 pt-3 backdrop-blur-md sm:static sm:mx-0 sm:bg-transparent sm:px-0 sm:pt-6 sm:pb-0 sm:backdrop-blur-none',
      )}
    >
      <Button type="button" variant="ghost" size="lg" disabled={publishing} onClick={() => goTo(step - 1)}>
        <ArrowLeft className="size-5" /> Back
      </Button>
      {last ? (
        <SubmitButton pending={publishing} pendingLabel="Publishing…" className="h-12 px-6 text-base">
          <Rocket className="size-5" /> Publish and get my link
        </SubmitButton>
      ) : (
        <Button type="button" size="lg" className="px-8" onClick={() => void next()}>
          Continue <ArrowRight className="size-5" />
        </Button>
      )}
    </div>
  );
};
