'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { BuyerQuestions } from '@/features/listings/components/buyer-questions';
import { EditListingBar } from '@/features/listings/components/edit-listing-bar';
import { StepDetails } from '@/features/listings/components/step-details';
import { StepRules } from '@/features/listings/components/step-rules';
import { useUnsavedWarning } from '@/features/listings/hooks/use-unsaved-warning';
import { useUpdateListing } from '@/features/listings/hooks/use-update-listing';
import { UpdateListingInputSchema, type UpdateListingInputType } from '@/features/listings/validations/listing';

type EditListingFormProps = { listingId: string; values: UpdateListingInputType; questions: string[] };

/** Everything from the sell flow on one page, already filled in. Nothing changes for buyers until Save. */
export const EditListingForm = ({ listingId, values, questions }: EditListingFormProps) => {
  const form = useForm<UpdateListingInputType>({ resolver: zodResolver(UpdateListingInputSchema), defaultValues: values, mode: 'onBlur' });
  const { updateListing, leave, pending } = useUpdateListing(listingId, values);
  const { isDirty } = form.formState;
  useUnsavedWarning(isDirty && !pending);

  const showProblem = () => toast.error('Some details are missing or invalid. Please check the highlighted fields.');

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(updateListing, showProblem)} noValidate className="flex flex-col gap-8">
        <StepDetails questions={<BuyerQuestions questions={questions} />} />
        <StepRules />
        <EditListingBar unsaved={isDirty} pending={pending} onLeave={leave} />
      </form>
    </FormProvider>
  );
};
