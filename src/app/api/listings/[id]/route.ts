import { NextResponse } from 'next/server';

import { deleteListingService } from '@/features/listings/service/delete-listing.service';
import { updateListingService } from '@/features/listings/service/update-listing.service';
import { UpdateListingInputSchema } from '@/features/listings/validations/listing';
import { catchAsync } from '@/shared/middleware/catch-async';
import { validateBody, validateRouteParams } from '@/shared/middleware/validate';
import { withAuth } from '@/shared/middleware/with-auth';
import { IdParamsSchema } from '@/shared/validations/object-id';

type ListingRouteContext = RouteContext<'/api/listings/[id]'>;

/** Saves the signed-in seller's edit of one of their published cars. */
export const PATCH = catchAsync(withAuth<ListingRouteContext>(async (request, { session }, { params }) => {
  const paramsValidation = await validateRouteParams(params, IdParamsSchema);
  if ('error' in paramsValidation) return paramsValidation.error;

  const bodyValidation = await validateBody(request, UpdateListingInputSchema);
  if ('error' in bodyValidation) return bodyValidation.error;

  const { data, status } = await updateListingService({ sellerId: session.user.id, listingId: paramsValidation.data.id, input: bodyValidation.data });
  return NextResponse.json(data, { status });
}));

/** Deletes one of the signed-in seller's cars and everything about it. */
export const DELETE = catchAsync(withAuth<ListingRouteContext>(async (_request, { session }, { params }) => {
  const validation = await validateRouteParams(params, IdParamsSchema);
  if ('error' in validation) return validation.error;

  const { data, status } = await deleteListingService({ sellerId: session.user.id, listingId: validation.data.id });
  return NextResponse.json(data, { status });
}));
