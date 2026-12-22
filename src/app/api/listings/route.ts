import { NextResponse } from 'next/server';

import { createListingService } from '@/features/listings/service/create-listing.service';
import { CreateListingInputSchema } from '@/features/listings/validations/listing';
import { catchAsync } from '@/shared/middleware/catch-async';
import { validateBody } from '@/shared/middleware/validate';
import { withAuth } from '@/shared/middleware/with-auth';

/** Publishes the signed-in seller's car. */
export const POST = catchAsync(withAuth(async (request, { session }) => {
  const validation = await validateBody(request, CreateListingInputSchema);
  if ('error' in validation) return validation.error;

  const { data, status } = await createListingService({ sellerId: session.user.id, input: validation.data });
  return NextResponse.json(data, { status });
}));
