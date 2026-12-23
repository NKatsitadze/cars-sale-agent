import { ExternalLink, Info } from 'lucide-react';

import { CarSpecChips } from '@/features/chat/components/car-spec-chips';
import { DEAL_TYPE_LABEL } from '@/features/chat/constants/buyer-page';
import { CarIllustration } from '@/features/listings/components/car-illustration';
import { Price } from '@/features/listings/components/price';
import { type PublicListing } from '@/features/listings/types/listing';
import { carTitle } from '@/features/listings/utils/car-title';

type CarHeroProps = Pick<PublicListing, 'car' | 'askingPrice' | 'currency' | 'dealType' | 'originalListingUrl'> & {
  /** When the seller last confirmed the details; absent on the seller's own preview before publishing. */
  confirmedAt?: string;
};

/** The car at a glance: its picture, name, price, key specs, and when the seller last confirmed the details. */
export const CarHero = ({ car, askingPrice, currency, dealType, originalListingUrl, confirmedAt }: CarHeroProps) => {
  const updated = confirmedAt && new Date(confirmedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <section className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-card">
      <div className="bg-linear-to-b from-brand-soft to-accent px-6 pt-8 pb-3">
        <CarIllustration bodyType={car.bodyType} color={car.color} className="mx-auto max-w-sm" />
      </div>
      <div className="flex flex-col gap-4 p-5 sm:p-7">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{carTitle(car)}</h1>
          <Price amount={askingPrice} currency={currency} size="lg" className="text-primary" />
        </div>
        <CarSpecChips car={car} />
        <p className="flex items-start gap-2 text-sm text-muted-foreground">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>
            {DEAL_TYPE_LABEL[dealType]}
            {updated && ` · Last updated by the seller on ${updated}`}
          </span>
        </p>
        {originalListingUrl && (
          <a
            className="flex w-fit items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline"
            href={originalListingUrl}
            target="_blank"
            rel="noopener noreferrer nofollow"
          >
            See the original listing and photos <ExternalLink className="size-4" aria-hidden="true" />
          </a>
        )}
      </div>
    </section>
  );
};
