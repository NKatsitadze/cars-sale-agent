import { UnansweredQuestions } from '@/features/chat/components/unanswered-questions';
import { DealsList } from '@/features/deals/components/deals-list';
import { type Deal } from '@/features/deals/types/deal';
import { DeleteListingButton } from '@/features/listings/components/delete-listing-button';
import { ListingShare } from '@/features/listings/components/listing-share';
import { ListingStatusControls } from '@/features/listings/components/listing-status-controls';
import { type Listing } from '@/features/listings/types/listing';
import { carTitle } from '@/features/listings/utils/car-title';
import { formatPrice } from '@/features/listings/utils/format-price';
import { Badge } from '@/shared/components/ui/badge';

const STATUS = { active: 'Live', paused: 'Paused', sold: 'Sold' } as const;

type ListingDashboardProps = { listing: Listing; url: string; deals: Deal[]; questions: string[] };

/** One car for its seller: status and controls, how to share it, its deals, and what buyers asked. */
export const ListingDashboard = ({ listing, url, deals, questions }: ListingDashboardProps) => {
  return (
    <div className="animate-rise mx-auto flex w-full max-w-2xl flex-col gap-6">
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <Badge variant={listing.status === 'active' ? 'default' : 'secondary'} className="w-fit">{STATUS[listing.status]}</Badge>
          <h1 className="text-3xl font-bold">{carTitle(listing.car)}</h1>
          <p className="font-mono text-xl">{formatPrice(listing.askingPrice, listing.currency)}</p>
        </div>
        <ListingStatusControls listingId={listing.id} status={listing.status} />
      </div>
      {/* With deals waiting, they come first; a fresh car leads with how to share it. */}
      {deals.length > 0 && <DealsList deals={deals} />}
      {listing.status !== 'sold' && <ListingShare listing={listing} url={url} />}
      {deals.length === 0 && <DealsList deals={deals} />}
      <UnansweredQuestions questions={questions} />
      <DeleteListingButton listingId={listing.id} />
    </div>
  );
};
