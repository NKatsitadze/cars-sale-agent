'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';

import { type ListingStatus, type ListingStatusResponse } from '@/features/listings/types/listing';
import { http } from '@/shared/lib/http';

const DONE: Record<ListingStatus, string> = {
  active: 'Your link is live again',
  paused: "Paused: buyers can see the car but can't chat",
  sold: 'Marked as sold. Open deals were closed and those buyers told.',
};

/** Pause, resume or mark sold from the dashboard, then refresh the page's server data. */
export const useSetListingStatus = (listingId: string) => {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  const setStatus = async (status: ListingStatus) => {
    setPending(true);
    try {
      await http.patch<ListingStatusResponse>(`/listings/${listingId}/status`, { status });
      toast.success(DONE[status]);
      router.refresh();
    } catch {
      toast.error("We couldn't change that. Please try again.");
    } finally {
      setPending(false);
    }
  };

  return { setStatus, pending };
};
