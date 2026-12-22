import { redirect } from 'next/navigation';

import { getSession } from '@/features/auth/service/get-session.service';
import { MyCars } from '@/features/listings/components/my-cars';
import { listListingsService } from '@/features/listings/service/list-listings.service';
import { SIGN_IN_ROUTE } from '@/shared/constants/routes';

import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'My cars' };

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect(SIGN_IN_ROUTE);

  const { data } = await listListingsService({ sellerId: session.user.id });
  if ('error' in data) throw new Error(data.error);

  return <MyCars listings={data.listings} />;
}
