import { NextResponse } from 'next/server';

import { telegramSignInService } from '@/features/auth/service/telegram-sign-in.service';
import { TelegramSignInSchema } from '@/features/auth/validations/telegram-sign-in';
import { catchAsync } from '@/shared/middleware/catch-async';
import { validateBody } from '@/shared/middleware/validate';

/** Completes a seller's Telegram sign-in once they pressed Start on their one-time link. */
export const POST = catchAsync(async (request) => {
  const validation = await validateBody(request, TelegramSignInSchema);
  if ('error' in validation) return validation.error;

  const { data, status } = await telegramSignInService({ token: validation.data.token });
  return NextResponse.json(data, { status });
});
