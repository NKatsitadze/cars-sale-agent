'use client';

import { useState } from 'react';

import { useSetListingStatus } from '@/features/listings/hooks/use-set-listing-status';
import { type ListingStatus } from '@/features/listings/types/listing';
import { ConfirmDialog } from '@/shared/components/confirm-dialog';
import { Button } from '@/shared/components/ui/button';

type ListingStatusControlsProps = { listingId: string; status: ListingStatus };

/** Pause / Resume and Mark as sold. Sold is final, so it asks first. */
export const ListingStatusControls = ({ listingId, status }: ListingStatusControlsProps) => {
  const { setStatus, pending } = useSetListingStatus(listingId);
  const [confirmingSold, setConfirmingSold] = useState(false);
  if (status === 'sold') return <p className="text-sm text-muted-foreground">Sold. Your link shows the car as sold.</p>;

  return (
    <div className="flex flex-wrap gap-2">
      {status === 'active' ? (
        <Button type="button" variant="outline" disabled={pending} onClick={() => void setStatus('paused')}>Pause</Button>
      ) : (
        <Button type="button" disabled={pending} onClick={() => void setStatus('active')}>Resume</Button>
      )}
      <Button type="button" variant="outline" disabled={pending} onClick={() => setConfirmingSold(true)}>Mark as sold</Button>
      <ConfirmDialog
        open={confirmingSold}
        title="Mark as sold?"
        description="Your link will show the car as sold and stop taking messages. Buyers with open deals are told. This can't be undone."
        confirmLabel="Mark as sold"
        pending={pending}
        onConfirm={() => void setStatus('sold').then(() => setConfirmingSold(false))}
        onCancel={() => setConfirmingSold(false)}
      />
    </div>
  );
};
