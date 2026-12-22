import { NextResponse } from 'next/server';

import { sendSmsCodeService } from '@/features/chat/service/send-sms-code.service';
import { readDeviceId } from '@/features/chat/utils/device-cookie';
import { SendSmsCodeInputSchema, SlugParamsSchema } from '@/features/chat/validations/chat';
import { catchAsync } from '@/shared/middleware/catch-async';
import { validateBody, validateRouteParams } from '@/shared/middleware/validate';
import { getClientIp } from '@/shared/utils/request';

type SmsRouteContext = RouteContext<'/api/chat/[slug]/sms'>;

/** Sends a phone-check code by SMS to the buyer chatting on this device (Georgian mobiles only, rate-limited). */
export const POST = catchAsync<SmsRouteContext>(async (request, { params }) => {
  const paramsValidation = await validateRouteParams(params, SlugParamsSchema);
  if ('error' in paramsValidation) return paramsValidation.error;

  const bodyValidation = await validateBody(request, SendSmsCodeInputSchema);
  if ('error' in bodyValidation) return bodyValidation.error;

  const { data, status } = await sendSmsCodeService({
    slug: paramsValidation.data.slug,
    deviceId: await readDeviceId(),
    ip: getClientIp(request),
    phone: bodyValidation.data.phone,
  });
  return NextResponse.json(data, { status });
});
