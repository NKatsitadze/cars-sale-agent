import { notFound } from 'next/navigation';

import { BuyerPage } from '@/features/chat/components/buyer-page';
import { getPublicListingService } from '@/features/listings/service/get-public-listing.service';
import { carTitle } from '@/features/listings/utils/car-title';
import { env } from '@/shared/lib/env';

import type { Metadata } from 'next';

type BuyerListingPageProps = PageProps<'/s/[slug]'>;

/** Buyer links aren't for search engines: the seller shares them where they choose. */
export async function generateMetadata({ params }: BuyerListingPageProps): Promise<Metadata> {
  const { data } = await getPublicListingService({ slug: (await params).slug });
  return { title: 'error' in data ? 'Car not found' : carTitle(data.listing.car), robots: { index: false, follow: false } };
}

export default async function BuyerListingPage({ params }: BuyerListingPageProps) {
  const { data } = await getPublicListingService({ slug: (await params).slug });
  if ('error' in data) notFound();
  const { SENDER_GE_API_KEY, NODE_ENV } = env.get();
  return <BuyerPage listing={data.listing} smsEnabled={Boolean(SENDER_GE_API_KEY) || NODE_ENV !== 'production'} />;
}
