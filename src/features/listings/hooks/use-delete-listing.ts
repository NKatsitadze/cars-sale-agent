'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';

import { http } from '@/shared/lib/http';

/** Deletes the car and everything about it, then goes back to My cars. */
export const useDeleteListing = (listingId: string) => {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  const deleteListing = async () => {
    setPending(true);
    try {
      await http.delete<{ deleted: true }>(`/listings/${listingId}`);
      toast.success('Your car and its data were deleted');
      router.push('/dashboard');
      router.refresh();
    } catch {
      toast.error("We couldn't delete it. Please try again.");
      setPending(false);
    }
  };

  return { deleteListing, pending };
};
