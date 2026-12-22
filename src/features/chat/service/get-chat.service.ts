import 'server-only';

import { conversationRepository } from '@/features/chat/repository/conversation';
import { type ChatResponse, type GetChatServiceParams } from '@/features/chat/types/chat';
import { toChatView } from '@/features/chat/utils/to-chat-view';
import { listingRepository } from '@/features/listings/repository/listing';
import { type ServiceResult } from '@/shared/types/common';

/** This device's chat about the car (empty before the first message), so a reload or a return visit picks it up. */
export async function getChatService({ slug, deviceId }: GetChatServiceParams): Promise<ServiceResult<ChatResponse>> {
  const listing = await listingRepository.findBySlug(slug);
  if (!listing) return { data: { error: 'NOT_FOUND' }, status: 404 };
  const conversation = deviceId ? await conversationRepository.findForDevice(listing._id, deviceId) : null;
  return { data: { chat: toChatView(conversation) }, status: 200 };
}
