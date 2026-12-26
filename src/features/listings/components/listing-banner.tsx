import { CircleCheck } from 'lucide-react';

import { LISTING_BANNERS } from '@/features/listings/constants/listing-status';
import { cn } from '@/shared/lib/utils';

type ListingBannerProps = { banner: keyof typeof LISTING_BANNERS };

/** The confirmation at the top of a car's page right after publishing or saving an edit. */
export const ListingBanner = ({ banner }: ListingBannerProps) => (
  <section
    role="status"
    className={cn(
      'flex items-start gap-3 rounded-2xl bg-linear-to-br',
      'from-primary to-accent-foreground p-5 text-primary-foreground shadow-float',
    )}
  >
    <CircleCheck className="mt-0.5 size-6 shrink-0" aria-hidden="true" />
    <div className="flex flex-col gap-0.5">
      <h2 className="text-lg font-extrabold">{LISTING_BANNERS[banner].title}</h2>
      <p className="text-sm text-primary-foreground/85">{LISTING_BANNERS[banner].text}</p>
    </div>
  </section>
);
