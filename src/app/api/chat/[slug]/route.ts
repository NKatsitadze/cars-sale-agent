import { NextResponse } from 'next/server';

import { getChatService } from '@/features/chat/service/get-chat.service';
import { sendChatMessageService } from '@/features/chat/service/send-chat-message.service';
import { ensureDeviceId, readDeviceId } from '@/features/chat/utils/device-cookie';
import { ChatMessageInputSchema, SlugParamsSchema } from '@/features/chat/validations/chat';
import { catchAsync } from '@/shared/middleware/catch-async';
import { validateBody, validateRouteParams } from '@/shared/middleware/validate';
import { getClientIp } from '@/shared/utils/request';

type ChatRouteContext = RouteContext<'/api/chat/[slug]'>;

/** Public (buyers don't sign in): this device's chat about the car. */
export const GET = catchAsync<ChatRouteContext>(async (_request, { params }) => {
  const validation = await validateRouteParams(params, SlugParamsSchema);
  if ('error' in validation) return validation.error;

  const { data, status } = await getChatService({ slug: validation.data.slug, deviceId: await readDeviceId() });
  return NextResponse.json(data, { status });
});

/** A buyer's message and the agent's reply. The device cookie is created on the first message. */
export const POST = catchAsync<ChatRouteContext>(async (request, { params }) => {
  const paramsValidation = await validateRouteParams(params, SlugParamsSchema);
  if ('error' in paramsValidation) return paramsValidation.error;

  const bodyValidation = await validateBody(request, ChatMessageInputSchema);
  if ('error' in bodyValidation) return bodyValidation.error;

  const { data, status } = await sendChatMessageService({
    slug: paramsValidation.data.slug,
    deviceId: await ensureDeviceId(),
    ip: getClientIp(request),
    text: bodyValidation.data.message,
  });
  return NextResponse.json(data, { status });
});
