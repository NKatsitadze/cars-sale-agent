import 'server-only';

import { type ObjectId } from 'mongodb';

import {
  SMS_DAILY_CAP,
  SMS_DEVICE_LIMIT,
  SMS_IP_LIMIT,
  SMS_LIMIT_WINDOW_SECONDS,
  SMS_PHONE_LIMIT,
} from '@/features/chat/constants/chat';
import { type SmsCodeRecord } from '@/features/chat/types/chat';
import { redis } from '@/shared/lib/redis';

const codeKey = (conversationId: ObjectId) => `sms-code:${conversationId.toString()}`;
const DAY_SECONDS = 86_400;

/** One pending code per chat, plus the counters that keep SMS costs bounded. */
export const smsCodeRepository = {
  async save(conversationId: ObjectId, record: SmsCodeRecord): Promise<void> {
    const ttl = Math.max(1, Math.ceil((record.expiresAt - Date.now()) / 1_000));
    await redis.set(codeKey(conversationId), JSON.stringify(record), ttl);
  },

  async find(conversationId: ObjectId): Promise<SmsCodeRecord | null> {
    const raw = await redis.get(codeKey(conversationId));
    return raw ? (JSON.parse(raw) as SmsCodeRecord) : null;
  },

  async delete(conversationId: ObjectId): Promise<void> {
    await redis.delete(codeKey(conversationId));
  },

  /** Counts this send against every limit; true when any is exceeded (the SMS must not go out). */
  async isOverLimit(phone: string, deviceId: string, ip: string): Promise<boolean> {
    const day = new Date().toISOString().slice(0, 10);
    const [byPhone, byDevice, byIp, daily] = await Promise.all([
      redis.incrementWithWindow(`sms-phone:${phone}`, SMS_LIMIT_WINDOW_SECONDS),
      redis.incrementWithWindow(`sms-device:${deviceId}`, SMS_LIMIT_WINDOW_SECONDS),
      redis.incrementWithWindow(`sms-ip:${ip}`, SMS_LIMIT_WINDOW_SECONDS),
      redis.incrementWithWindow(`sms-day:${day}`, DAY_SECONDS),
    ]);
    return byPhone > SMS_PHONE_LIMIT || byDevice > SMS_DEVICE_LIMIT || byIp > SMS_IP_LIMIT || daily > SMS_DAILY_CAP;
  },
};
