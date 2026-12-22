import 'server-only';

import { conversationRepository } from '@/features/chat/repository/conversation';
import { type ChatResponse, type VerifyBuyerServiceParams } from '@/features/chat/types/chat';
import { toChatView } from '@/features/chat/utils/to-chat-view';
import { listingRepository } from '@/features/listings/repository/listing';
import { consumeBuyerLinkService } from '@/features/telegram/service/consume-buyer-link.service';
import { type ServiceResult } from '@/shared/types/common';

/**
 * Attaches the phone number the buyer shared in the Telegram bot to this chat. From then on their offers count
 * against one negotiation per phone and car. Errors are 409, never 401 (that would open the seller sign-in).
 */
export async function verifyBuyerService({ slug, deviceId, token }: VerifyBuyerServiceParams): Promise<ServiceResult<ChatResponse>> {
  const listing = await listingRepository.findBySlug(slug);
  if (!listing) return { data: { error: 'NOT_FOUND' }, status: 404 };
  if (listing.status !== 'active') return { data: { error: 'LISTING_CLOSED' }, status: 409 };

  const conversation = deviceId ? await conversationRepository.findForDevice(listing._id, deviceId) : null;
  if (!conversation) return { data: { error: 'NO_CHAT' }, status: 409 };
  if (conversation.buyer) return { data: { chat: toChatView(conversation) }, status: 200 };

  const { data, status } = await consumeBuyerLinkService({ token });
  if ('error' in data) return { data, status };

  const buyer = {
    name: data.firstName, phone: data.phone, verifiedBy: 'telegram' as const, telegramUserId: data.telegramUserId, telegramChatId: data.chatId,
    verifiedAt: new Date(),
  };
  await conversationRepository.setBuyer(conversation._id, buyer);
  return { data: { chat: toChatView({ ...conversation, buyer }) }, status: 200 };
}
