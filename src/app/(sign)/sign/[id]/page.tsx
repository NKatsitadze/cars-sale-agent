import { notFound, redirect } from 'next/navigation';

import { getSession } from '@/features/auth/service/get-session.service';
import { CarSign } from '@/features/listings/components/car-sign';
import { getListingService } from '@/features/listings/service/get-listing.service';
import { buyerLink } from '@/features/listings/utils/buyer-link';
import { SIGN_IN_ROUTE } from '@/shared/constants/routes';
import { env } from '@/shared/lib/env';

import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Printable sign' };

export default async function SignPage({ params }: PageProps<'/sign/[id]'>) {
  const session = await getSession();
  if (!session) redirect(SIGN_IN_ROUTE);

  const { data } = await getListingService({ sellerId: session.user.id, listingId: (await params).id });
  if ('error' in data) notFound();

  return <CarSign listing={data.listing} url={buyerLink(env.get().NEXT_PUBLIC_APP_URL, data.listing.slug)} />;
}
