import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/chat/service/send-sms-code.service', () => ({ sendSmsCodeService: vi.fn() }));
vi.mock('@/features/chat/utils/device-cookie', () => ({ readDeviceId: vi.fn(async () => 'd1') }));

import { sendSmsCodeService } from '@/features/chat/service/send-sms-code.service';

import { POST } from './route';

const SLUG = 'abc23defgh';
const post = (body: unknown) =>
  POST(new Request(`http://localhost/api/chat/${SLUG}/sms`, { method: 'POST', body: JSON.stringify(body), headers: { 'x-forwarded-for': '1.2.3.4' } }), {
    params: Promise.resolve({ slug: SLUG }),
  });

describe('POST /api/chat/[slug]/sms', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    vi.mocked(sendSmsCodeService).mockResolvedValue({ data: { phone: '+995555123456', expiresInSeconds: 300 }, status: 200 });
  });

  it("sends a code for this device's chat", async () => {
    expect((await post({ phone: '555 12 34 56' })).status).toBe(200);
    expect(sendSmsCodeService).toHaveBeenCalledWith({ slug: SLUG, deviceId: 'd1', ip: '1.2.3.4', phone: '555 12 34 56' });
  });

  it('refuses a missing number', async () => {
    expect((await post({})).status).toBe(400);
    expect(sendSmsCodeService).not.toHaveBeenCalled();
  });
});
