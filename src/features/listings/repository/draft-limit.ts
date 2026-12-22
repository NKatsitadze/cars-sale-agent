import 'server-only';

import { redis } from '@/shared/lib/redis';

const draftLimitKey = (sellerId: string) => `listing-drafts:${sellerId}`;

export const draftLimitRepository = {
  async count(sellerId: string, windowSeconds: number): Promise<number> {
    return redis.incrementWithWindow(draftLimitKey(sellerId), windowSeconds);
  },

  /** Reads across all sellers today. */
  async countToday(): Promise<number> {
    return redis.incrementWithWindow(`listing-drafts-day:${new Date().toISOString().slice(0, 10)}`, 86_400);
  },
};
