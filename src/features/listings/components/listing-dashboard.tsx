import { ExternalLink } from 'lucide-react';
import { type ComponentProps } from 'react';

import { UnansweredQuestions } from '@/features/chat/components/unanswered-questions';
import { DealsList } from '@/features/deals/components/deals-list';
import { type Deal } from '@/features/deals/types/deal';
import { CarIllustration } from '@/features/listings/components/car-illustration';
import { DeleteListingButton } from '@/features/listings/components/delete-listing-button';
import { ListingBanner } from '@/features/listings/components/listing-banner';
import { ListingShare } from '@/features/listings/components/listing-share';
import { ListingStatusControls } from '@/features/listings/components/listing-status-controls';
import { Price } from '@/features/listings/components/price';
import { LISTING_STATUS_BADGE, LISTING_STATUS_LABEL } from '@/features/listings/constants/listing-status';
import { type Listing } from '@/features/listings/types/listing';
import { carTitle } from '@/features/listings/utils/car-title';
import { Badge } from '@/shared/components/ui/badge';
import { cn } from '@/shared/lib/utils';

type ListingDashboardProps = {
  listing: Listing;
  url: string;
  deals: Deal[];
  questions: string[];
  banner: ComponentProps<typeof ListingBanner>['banner'] | null;
};

/** One car for its seller: status and controls, how to share it, its deals, and what buyers asked. */
export const ListingDashboard = ({ listing, url, deals, questions, banner }: ListingDashboardProps) => {
  const title = carTitle(listing.car);

  return (
    <div className="animate-rise flex flex-col gap-4">
      {banner && <ListingBanner banner={banner} />}

      <section className="flex flex-col gap-5 rounded-3xl border border-border/80 bg-card p-5 shadow-card sm:flex-row sm:items-center sm:p-6">
        <div className="w-full shrink-0 rounded-2xl bg-linear-to-b from-brand-soft to-accent px-4 pt-5 sm:w-48">
          <CarIllustration bodyType={listing.car.bodyType} color={listing.car.color} className="mx-auto max-w-56" />
        </div>
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <Badge variant={LISTING_STATUS_BADGE[listing.status]}>{LISTING_STATUS_LABEL[listing.status]}</Badge>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
            <Price amount={listing.askingPrice} currency={listing.currency} size="md" className="text-primary" />
          </div>
          <ListingStatusControls listingId={listing.id} status={listing.status} />
          <a
            href={url} target="_blank" rel="noopener noreferrer"
            className={cn(
              'flex w-fit items-center gap-1.5',
              'text-sm font-semibold text-primary underline-offset-4 hover:underline',
            )}
          >
            See what buyers see <ExternalLink className="size-4" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* With deals waiting, they come first; a fresh car leads with how to share it. */}
      {deals.length > 0 && <DealsList deals={deals} />}
      {listing.status !== 'sold' && <ListingShare listingId={listing.id} title={title} url={url} />}
      {deals.length === 0 && <DealsList deals={deals} />}
      <UnansweredQuestions questions={questions} listingId={listing.status === 'sold' ? null : listing.id} />
      <DeleteListingButton listingId={listing.id} />
    </div>
  );
};
