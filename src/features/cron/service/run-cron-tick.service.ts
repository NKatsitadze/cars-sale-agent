import 'server-only';

import { type CronTickResult, type RunCronTickServiceParams } from '@/features/cron/types/cron';
import { expireDealsService } from '@/features/deals/service/expire-deals.service';
import { pauseUnansweredService } from '@/features/listings/service/pause-unanswered.service';
import { sendCheckInsService } from '@/features/listings/service/send-check-ins.service';
import { type ServiceResult } from '@/shared/types/common';

const count = <K extends string>(data: Record<K, number> | { error: string }, key: K): number => ('error' in data ? 0 : data[key]);

/**
 * The hourly run: expire unanswered deals, pause links whose check-in went unanswered, send due check-ins. Pausing
 * runs before new check-ins, so a check-in sent this run can't be paused in the same run. Each job is safe to repeat.
 */
export async function runCronTickService({ now }: RunCronTickServiceParams): Promise<ServiceResult<CronTickResult>> {
  const expired = await expireDealsService({ now });
  const paused = await pauseUnansweredService({ now });
  const checkIns = await sendCheckInsService({ now });
  return {
    data: { expiredDeals: count(expired.data, 'expired'), pausedListings: count(paused.data, 'paused'), checkInsSent: count(checkIns.data, 'sent') },
    status: 200,
  };
}
