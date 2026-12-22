import { NextResponse } from 'next/server';

import { handleUpdateService } from '@/features/telegram/service/handle-update.service';
import { isValidWebhookSecret } from '@/features/telegram/utils/is-valid-webhook-secret';
import { TelegramUpdateSchema } from '@/features/telegram/validations/update';
import { TELEGRAM_SECRET_HEADER } from '@/shared/constants/telegram';
import { env } from '@/shared/lib/env';
import { catchAsync } from '@/shared/middleware/catch-async';
import { validateBody } from '@/shared/middleware/validate';

/** Telegram calls this for every bot update. Only requests carrying the webhook secret are accepted. */
export const POST = catchAsync(async (request) => {
  if (!isValidWebhookSecret(request.headers.get(TELEGRAM_SECRET_HEADER), env.get().TELEGRAM_WEBHOOK_SECRET)) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }

  const validation = await validateBody(request, TelegramUpdateSchema);
  if ('error' in validation) return validation.error;

  const { data, status } = await handleUpdateService({ update: validation.data });
  return NextResponse.json(data, { status });
});
