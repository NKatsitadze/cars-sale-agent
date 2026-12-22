import { beforeEach, describe, expect, it, vi } from 'vitest';

const envValues = vi.hoisted(() => ({ SENDER_GE_API_KEY: 'KEY' as string | undefined }));
vi.mock('@/shared/lib/env', () => ({ env: { get: () => envValues } }));

import { SmsClient } from './sms';

const fetchMock = vi.fn();
const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });

describe('SmsClient', () => {
  let client: SmsClient;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', fetchMock);
    envValues.SENDER_GE_API_KEY = 'KEY';
    client = new SmsClient();
  });

  it('posts a form with the key in the body and the 9-digit number, and returns the message id', async () => {
    fetchMock.mockResolvedValue(reply(200, { data: [{ messageId: 'm-1', statusId: 1, qnt: 1 }] }));

    await expect(client.send('+995555123456', 'Code 123456')).resolves.toBe('m-1');
    const [url, init] = fetchMock.mock.lastCall as [string, RequestInit];
    expect(url).toBe('https://sender.ge/api/send.php');
    expect(Object.fromEntries(new URLSearchParams(String(init.body)))).toEqual({ apikey: 'KEY', smsno: '2', destination: '555123456', content: 'Code 123456' });
  });

  it("throws sender.ge's error message", async () => {
    fetchMock.mockResolvedValue(reply(402, { message: 'overdraft' }));

    await expect(client.send('+995555123456', 'x')).rejects.toThrow('SMS send failed: 402 overdraft');
  });

  it('refuses numbers outside Georgian mobiles, and works only with a key', async () => {
    await expect(client.send('+441234567890', 'x')).rejects.toThrow('+995 mobile numbers only');
    envValues.SENDER_GE_API_KEY = undefined;
    expect(client.isConfigured()).toBe(false);
    await expect(client.send('+995555123456', 'x')).rejects.toThrow('SENDER_GE_API_KEY is not set');
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
