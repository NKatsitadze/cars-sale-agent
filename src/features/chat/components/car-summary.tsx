import { DEAL_TYPE_LABEL, STATUS_NOTICE } from '@/features/chat/constants/buyer-page';
import { type PublicListing } from '@/features/listings/types/listing';
import { carTitle } from '@/features/listings/utils/car-title';
import { formatPrice } from '@/features/listings/utils/format-price';
import { Badge } from '@/shared/components/ui/badge';

type CarSummaryProps = { listing: PublicListing };

/** The car at a glance: name, price, key specs, and when the seller last confirmed the details. */
export const CarSummary = ({ listing }: CarSummaryProps) => {
  const { car } = listing;
  const specs = [car.fuel, car.gearbox, car.engine, car.bodyType, car.color].filter(Boolean);
  const updated = new Date(listing.confirmedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const notice = listing.status === 'active' ? null : STATUS_NOTICE[listing.status];

  return (
    <section className="flex flex-col gap-3">
      {notice && <p className="rounded-lg bg-muted px-4 py-3 text-sm font-medium" role="status">{notice}</p>}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">{carTitle(car)}</h1>
        <p className="font-mono text-3xl font-semibold">{formatPrice(listing.askingPrice, listing.currency)}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Badge variant="secondary">{car.mileageKm.toLocaleString('en-US')} km</Badge>
        {specs.map((spec) => <Badge key={spec} variant="secondary" className="capitalize">{spec}</Badge>)}
      </div>
      <p className="text-sm text-muted-foreground">
        {DEAL_TYPE_LABEL[listing.dealType]} · Last updated by the seller on {updated}
      </p>
      {listing.originalListingUrl && (
        <a
          className="text-sm font-medium text-primary underline-offset-4 hover:underline"
          href={listing.originalListingUrl}
          target="_blank"
          rel="noopener noreferrer nofollow"
        >
          See the original listing and photos
        </a>
      )}
    </section>
  );
};
