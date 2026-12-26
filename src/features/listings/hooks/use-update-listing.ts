'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';

import { SAVED_PARAM, SAVED_VALUES } from '@/features/listings/constants/listing-status';
import { isSignOutdated } from '@/features/listings/utils/is-sign-outdated';
import { toListingErrorMessage } from '@/features/listings/utils/to-listing-error-message';
import { type UpdateListingInputType } from '@/features/listings/validations/listing';
import { http } from '@/shared/lib/http';

/** Saves an edit and goes back to the car's page, which confirms it (and says when a printed sign is out of date). */
export const useUpdateListing = (listingId: string, before: UpdateListingInputType) => {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  const updateListing = async (input: UpdateListingInputType) => {
    setPending(true);
    try {
      await http.patch<{ updated: true }>(`/listings/${listingId}`, input);
      const saved = isSignOutdated(before, input) ? SAVED_VALUES.reprint : SAVED_VALUES.saved;
      router.push(`/dashboard/listings/${listingId}?${SAVED_PARAM}=${saved}`);
      router.refresh();
    } catch (error) {
      const message = toListingErrorMessage(error, "We couldn't save your changes. Please try again.");
      if (message) toast.error(message);
      setPending(false);
    }
  };

  const leave = () => router.push(`/dashboard/listings/${listingId}`);

  return { updateListing, leave, pending };
};
