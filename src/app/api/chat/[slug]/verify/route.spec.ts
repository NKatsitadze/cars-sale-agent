import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/chat/service/verify-buyer.service', () => ({ verifyBuyerService: vi.fn() }));
vi.mock('@/features/chat/utils/device-cookie', () => ({ readDeviceId: vi.fn(async () => 'd1') }));

import { verifyBuyerService } from '@/features/chat/service/verify-buyer.service';

import { POST } from './route';

const SLUG = 'abc23defgh';
const TOKEN = 'a'.repeat(32);
const post = (body: unknown) =>
  POST(new Request(`http://localhost/api/chat/${SLUG}/verify`, { method: 'POST', body: JSON.stringify(body) }), { params: Promise.resolve({ slug: SLUG }) });

describe('POST /api/chat/[slug]/verify', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    vi.mocked(verifyBuyerService).mockResolvedValue({ data: { error: 'LINK_NOT_CONFIRMED' }, status: 409 });
  });

  it("attaches the confirmed link to this device's chat", async () => {
    const response = await post({ token: TOKEN });

    expect(response.status).toBe(409);
    expect(verifyBuyerService).toHaveBeenCalledWith({ slug: SLUG, deviceId: 'd1', token: TOKEN });
  });

  it('refuses a malformed token', async () => {
    expect((await post({ token: 'nope' })).status).toBe(400);
    expect(verifyBuyerService).not.toHaveBeenCalled();
  });
});
