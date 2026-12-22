import Link from 'next/link';

import { type Listing } from '@/features/listings/types/listing';
import { formatPrice } from '@/features/listings/utils/format-price';
import { Badge } from '@/shared/components/ui/badge';
import { Card, CardContent } from '@/shared/components/ui/card';

const STATUS_LABEL: Record<Listing['status'], string> = { active: 'For sale', paused: 'Paused', sold: 'Sold' };

type ListingCardProps = { listing: Listing };

/** One car in the seller's list; opens its share page. */
export const ListingCard = ({ listing }: ListingCardProps) => {
  return (
    <Link href={`/dashboard/listings/${listing.id}`} className="rounded-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
      <Card className="transition-colors hover:bg-muted">
        <CardContent className="flex items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <p className="font-semibold">{listing.car.make} {listing.car.model} {listing.car.year}</p>
            <p className="font-mono text-sm text-muted-foreground">{formatPrice(listing.askingPrice, listing.currency)}</p>
          </div>
          <Badge variant={listing.status === 'active' ? 'default' : 'secondary'}>{STATUS_LABEL[listing.status]}</Badge>
        </CardContent>
      </Card>
    </Link>
  );
};
