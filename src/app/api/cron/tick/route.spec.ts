import { beforeEach, describe, expect, it, vi } from 'vitest';

const envValues = vi.hoisted((): { CRON_SECRET?: string } => ({ CRON_SECRET: 'a'.repeat(64) }));
vi.mock('@/shared/lib/env', () => ({ env: { get: () => envValues } }));
vi.mock('@/features/cron/service/run-cron-tick.service', () => ({ runCronTickService: vi.fn() }));

import { runCronTickService } from '@/features/cron/service/run-cron-tick.service';

import { POST } from './route';

const post = (authorization?: string) =>
  POST(new Request('http://localhost/api/cron/tick', { method: 'POST', headers: authorization ? { authorization } : {} }), undefined);

describe('POST /api/cron/tick', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    envValues.CRON_SECRET = 'a'.repeat(64);
    vi.mocked(runCronTickService).mockResolvedValue({ data: { expiredDeals: 0, pausedListings: 0, checkInsSent: 0 }, status: 200 });
  });

  it('runs the hourly jobs for the caller with the secret', async () => {
    const response = await post(`Bearer ${'a'.repeat(64)}`);

    expect(response.status).toBe(200);
    expect(runCronTickService).toHaveBeenCalledWith({ now: expect.any(Date) });
  });

  it('refuses anyone else, and everyone when no secret is configured', async () => {
    expect((await post('Bearer wrong')).status).toBe(403);
    expect((await post()).status).toBe(403);
    envValues.CRON_SECRET = undefined;
    expect((await post('Bearer ')).status).toBe(403);
    expect(runCronTickService).not.toHaveBeenCalled();
  });
});
