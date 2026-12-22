import { NextResponse } from 'next/server';

import { deleteListingService } from '@/features/listings/service/delete-listing.service';
import { catchAsync } from '@/shared/middleware/catch-async';
import { validateRouteParams } from '@/shared/middleware/validate';
import { withAuth } from '@/shared/middleware/with-auth';
import { IdParamsSchema } from '@/shared/validations/object-id';

type ListingRouteContext = RouteContext<'/api/listings/[id]'>;

/** Deletes one of the signed-in seller's cars and everything about it. */
export const DELETE = catchAsync(withAuth<ListingRouteContext>(async (_request, { session }, { params }) => {
  const validation = await validateRouteParams(params, IdParamsSchema);
  if ('error' in validation) return validation.error;

  const { data, status } = await deleteListingService({ sellerId: session.user.id, listingId: validation.data.id });
  return NextResponse.json(data, { status });
}));
