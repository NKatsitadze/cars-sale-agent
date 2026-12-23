import { ChevronRight, Handshake, MessageCircleQuestion } from 'lucide-react';
import Link from 'next/link';

import { CarIllustration } from '@/features/listings/components/car-illustration';
import { Price } from '@/features/listings/components/price';
import { LISTING_STATUS_BADGE, LISTING_STATUS_LABEL } from '@/features/listings/constants/listing-status';
import { type Listing, type ListingActivity } from '@/features/listings/types/listing';
import { carTitle } from '@/features/listings/utils/car-title';
import { Badge } from '@/shared/components/ui/badge';
import { cn } from '@/shared/lib/utils';

type ListingCardProps = { listing: Listing; activity?: ListingActivity };

/** One car in the seller's list: its picture, price and status, and what's waiting on it. Opens the car's page. */
export const ListingCard = ({ listing, activity }: ListingCardProps) => {
  const deals = activity?.openDeals ?? 0;
  const questions = activity?.unanswered ?? 0;

  return (
    <Link
      href={`/dashboard/listings/${listing.id}`}
      className={cn(
        'group flex items-center gap-4 rounded-2xl border border-border/80 bg-card p-3',
        'pr-4 shadow-card transition-all outline-none hover:border-primary/30 hover:shadow-float focus-visible:ring-2 focus-visible:ring-ring sm:gap-5',
      )}
    >
      <div className={cn('w-28 shrink-0 rounded-xl bg-linear-to-b from-brand-soft to-accent px-2 pt-3 sm:w-36', listing.status === 'sold' && 'opacity-60')}>
        <CarIllustration bodyType={listing.car.bodyType} color={listing.car.color} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="truncate font-bold">{carTitle(listing.car)}</h2>
          <Badge variant={LISTING_STATUS_BADGE[listing.status]}>{LISTING_STATUS_LABEL[listing.status]}</Badge>
        </div>
        <Price amount={listing.askingPrice} currency={listing.currency} size="sm" className="text-muted-foreground" />
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <span className={cn('flex items-center gap-1.5', deals ? 'font-semibold text-primary' : 'text-muted-foreground')}>
            <Handshake className="size-4" aria-hidden="true" />
            {deals === 1 ? '1 deal waiting' : `${deals} deals waiting`}
          </span>
          {questions > 0 && (
            <span className="flex items-center gap-1.5 text-warning-foreground">
              <MessageCircleQuestion className="size-4" aria-hidden="true" />
              {questions === 1 ? '1 unanswered question' : `${questions} unanswered questions`}
            </span>
          )}
        </div>
      </div>
      <ChevronRight className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
    </Link>
  );
};
