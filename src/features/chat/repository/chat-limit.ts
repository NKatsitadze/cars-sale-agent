import 'server-only';

import { type ObjectId } from 'mongodb';

import {
  CHAT_DAILY_LIMIT,
  CHAT_DEVICE_LIMIT,
  CHAT_IP_LIMIT,
  CHAT_LIMIT_WINDOW_SECONDS,
  CHAT_LOCK_SECONDS,
} from '@/features/chat/constants/chat';
import { redis } from '@/shared/lib/redis';

const DAY_SECONDS = 86_400;
const lockKey = (conversationId: ObjectId) => `chat-lock:${conversationId.toString()}`;

/** Counts every buyer message against the device, network and daily limits; the model calls behind them cost money. */
export const chatLimitRepository = {
  async isOverLimit(deviceId: string, ip: string): Promise<boolean> {
    const day = new Date().toISOString().slice(0, 10);
    const [device, network, daily] = await Promise.all([
      redis.incrementWithWindow(`chat-device:${deviceId}`, CHAT_LIMIT_WINDOW_SECONDS),
      redis.incrementWithWindow(`chat-ip:${ip}`, CHAT_LIMIT_WINDOW_SECONDS),
      redis.incrementWithWindow(`chat-day:${day}`, DAY_SECONDS),
    ]);
    return device > CHAT_DEVICE_LIMIT || network > CHAT_IP_LIMIT || daily > CHAT_DAILY_LIMIT;
  },

  /** One message at a time per chat. Only the first caller in the window gets it; it frees itself if never released. */
  async lock(conversationId: ObjectId): Promise<boolean> {
    return (await redis.incrementWithWindow(lockKey(conversationId), CHAT_LOCK_SECONDS)) === 1;
  },

  async unlock(conversationId: ObjectId): Promise<void> {
    await redis.delete(lockKey(conversationId));
  },
};
