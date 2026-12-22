import 'server-only';

import { SMS_MAX_ATTEMPTS } from '@/features/chat/constants/chat';
import { conversationRepository } from '@/features/chat/repository/conversation';
import { smsCodeRepository } from '@/features/chat/repository/sms-code';
import { findOpenChatService } from '@/features/chat/service/find-open-chat.service';
import { type ChatResponse, type VerifySmsCodeServiceParams } from '@/features/chat/types/chat';
import { matchesSmsCode } from '@/features/chat/utils/sms-code';
import { toChatView } from '@/features/chat/utils/to-chat-view';
import { env } from '@/shared/lib/env';
import { type ServiceResult } from '@/shared/types/common';

/**
 * Checks the code the buyer typed. Three wrong tries use the code up; a right one attaches the number to this chat, so
 * the buyer's offers count against one negotiation per number and car, however they verified.
 */
export async function verifySmsCodeService({ slug, deviceId, code }: VerifySmsCodeServiceParams): Promise<ServiceResult<ChatResponse>> {
  const { data: chat, status } = await findOpenChatService(slug, deviceId);
  if ('error' in chat) return { data: chat, status };
  const { conversation } = chat;
  if (conversation.buyer) return { data: { chat: toChatView(conversation) }, status: 200 };

  const record = await smsCodeRepository.find(conversation._id);
  if (!record) return { data: { error: 'CODE_EXPIRED' }, status: 409 };

  if (!matchesSmsCode(env.get().JWT_SECRET, record.phone, code, record.hash)) {
    const attempts = record.attempts + 1;
    if (attempts >= SMS_MAX_ATTEMPTS) await smsCodeRepository.delete(conversation._id);
    else await smsCodeRepository.save(conversation._id, { ...record, attempts });
    return { data: { error: attempts >= SMS_MAX_ATTEMPTS ? 'CODE_EXPIRED' : 'WRONG_CODE' }, status: 409 };
  }

  await smsCodeRepository.delete(conversation._id);
  const buyer = { name: '', phone: record.phone, verifiedBy: 'sms' as const, telegramUserId: null, telegramChatId: null, verifiedAt: new Date() };
  await conversationRepository.setBuyer(conversation._id, buyer);
  return { data: { chat: toChatView({ ...conversation, buyer }) }, status: 200 };
}
