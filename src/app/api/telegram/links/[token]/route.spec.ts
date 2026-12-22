import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/telegram/service/get-link-status.service', () => ({ getLinkStatusService: vi.fn() }));

import { getLinkStatusService } from '@/features/telegram/service/get-link-status.service';

import { GET } from './route';

const TOKEN = 'd'.repeat(32);
const call = (token: string) => GET(new Request(`http://localhost/api/telegram/links/${token}`), { params: Promise.resolve({ token }) });

describe('GET /api/telegram/links/[token]', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  it('returns the link status', async () => {
    vi.mocked(getLinkStatusService).mockResolvedValue({ data: { status: 'confirmed' }, status: 200 });

    const response = await call(TOKEN);

    await expect(response.json()).resolves.toEqual({ status: 'confirmed' });
    expect(getLinkStatusService).toHaveBeenCalledWith({ token: TOKEN });
  });

  it('rejects a malformed token without calling the service', async () => {
    expect((await call('../../etc')).status).toBe(400);
    expect(getLinkStatusService).not.toHaveBeenCalled();
  });

  it('returns 500 when the service throws', async () => {
    vi.mocked(getLinkStatusService).mockRejectedValue(new Error('redis down'));

    expect((await call(TOKEN)).status).toBe(500);
  });
});
