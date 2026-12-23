'use client';

import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import { JUST_PUBLISHED_PARAM } from '@/features/listings/constants/listing-status';
import { useSellStore } from '@/features/listings/hooks/useSellStore';
import { type ListingResponse } from '@/features/listings/types/listing';
import { toListingErrorMessage } from '@/features/listings/utils/to-listing-error-message';
import { type CreateListingInputType } from '@/features/listings/validations/listing';
import { http } from '@/shared/lib/http';

/** Step 4: publishes the car, then opens its share page (link, QR code, printable sign). */
export const usePublishListing = () => {
  const { setPublishing, reset } = useSellStore();
  const router = useRouter();

  const publishListing = async (input: CreateListingInputType) => {
    setPublishing(true);
    try {
      const { listing } = await http.post<ListingResponse>('/listings', input);
      reset();
      // The car's page greets a just-published car with a "live" banner and the ways to share it.
      router.push(`/dashboard/listings/${listing.id}?${JUST_PUBLISHED_PARAM}=1`);
    } catch (error) {
      const message = toListingErrorMessage(error, "We couldn't publish your car. Please try again.");
      if (message) toast.error(message);
    } finally {
      setPublishing(false);
    }
  };

  return { publishListing };
};
