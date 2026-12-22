import { NextResponse } from 'next/server';

import { createLinkService } from '@/features/telegram/service/create-link.service';
import { CreateTelegramLinkInputSchema } from '@/features/telegram/validations/link';
import { catchAsync } from '@/shared/middleware/catch-async';
import { validateBody } from '@/shared/middleware/validate';
import { getClientIp } from '@/shared/utils/request';

/** Creates a one-time Telegram deep link (seller sign-in or buyer phone check). Rate-limited per network address. */
export const POST = catchAsync(async (request) => {
  const validation = await validateBody(request, CreateTelegramLinkInputSchema);
  if ('error' in validation) return validation.error;

  const { data, status } = await createLinkService({ purpose: validation.data.purpose, ip: getClientIp(request) });
  return NextResponse.json(data, { status });
});
