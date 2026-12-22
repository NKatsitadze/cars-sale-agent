import { NextResponse } from 'next/server';

import { verifyBuyerService } from '@/features/chat/service/verify-buyer.service';
import { readDeviceId } from '@/features/chat/utils/device-cookie';
import { SlugParamsSchema, VerifyBuyerInputSchema } from '@/features/chat/validations/chat';
import { catchAsync } from '@/shared/middleware/catch-async';
import { validateBody, validateRouteParams } from '@/shared/middleware/validate';

type VerifyRouteContext = RouteContext<'/api/chat/[slug]/verify'>;

/** Attaches the buyer's Telegram-verified phone number (from a confirmed one-time link) to this device's chat. */
export const POST = catchAsync<VerifyRouteContext>(async (request, { params }) => {
  const paramsValidation = await validateRouteParams(params, SlugParamsSchema);
  if ('error' in paramsValidation) return paramsValidation.error;

  const bodyValidation = await validateBody(request, VerifyBuyerInputSchema);
  if ('error' in bodyValidation) return bodyValidation.error;

  const { data, status } = await verifyBuyerService({ slug: paramsValidation.data.slug, deviceId: await readDeviceId(), token: bodyValidation.data.token });
  return NextResponse.json(data, { status });
});
