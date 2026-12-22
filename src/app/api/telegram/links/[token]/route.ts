import { NextResponse } from 'next/server';

import { getLinkStatusService } from '@/features/telegram/service/get-link-status.service';
import { TelegramLinkParamsSchema } from '@/features/telegram/validations/link';
import { catchAsync } from '@/shared/middleware/catch-async';
import { validateRouteParams } from '@/shared/middleware/validate';

type TelegramLinkRouteContext = RouteContext<'/api/telegram/links/[token]'>;

/** The website polls this while the person confirms in Telegram. */
export const GET = catchAsync<TelegramLinkRouteContext>(async (_request, { params }) => {
  const validation = await validateRouteParams(params, TelegramLinkParamsSchema);
  if ('error' in validation) return validation.error;

  const { data, status } = await getLinkStatusService({ token: validation.data.token });
  return NextResponse.json(data, { status });
});
