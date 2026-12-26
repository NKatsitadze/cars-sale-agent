import { notFound, redirect } from 'next/navigation';

import { getSession } from '@/features/auth/service/get-session.service';
import { EditListingPage } from '@/features/listings/components/edit-listing-page';
import { getListingForEditService } from '@/features/listings/service/get-listing-for-edit.service';
import { SIGN_IN_ROUTE } from '@/shared/constants/routes';

import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Edit your car' };

export default async function EditListingRoute({ params }: PageProps<'/dashboard/listings/[id]/edit'>) {
  const session = await getSession();
  if (!session) redirect(SIGN_IN_ROUTE);

  const { id } = await params;
  const { data } = await getListingForEditService({ sellerId: session.user.id, listingId: id });
  if ('error' in data) {
    if (data.error === 'ALREADY_SOLD') redirect(`/dashboard/listings/${id}`);
    notFound();
  }

  return <EditListingPage listingId={id} values={data.values} questions={data.questions} />;
}
