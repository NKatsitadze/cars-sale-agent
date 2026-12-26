'use client';

import { CircleCheckBig, Pause, Pencil, Play } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { useSetListingStatus } from '@/features/listings/hooks/use-set-listing-status';
import { type ListingStatus } from '@/features/listings/types/listing';
import { ConfirmDialog } from '@/shared/components/confirm-dialog';
import { Button } from '@/shared/components/ui/button';

type ListingStatusControlsProps = { listingId: string; status: ListingStatus };

/** Edit, Pause / Resume and Mark as sold. Sold is final, so it asks first. */
export const ListingStatusControls = ({ listingId, status }: ListingStatusControlsProps) => {
  const { setStatus, pending } = useSetListingStatus(listingId);
  const [confirmingSold, setConfirmingSold] = useState(false);
  if (status === 'sold') return <p className="text-sm text-muted-foreground">Sold. Your link shows the car as sold.</p>;

  return (
    <div className="flex flex-wrap gap-2">
      <Button asChild variant="outline">
        <Link href={`/dashboard/listings/${listingId}/edit`}>
          <Pencil className="size-4" /> Edit
        </Link>
      </Button>
      {status === 'active' ? (
        <Button type="button" variant="outline" disabled={pending} onClick={() => void setStatus('paused')}>
          <Pause className="size-4" /> Pause
        </Button>
      ) : (
        <Button type="button" disabled={pending} onClick={() => void setStatus('active')}>
          <Play className="size-4" /> Resume
        </Button>
      )}
      <Button type="button" variant="outline" disabled={pending} onClick={() => setConfirmingSold(true)}>
        <CircleCheckBig className="size-4" /> Mark as sold
      </Button>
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
