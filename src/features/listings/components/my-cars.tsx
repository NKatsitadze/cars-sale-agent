import { CarFront } from 'lucide-react';
import Link from 'next/link';

import { ListingCard } from '@/features/listings/components/listing-card';
import { type Listing } from '@/features/listings/types/listing';
import { Button } from '@/shared/components/ui/button';

type MyCarsProps = { listings: Listing[] };

/** The seller's home: their cars, or a first step when there are none. */
export const MyCars = ({ listings }: MyCarsProps) => {
  return (
    <div className="animate-rise mx-auto flex w-full max-w-2xl flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">My cars</h1>
        <Button asChild>
          <Link href="/sell">Sell a car</Link>
        </Button>
      </div>
      {listings.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border p-10 text-center">
          <CarFront className="size-10 text-primary" aria-hidden />
          <p className="font-semibold">No cars yet</p>
          <p className="max-w-sm text-sm text-muted-foreground">Describe your car once. You get a link and a sign, and only serious deals reach you.</p>
        </div>
      ) : (
        listings.map((listing) => <ListingCard key={listing.id} listing={listing} />)
      )}
    </div>
  );
};
