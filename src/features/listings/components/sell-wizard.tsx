'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm, type FieldErrors } from 'react-hook-form';
import { toast } from 'sonner';

import { SellNav } from '@/features/listings/components/sell-nav';
import { SellProgress } from '@/features/listings/components/sell-progress';
import { StepDetails } from '@/features/listings/components/step-details';
import { StepListing } from '@/features/listings/components/step-listing';
import { StepReview } from '@/features/listings/components/step-review';
import { StepRules } from '@/features/listings/components/step-rules';
import { UnclearNotes } from '@/features/listings/components/unclear-notes';
import { EMPTY_LISTING, SELL_STEP_FIELDS } from '@/features/listings/constants/sell';
import { usePublishListing } from '@/features/listings/hooks/use-publish-listing';
import { useSellStore } from '@/features/listings/hooks/useSellStore';
import { CreateListingInputSchema, type CreateListingInputType } from '@/features/listings/validations/listing';

const STEPS = [StepListing, StepDetails, StepRules, StepReview];

/** The whole sell flow is one form; each step shows part of it. Nothing is saved until Publish. */
export const SellWizard = () => {
  const form = useForm<CreateListingInputType>({ resolver: zodResolver(CreateListingInputSchema), defaultValues: EMPTY_LISTING, mode: 'onBlur' });
  const { step, setStep } = useSellStore();
  const { publishListing } = usePublishListing();
  const Step = STEPS[step] ?? StepListing;

  /** On a failed publish, jump to the first step that has a problem. */
  const showFirstProblem = (errors: FieldErrors<CreateListingInputType>) => {
    const broken = SELL_STEP_FIELDS.findIndex((fields) => fields.some((field) => field.split('.')[0] as string in errors));
    if (broken >= 0) setStep(broken);
    toast.error('Some details are missing or invalid. Please check the highlighted fields.');
  };

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(publishListing, showFirstProblem)} noValidate className="flex flex-col gap-8">
        <SellProgress />
        {Step === StepDetails && <UnclearNotes />}
        <Step />
        {step > 0 && <SellNav />}
      </form>
    </FormProvider>
  );
};
