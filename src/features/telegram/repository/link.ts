import 'server-only';

import { type TelegramLink } from '@/features/telegram/types/telegram';
import { redis } from '@/shared/lib/redis';

const linkKey = (token: string) => `tg-link:${token}`;
const chatKey = (chatId: number) => `tg-chat-link:${chatId}`;
const createLimitKey = (ip: string) => `tg-link-create:${ip}`;

export const linkRepository = {
  async save(token: string, link: TelegramLink, ttlSeconds: number): Promise<void> {
    await redis.set(linkKey(token), JSON.stringify(link), ttlSeconds);
  },

  async delete(token: string): Promise<void> {
    await redis.delete(linkKey(token));
  },

  async find(token: string): Promise<TelegramLink | null> {
    const raw = await redis.get(linkKey(token));
    return raw ? (JSON.parse(raw) as TelegramLink) : null;
  },

  /** Remembers which buyer-phone link a chat is answering, so the shared contact can be matched to it. */
  async saveChatToken(chatId: number, token: string, ttlSeconds: number): Promise<void> {
    await redis.set(chatKey(chatId), token, ttlSeconds);
  },

  async findChatToken(chatId: number): Promise<string | null> {
    return redis.get(chatKey(chatId));
  },

  async deleteChatToken(chatId: number): Promise<void> {
    await redis.delete(chatKey(chatId));
  },

  async countCreated(ip: string, windowSeconds: number): Promise<number> {
    return redis.incrementWithWindow(createLimitKey(ip), windowSeconds);
  },
};
