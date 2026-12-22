import { NextResponse } from 'next/server';

import { verifySmsCodeService } from '@/features/chat/service/verify-sms-code.service';
import { readDeviceId } from '@/features/chat/utils/device-cookie';
import { SlugParamsSchema, VerifySmsCodeInputSchema } from '@/features/chat/validations/chat';
import { catchAsync } from '@/shared/middleware/catch-async';
import { validateBody, validateRouteParams } from '@/shared/middleware/validate';

type SmsVerifyRouteContext = RouteContext<'/api/chat/[slug]/sms/verify'>;

/** Checks the SMS code and, if right, attaches the buyer's number to this device's chat. */
export const POST = catchAsync<SmsVerifyRouteContext>(async (request, { params }) => {
  const paramsValidation = await validateRouteParams(params, SlugParamsSchema);
  if ('error' in paramsValidation) return paramsValidation.error;

  const bodyValidation = await validateBody(request, VerifySmsCodeInputSchema);
  if ('error' in bodyValidation) return bodyValidation.error;

  const { data, status } = await verifySmsCodeService({ slug: paramsValidation.data.slug, deviceId: await readDeviceId(), code: bodyValidation.data.code });
  return NextResponse.json(data, { status });
});
