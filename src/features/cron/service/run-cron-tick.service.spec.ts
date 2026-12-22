import { describe, expect, it, vi } from 'vitest';

const order = vi.hoisted((): string[] => []);
vi.mock('@/features/deals/service/expire-deals.service', () => ({
  expireDealsService: vi.fn(async () => (order.push('expire'), { data: { expired: 2 }, status: 200 })),
}));
vi.mock('@/features/listings/service/pause-unanswered.service', () => ({
  pauseUnansweredService: vi.fn(async () => (order.push('pause'), { data: { paused: 1 }, status: 200 })),
}));
vi.mock('@/features/listings/service/send-check-ins.service', () => ({
  sendCheckInsService: vi.fn(async () => (order.push('check-in'), { data: { sent: 3 }, status: 200 })),
}));

import { runCronTickService } from './run-cron-tick.service';

describe('runCronTickService', () => {
  it('expires deals, pauses before sending new check-ins, and counts each job', async () => {
    expect(await runCronTickService({ now: new Date() })).toEqual({ data: { expiredDeals: 2, pausedListings: 1, checkInsSent: 3 }, status: 200 });
    expect(order).toEqual(['expire', 'pause', 'check-in']);
  });
});
