import { redirect } from 'next/navigation';

import { getSession } from '@/features/auth/service/get-session.service';
import { MyCars } from '@/features/listings/components/my-cars';
import { listListingActivityService } from '@/features/listings/service/list-listing-activity.service';
import { listListingsService } from '@/features/listings/service/list-listings.service';
import { SIGN_IN_ROUTE } from '@/shared/constants/routes';

import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'My cars' };

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect(SIGN_IN_ROUTE);

  const { data } = await listListingsService({ sellerId: session.user.id });
  if ('error' in data) throw new Error(data.error);
  const activity = await listListingActivityService({ listingIds: data.listings.map((listing) => listing.id) });
  if ('error' in activity.data) throw new Error(activity.data.error);

  return <MyCars listings={data.listings} activity={activity.data.activity} />;
}
