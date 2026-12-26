import 'server-only';

import { MAX_BUYER_MESSAGES } from '@/features/chat/constants/chat';
import { chatLimitRepository } from '@/features/chat/repository/chat-limit';
import { conversationRepository } from '@/features/chat/repository/conversation';
import { agentTurnService } from '@/features/chat/service/agent-turn.service';
import { refreshFactsService } from '@/features/chat/service/refresh-facts.service';
import { type ChatResponse, type SendChatMessageServiceParams } from '@/features/chat/types/chat';
import { buildFactSheet } from '@/features/chat/utils/build-fact-sheet';
import { toChatView } from '@/features/chat/utils/to-chat-view';
import { listingRepository } from '@/features/listings/repository/listing';
import { toPublicListing } from '@/features/listings/utils/to-public-listing';
import { type ServiceResult } from '@/shared/types/common';

const refuse = (error: string, status: number) => ({ data: { error }, status });

/** A buyer's message: checks the car, the limits and the chat, then runs one agent turn (one message at a time). */
export async function sendChatMessageService({ slug, deviceId, ip, text }: SendChatMessageServiceParams): Promise<ServiceResult<ChatResponse>> {
  const listing = await listingRepository.findBySlug(slug);
  if (!listing) return refuse('NOT_FOUND', 404);
  if (listing.status !== 'active') return refuse('LISTING_CLOSED', 409);
  if (await chatLimitRepository.isOverLimit(deviceId, ip)) return refuse('RATE_LIMITED', 429);

  const conversation = await conversationRepository.findOrCreate(listing._id, deviceId, buildFactSheet(toPublicListing(listing)));
  if (conversation.status === 'ended') return refuse('CHAT_ENDED', 409);
  if (conversation.buyerMessages >= MAX_BUYER_MESSAGES) return refuse('CHAT_LIMIT', 409);
  if (!(await chatLimitRepository.lock(conversation._id))) return refuse('BUSY', 409);

  try {
    const { data, status } = await refreshFactsService({ listing, conversation });
    if ('error' in data) return { data, status };
    await agentTurnService({ listing, conversation, text, now: new Date(), update: data.update });
  } finally {
    await chatLimitRepository.unlock(conversation._id);
  }
  return { data: { chat: toChatView(await conversationRepository.findById(conversation._id)) }, status: 200 };
}
