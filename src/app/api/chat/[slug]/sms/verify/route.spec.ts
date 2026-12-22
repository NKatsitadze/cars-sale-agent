import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/chat/service/verify-sms-code.service', () => ({ verifySmsCodeService: vi.fn() }));
vi.mock('@/features/chat/utils/device-cookie', () => ({ readDeviceId: vi.fn(async () => 'd1') }));

import { verifySmsCodeService } from '@/features/chat/service/verify-sms-code.service';

import { POST } from './route';

const SLUG = 'abc23defgh';
const post = (body: unknown) =>
  POST(new Request(`http://localhost/api/chat/${SLUG}/sms/verify`, { method: 'POST', body: JSON.stringify(body) }), { params: Promise.resolve({ slug: SLUG }) });

describe('POST /api/chat/[slug]/sms/verify', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    vi.mocked(verifySmsCodeService).mockResolvedValue({ data: { error: 'WRONG_CODE' }, status: 409 });
  });

  it('checks a 6-digit code', async () => {
    expect((await post({ code: '123456' })).status).toBe(409);
    expect(verifySmsCodeService).toHaveBeenCalledWith({ slug: SLUG, deviceId: 'd1', code: '123456' });
  });

  it.each([{ code: '12345' }, { code: '12345a' }, {}])('refuses a malformed code %o', async (body) => {
    expect((await post(body)).status).toBe(400);
    expect(verifySmsCodeService).not.toHaveBeenCalled();
  });
});
