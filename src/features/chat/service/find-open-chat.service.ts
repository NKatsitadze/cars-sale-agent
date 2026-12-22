import 'server-only';

import { conversationRepository } from '@/features/chat/repository/conversation';
import { type AgentToolContext } from '@/features/chat/types/chat';
import { listingRepository } from '@/features/listings/repository/listing';
import { type ServiceResult } from '@/shared/types/common';

/**
 * This device's chat about a car that is still for sale. Phone checks need one: the verified number is attached to
 * it. Refusals are 404/409, never 401 (a 401 would send the buyer to the seller sign-in page).
 */
export async function findOpenChatService(slug: string, deviceId: string | undefined): Promise<ServiceResult<AgentToolContext>> {
  const listing = await listingRepository.findBySlug(slug);
  if (!listing) return { data: { error: 'NOT_FOUND' }, status: 404 };
  if (listing.status !== 'active') return { data: { error: 'LISTING_CLOSED' }, status: 409 };
  const conversation = deviceId ? await conversationRepository.findForDevice(listing._id, deviceId) : null;
  if (!conversation) return { data: { error: 'NO_CHAT' }, status: 409 };
  return { data: { listing, conversation }, status: 200 };
}
