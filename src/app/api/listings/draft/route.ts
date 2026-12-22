import { NextResponse } from 'next/server';

import { draftListingService } from '@/features/listings/service/draft-listing.service';
import { readDraftPhotos } from '@/features/listings/utils/read-draft-photos';
import { DraftRequestTextSchema } from '@/features/listings/validations/draft-request';
import { catchAsync } from '@/shared/middleware/catch-async';
import { withAuth } from '@/shared/middleware/with-auth';

/** A signed-in seller's listing text + photos (multipart form) → a draft to check. Photos are never stored. */
export const POST = catchAsync(withAuth(async (request, { session }) => {
  const form = await request.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: 'INVALID_FORM_DATA' }, { status: 400 });

  const files = form.getAll('photos').filter((entry): entry is File => entry instanceof File);
  const read = await readDraftPhotos(files);
  if ('error' in read) return NextResponse.json({ error: read.error }, { status: 400 });

  const text = DraftRequestTextSchema.parse(form.get('text') ?? '');
  const { data, status } = await draftListingService({ sellerId: session.user.id, text, photos: read.photos });
  return NextResponse.json(data, { status });
}));
