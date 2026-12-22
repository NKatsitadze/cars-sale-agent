import 'server-only';

import { TELEGRAM_API_URL, TELEGRAM_TIMEOUT_MS } from '@/shared/constants/telegram';
import { env } from '@/shared/lib/env';
import { type TelegramReplyMarkup } from '@/shared/types/telegram';
import { globalSingleton } from '@/shared/utils/global-singleton';

type TelegramApiReply<T> = { ok: true; result: T } | { ok: false; description?: string; error_code?: number };

/** Thin Telegram Bot API client. Messages are sent as plain text (no parse mode), so user text can't inject markup. */
class TelegramBotClient {
  private username: string | null = null;

  async call<T>(method: string, body: Record<string, unknown>): Promise<T> {
    const { TELEGRAM_BOT_TOKEN } = env.get();
    if (!TELEGRAM_BOT_TOKEN) throw new Error('TELEGRAM_BOT_TOKEN is not set');

    const response = await fetch(`${TELEGRAM_API_URL}/bot${TELEGRAM_BOT_TOKEN}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TELEGRAM_TIMEOUT_MS),
    });
    const reply = (await response.json()) as TelegramApiReply<T>;
    if (!reply.ok) throw new Error(`Telegram ${method} failed: ${reply.error_code ?? response.status} ${reply.description ?? ''}`.trim());
    return reply.result;
  }

  /** Sends a plain-text message and returns its id (to edit it later). */
  async sendMessage(chatId: number, text: string, replyMarkup?: TelegramReplyMarkup): Promise<number> {
    const sent = await this.call<{ message_id: number }>('sendMessage', { chat_id: chatId, text, ...(replyMarkup && { reply_markup: replyMarkup }) });
    return sent.message_id;
  }

  /** Replaces a message's text; its inline buttons are replaced by `replyMarkup`, or removed when it's omitted. */
  async editMessageText(chatId: number, messageId: number, text: string, replyMarkup?: TelegramReplyMarkup): Promise<void> {
    await this.call('editMessageText', { chat_id: chatId, message_id: messageId, text, ...(replyMarkup && { reply_markup: replyMarkup }) });
  }

  /** Replaces a message's inline buttons, or removes them when `replyMarkup` is omitted. */
  async editMessageReplyMarkup(chatId: number, messageId: number, replyMarkup?: TelegramReplyMarkup): Promise<void> {
    await this.call('editMessageReplyMarkup', { chat_id: chatId, message_id: messageId, ...(replyMarkup && { reply_markup: replyMarkup }) });
  }

  async answerCallbackQuery(callbackQueryId: string, text?: string): Promise<void> {
    await this.call('answerCallbackQuery', { callback_query_id: callbackQueryId, ...(text && { text }) });
  }

  /** The bot's @username (for t.me deep links), fetched once. */
  async getUsername(): Promise<string> {
    this.username ??= (await this.call<{ username: string }>('getMe', {})).username;
    return this.username;
  }
}

export const telegram = globalSingleton('telegram', () => new TelegramBotClient());

export { TelegramBotClient };
