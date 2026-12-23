import { Plus } from 'lucide-react';
import Link from 'next/link';

import { CarIllustration } from '@/features/listings/components/car-illustration';
import { ListingCard } from '@/features/listings/components/listing-card';
import { type Listing, type ListingActivity } from '@/features/listings/types/listing';
import { Button } from '@/shared/components/ui/button';
import { SELL_ROUTE } from '@/shared/constants/routes';

type MyCarsProps = { listings: Listing[]; activity: Record<string, ListingActivity> };

/** The seller's home: their cars, or a first step when there are none. */
export const MyCars = ({ listings, activity }: MyCarsProps) => (
  <div className="animate-rise flex flex-col gap-6">
    <div className="flex items-end justify-between gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-extrabold tracking-tight">My cars</h1>
        <p className="text-muted-foreground">Deals arrive in Telegram too. Open a car to share its link or change its status.</p>
      </div>
      {listings.length > 0 && (
        <Button asChild className="max-sm:hidden">
          <Link href={SELL_ROUTE}>
            <Plus className="size-4" /> Sell a car
          </Link>
        </Button>
      )}
    </div>
    {listings.length === 0 ? (
      <div className="flex flex-col items-center gap-4 rounded-3xl border border-dashed border-primary/30 bg-card p-8 text-center sm:p-12">
        <div className="w-48 rounded-2xl bg-linear-to-b from-brand-soft to-accent px-4 pt-5">
          <CarIllustration />
        </div>
        <h2 className="text-xl font-bold">Sell your first car</h2>
        <p className="max-w-sm text-muted-foreground">Describe it once. You get a link and a sign, and only serious deals reach you.</p>
        <Button asChild size="lg">
          <Link href={SELL_ROUTE}>
            <Plus className="size-5" /> Sell a car
          </Link>
        </Button>
      </div>
    ) : (
      <div className="flex flex-col gap-3">
        {listings.map((listing) => <ListingCard key={listing.id} listing={listing} activity={activity[listing.id]} />)}
        <Button asChild variant="outline" size="lg" className="sm:hidden">
          <Link href={SELL_ROUTE}>
            <Plus className="size-5" /> Sell another car
          </Link>
        </Button>
      </div>
    )}
  </div>
);
