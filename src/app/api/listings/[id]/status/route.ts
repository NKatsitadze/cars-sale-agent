import { NextResponse } from 'next/server';

import { setListingStatusService } from '@/features/listings/service/set-listing-status.service';
import { ListingStatusInputSchema } from '@/features/listings/validations/listing-status';
import { catchAsync } from '@/shared/middleware/catch-async';
import { validateBody, validateRouteParams } from '@/shared/middleware/validate';
import { withAuth } from '@/shared/middleware/with-auth';
import { IdParamsSchema } from '@/shared/validations/object-id';

type ListingStatusRouteContext = RouteContext<'/api/listings/[id]/status'>;

/** Pause, resume or mark sold one of the signed-in seller's cars. */
export const PATCH = catchAsync(withAuth<ListingStatusRouteContext>(async (request, { session }, { params }) => {
  const paramsValidation = await validateRouteParams(params, IdParamsSchema);
  if ('error' in paramsValidation) return paramsValidation.error;

  const bodyValidation = await validateBody(request, ListingStatusInputSchema);
  if ('error' in bodyValidation) return bodyValidation.error;

  const { data, status } = await setListingStatusService({
    sellerId: session.user.id,
    listingId: paramsValidation.data.id,
    status: bodyValidation.data.status,
  });
  return NextResponse.json(data, { status });
}));
