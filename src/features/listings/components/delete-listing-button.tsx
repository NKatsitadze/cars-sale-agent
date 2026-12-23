'use client';

import { Trash2 } from 'lucide-react';
import { useState } from 'react';

import { useDeleteListing } from '@/features/listings/hooks/use-delete-listing';
import { ConfirmDialog } from '@/shared/components/confirm-dialog';
import { Button } from '@/shared/components/ui/button';
import { cn } from '@/shared/lib/utils';

const DELETE_WARNING =
  "Your link stops working, and the car's chats, buyers' numbers, deals and questions are deleted. Buyers with open deals are told. This can't be undone.";

type DeleteListingButtonProps = { listingId: string };

/** Deletes the car and all its data (buyers' chats and numbers, deals), in its own danger zone. Asks first. */
export const DeleteListingButton = ({ listingId }: DeleteListingButtonProps) => {
  const { deleteListing, pending } = useDeleteListing(listingId);
  const [confirming, setConfirming] = useState(false);

  return (
    <section className="flex flex-col items-start gap-3 rounded-2xl border border-destructive/25 p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-0.5">
        <h2 className="font-bold">Delete this car</h2>
        <p className="text-sm text-muted-foreground">Removes the link, its chats, buyers&apos; numbers, deals and questions.</p>
      </div>
      <Button
        type="button" variant="outline"
        className={cn(
          'shrink-0 border-destructive/40',
          'text-destructive hover:bg-destructive/10 hover:text-destructive',
        )}
        onClick={() => setConfirming(true)}
      >
        <Trash2 className="size-4" /> Delete this car and its data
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
    </section>
  );
};
