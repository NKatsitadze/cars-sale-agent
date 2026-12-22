import 'server-only';

import { redis } from '@/shared/lib/redis';

const draftLimitKey = (sellerId: string) => `listing-drafts:${sellerId}`;

export const draftLimitRepository = {
  async count(sellerId: string, windowSeconds: number): Promise<number> {
    return redis.incrementWithWindow(draftLimitKey(sellerId), windowSeconds);
  },
};
