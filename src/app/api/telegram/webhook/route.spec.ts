import { beforeEach, describe, expect, it, vi } from 'vitest';

const SECRET = 's'.repeat(64);
vi.mock('@/shared/lib/env', () => ({ env: { get: () => ({ TELEGRAM_WEBHOOK_SECRET: SECRET }) } }));
vi.mock('@/features/telegram/service/handle-update.service', () => ({ handleUpdateService: vi.fn() }));

import { handleUpdateService } from '@/features/telegram/service/handle-update.service';

import { POST } from './route';

const update = { update_id: 1, message: { message_id: 3, chat: { id: 7, type: 'private' }, text: '/start' } };
const call = (secret: string | null, body: unknown = update) =>
  POST(new Request('http://localhost/api/telegram/webhook', {
    method: 'POST',
    headers: secret ? { 'x-telegram-bot-api-secret-token': secret } : {},
    body: typeof body === 'string' ? body : JSON.stringify(body),
  }), undefined);

describe('POST /api/telegram/webhook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.mocked(handleUpdateService).mockResolvedValue({ data: { handled: true }, status: 200 });
  });

  it('passes a validated update to the service', async () => {
    const response = await call(SECRET);

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ handled: true });
    expect(handleUpdateService).toHaveBeenCalledWith({ update });
  });

  it.each([null, 'wrong'])('rejects a request with secret %j', async (secret) => {
    expect((await call(secret)).status).toBe(401);
    expect(handleUpdateService).not.toHaveBeenCalled();
  });

  it('returns 400 for a body that is not an update', async () => {
    expect((await call(SECRET, { hello: 'world' })).status).toBe(400);
    expect((await call(SECRET, 'not json')).status).toBe(400);
    expect(handleUpdateService).not.toHaveBeenCalled();
  });

  it('returns 500 when the service throws', async () => {
    vi.mocked(handleUpdateService).mockRejectedValue(new Error('telegram down'));

    expect((await call(SECRET)).status).toBe(500);
  });
});
