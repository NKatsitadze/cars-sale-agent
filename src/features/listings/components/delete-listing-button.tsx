'use client';

import { useState } from 'react';

import { useDeleteListing } from '@/features/listings/hooks/use-delete-listing';
import { ConfirmDialog } from '@/shared/components/confirm-dialog';
import { Button } from '@/shared/components/ui/button';

const DELETE_WARNING =
  "Your link stops working, and the car's chats, buyers' numbers, deals and questions are deleted. Buyers with open deals are told. This can't be undone.";

type DeleteListingButtonProps = { listingId: string };

/** Deletes the car and all its data (buyers' chats and numbers, deals). Asks first. */
export const DeleteListingButton = ({ listingId }: DeleteListingButtonProps) => {
  const { deleteListing, pending } = useDeleteListing(listingId);
  const [confirming, setConfirming] = useState(false);

  return (
    <>
      <Button type="button" variant="ghost" className="self-start text-destructive" onClick={() => setConfirming(true)}>
        Delete this car and its data
      </Button>
      <ConfirmDialog
        open={confirming}
        title="Delete this car?"
        description={DELETE_WARNING}
        confirmLabel="Delete"
        pending={pending}
        onConfirm={() => void deleteListing()}
        onCancel={() => setConfirming(false)}
      />
    </>
  );
};
