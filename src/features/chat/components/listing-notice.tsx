import { CirclePause, CircleSlash } from 'lucide-react';

import { STATUS_NOTICE } from '@/features/chat/constants/buyer-page';
import { type ListingStatus } from '@/features/listings/types/listing';
import { cn } from '@/shared/lib/utils';

type ListingNoticeProps = { status: ListingStatus };

/** A calm banner when the car can't be bought right now: sold, or paused by the seller. Nothing while it's for sale. */
export const ListingNotice = ({ status }: ListingNoticeProps) => {
  if (status === 'active') return null;
  const Icon = status === 'sold' ? CircleSlash : CirclePause;

  return (
    <p
      role="status"
      className={cn(
        'flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-semibold',
        status === 'sold' ? 'bg-muted text-foreground' : 'bg-warning-soft text-warning-foreground',
      )}
    >
      <Icon className="size-5 shrink-0" aria-hidden="true" />
      {STATUS_NOTICE[status]}
    </p>
  );
};
