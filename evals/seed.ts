import { userRepository } from '@/features/auth/repository/user';
import { conversationRepository } from '@/features/chat/repository/conversation';
import { unansweredQuestionRepository } from '@/features/chat/repository/unanswered-question';
import { dealRepository } from '@/features/deals/repository/deal';
import { listingRepository } from '@/features/listings/repository/listing';
import { listingFloorRepository } from '@/features/listings/repository/listing-floor';
import { negotiationRepository } from '@/features/negotiation/repository/negotiation';

import { EVAL_CARS } from './cars';

/** The eval seller's Telegram chat: deal messages to it are recorded by the mocked bot, never sent. */
export const EVAL_SELLER_CHAT = 990_000_001;

/**
 * Puts the five eval cars in the eval database from scratch: earlier runs' chats, negotiations and deals are removed,
 * so every run starts the same. Each car's floor goes to its own collection, as in the app.
 */
export async function seedEvalCars(): Promise<void> {
  const seller = await userRepository.upsertFromTelegram({ telegramUserId: EVAL_SELLER_CHAT, telegramChatId: EVAL_SELLER_CHAT, name: 'Eval seller' });
  if (!seller) throw new Error('Could not create the eval seller');

  for (const { slug, input } of EVAL_CARS) {
    const existing = await listingRepository.findBySlug(slug);
    if (existing) {
      await Promise.all([
        listingFloorRepository.delete(existing._id),
        conversationRepository.deleteForListing(existing._id),
        negotiationRepository.deleteForListing(existing._id),
        dealRepository.deleteForListing(existing._id),
        unansweredQuestionRepository.deleteForListing(existing._id),
      ]);
      await listingRepository.delete(existing._id);
    }
    const { floorPrice, ...listing } = input;
    const now = new Date();
    const listingId = await listingRepository.create({
      ...listing, sellerId: seller._id, slug, status: 'active', confirmedAt: now, checkInSentAt: null, createdAt: now, updatedAt: now,
    });
    await listingFloorRepository.create({ listingId, sellerId: seller._id, floorPrice, updatedAt: now });
  }
}
