import { beforeEach, describe, expect, it, vi } from 'vitest';

const envValues = vi.hoisted(() => ({ TELEGRAM_BOT_TOKEN: 'TOKEN' as string | undefined }));
vi.mock('@/shared/lib/env', () => ({ env: { get: () => envValues } }));

import { TelegramBotClient } from './telegram';

const fetchMock = vi.fn();
const ok = (result: unknown) => new Response(JSON.stringify({ ok: true, result }));

function lastCall() {
  const [url, init] = fetchMock.mock.lastCall as [string, RequestInit];
  return { url, body: JSON.parse(String(init.body)) as Record<string, unknown> };
}

describe('TelegramBotClient', () => {
  let client: TelegramBotClient;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', fetchMock);
    envValues.TELEGRAM_BOT_TOKEN = 'TOKEN';
    client = new TelegramBotClient();
  });

  it('posts JSON to the method URL and returns the result', async () => {
    fetchMock.mockResolvedValue(ok({ message_id: 7 }));

    await expect(client.call('sendMessage', { chat_id: 1 })).resolves.toEqual({ message_id: 7 });
    expect(lastCall()).toEqual({ url: 'https://api.telegram.org/botTOKEN/sendMessage', body: { chat_id: 1 } });
  });

  it('throws with Telegram\'s description when the call fails', async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ ok: false, error_code: 403, description: 'bot was blocked' })));

    await expect(client.call('sendMessage', {})).rejects.toThrow('Telegram sendMessage failed: 403 bot was blocked');
  });

  it('refuses to call without a token', async () => {
    envValues.TELEGRAM_BOT_TOKEN = undefined;

    await expect(client.call('getMe', {})).rejects.toThrow('TELEGRAM_BOT_TOKEN is not set');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('sends plain-text messages, with reply markup only when given', async () => {
    fetchMock.mockImplementation(async () => ok({ message_id: 12 }));

    await expect(client.sendMessage(5, 'hi')).resolves.toBe(12);
    expect(lastCall().body).toEqual({ chat_id: 5, text: 'hi' });

    await client.sendMessage(5, 'hi', { remove_keyboard: true });
    expect(lastCall().body).toEqual({ chat_id: 5, text: 'hi', reply_markup: { remove_keyboard: true } });
  });

  it('replaces or removes a message\'s buttons', async () => {
    fetchMock.mockImplementation(async () => ok(true));

    await client.editMessageReplyMarkup(5, 9);
    expect(lastCall()).toEqual({ url: expect.stringContaining('/editMessageReplyMarkup'), body: { chat_id: 5, message_id: 9 } });

    await client.editMessageReplyMarkup(5, 9, { inline_keyboard: [] });
    expect(lastCall().body).toEqual({ chat_id: 5, message_id: 9, reply_markup: { inline_keyboard: [] } });
  });

  it('edits a message and answers a callback query', async () => {
    fetchMock.mockImplementation(async () => ok(true));

    await client.editMessageText(5, 9, 'done');
    expect(lastCall()).toEqual({ url: expect.stringContaining('/editMessageText'), body: { chat_id: 5, message_id: 9, text: 'done' } });

    await client.editMessageText(5, 9, 'done', { inline_keyboard: [] });
    expect(lastCall().body).toEqual({ chat_id: 5, message_id: 9, text: 'done', reply_markup: { inline_keyboard: [] } });

    await client.answerCallbackQuery('q1');
    expect(lastCall().body).toEqual({ callback_query_id: 'q1' });
  });

  it('fetches the bot username once', async () => {
    fetchMock.mockResolvedValue(ok({ username: 'ShopAmbassadorBot' }));

    await expect(client.getUsername()).resolves.toBe('ShopAmbassadorBot');
    await expect(client.getUsername()).resolves.toBe('ShopAmbassadorBot');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
