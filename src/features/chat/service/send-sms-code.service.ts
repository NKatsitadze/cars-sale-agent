import 'server-only';

import { SMS_CODE_TTL_SECONDS } from '@/features/chat/constants/chat';
import { smsCodeRepository } from '@/features/chat/repository/sms-code';
import { findOpenChatService } from '@/features/chat/service/find-open-chat.service';
import { type SendSmsCodeServiceParams, type SmsCodeSentResponse } from '@/features/chat/types/chat';
import { toGeorgianMobile } from '@/features/chat/utils/georgian-mobile';
import { createSmsCode, hashSmsCode } from '@/features/chat/utils/sms-code';
import { env } from '@/shared/lib/env';
import { sendServerErrorToSentry } from '@/shared/lib/sentry';
import { sms } from '@/shared/lib/sms';
import { type ServiceResult } from '@/shared/types/common';

/**
 * Sends a buyer a 6-digit code by SMS: Georgian mobiles only, within per-number, per-device, per-network and daily
 * limits. Only the code's keyed hash is stored. Without an API key, development logs the code instead of sending it.
 */
export async function sendSmsCodeService({ slug, deviceId, ip, phone }: SendSmsCodeServiceParams): Promise<ServiceResult<SmsCodeSentResponse>> {
  const { NODE_ENV, JWT_SECRET } = env.get();
  const sending = sms.isConfigured();
  if (!sending && NODE_ENV === 'production') return { data: { error: 'SMS_UNAVAILABLE' }, status: 503 };

  const number = toGeorgianMobile(phone);
  if (!number) return { data: { error: 'INVALID_PHONE' }, status: 400 };

  const { data: chat, status } = await findOpenChatService(slug, deviceId);
  if ('error' in chat) return { data: chat, status };
  if (chat.conversation.buyer) return { data: { error: 'ALREADY_VERIFIED' }, status: 409 };
  if (await smsCodeRepository.isOverLimit(number, chat.conversation.deviceId, ip)) return { data: { error: 'RATE_LIMITED' }, status: 429 };

  const code = createSmsCode();
  const expiresAt = Date.now() + SMS_CODE_TTL_SECONDS * 1_000;
  await smsCodeRepository.save(chat.conversation._id, { phone: number, hash: hashSmsCode(JWT_SECRET, number, code), attempts: 0, expiresAt });

  const text = `Car Sales Agent code: ${code}. It expires in 5 minutes. Don't share it with anyone.`;
  if (!sending) console.warn(`[dev SMS, not sent] to ${number}: ${text}`);
  else {
    try {
      await sms.send(number, text);
    } catch (error) {
      await smsCodeRepository.delete(chat.conversation._id);
      sendServerErrorToSentry(error, { source: 'send-sms-code' });
      return { data: { error: 'SMS_FAILED' }, status: 502 };
    }
  }
  return { data: { phone: number, expiresInSeconds: SMS_CODE_TTL_SECONDS }, status: 200 };
}
