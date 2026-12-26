import { notFound, redirect } from 'next/navigation';

import { getSession } from '@/features/auth/service/get-session.service';
import { listUnansweredService } from '@/features/chat/service/list-unanswered.service';
import { listDealsService } from '@/features/deals/service/list-deals.service';
import { ListingDashboard } from '@/features/listings/components/listing-dashboard';
import { JUST_PUBLISHED_PARAM, SAVED_PARAM, SAVED_VALUES } from '@/features/listings/constants/listing-status';
import { getListingService } from '@/features/listings/service/get-listing.service';
import { buyerLink } from '@/features/listings/utils/buyer-link';
import { SIGN_IN_ROUTE } from '@/shared/constants/routes';
import { env } from '@/shared/lib/env';

import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Your car' };

export default async function ListingPage({ params, searchParams }: PageProps<'/dashboard/listings/[id]'>) {
  const session = await getSession();
  if (!session) redirect(SIGN_IN_ROUTE);

  const scope = { sellerId: session.user.id, listingId: (await params).id };
  const [listing, deals, questions] = await Promise.all([getListingService(scope), listDealsService(scope), listUnansweredService(scope)]);
  if ('error' in listing.data) notFound();

  const query = await searchParams;
  const saved = query[SAVED_PARAM] === SAVED_VALUES.reprint ? 'reprint' : query[SAVED_PARAM] === SAVED_VALUES.saved ? 'saved' : null;

  return (
    <ListingDashboard
      listing={listing.data.listing}
      url={buyerLink(env.get().NEXT_PUBLIC_APP_URL, listing.data.listing.slug)}
      deals={'error' in deals.data ? [] : deals.data.deals}
      questions={'error' in questions.data ? [] : questions.data.questions}
      banner={query[JUST_PUBLISHED_PARAM] === '1' ? 'published' : saved}
    />
  );
}
