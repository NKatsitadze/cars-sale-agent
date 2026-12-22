import { NextResponse } from 'next/server';

import { runCronTickService } from '@/features/cron/service/run-cron-tick.service';
import { isValidCronRequest } from '@/features/cron/utils/is-valid-cron-request';
import { env } from '@/shared/lib/env';
import { catchAsync } from '@/shared/middleware/catch-async';

/** Called hourly by GitHub Actions (and `npm run cron:tick` locally), with the cron secret. */
export const POST = catchAsync(async (request) => {
  if (!isValidCronRequest(request.headers.get('authorization'), env.get().CRON_SECRET)) {
    return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 });
  }
  const { data, status } = await runCronTickService({ now: new Date() });
  return NextResponse.json(data, { status });
});
